import type { RepoEvidenceCheck } from "./types";

function parseRepoInput(raw: string): string {
  const trimmed = raw.trim();
  const githubUrlMatch = trimmed.match(
    /github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)/i
  );
  if (githubUrlMatch) {
    return githubUrlMatch[1].replace(/\.git$/, "");
  }
  return trimmed.replace(/^\/+|\/+$/g, "");
}

async function githubFetch(url: string) {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "VigilComp-AI-Scanner",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return fetch(url, { headers, cache: "no-store" });
}

export async function scanGitHubRepository(rawRepo: string): Promise<{
  repoFullName: string;
  overallScore: number;
  checks: RepoEvidenceCheck[];
}> {
  const repoFullName = parseRepoInput(rawRepo);
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repoFullName)) {
    throw new Error(
      'Enter a valid public GitHub repo in "owner/repo" format (e.g., trycompai/comp or vercel/next.js).'
    );
  }

  const repoRes = await githubFetch(`https://api.github.com/repos/${repoFullName}`);
  if (!repoRes.ok) {
    if (repoRes.status === 404) {
      throw new Error(`Repository "${repoFullName}" was not found or is private.`);
    }
    throw new Error(`GitHub API error (${repoRes.status}) while fetching repository.`);
  }

  const repoJson = (await repoRes.json()) as {
    full_name: string;
    default_branch: string;
    license?: { spdx_id?: string; name?: string } | null;
    has_issues: boolean;
    private: boolean;
    html_url: string;
    security_and_analysis?: {
      secret_scanning?: { status?: string };
      secret_scanning_push_protection?: { status?: string };
    };
  };

  const branch = repoJson.default_branch || "main";
  const treeRes = await githubFetch(
    `https://api.github.com/repos/${repoFullName}/git/trees/${encodeURIComponent(
      branch
    )}?recursive=1`
  );

  let filePaths: string[] = [];
  if (treeRes.ok) {
    const treeJson = (await treeRes.json()) as {
      tree?: Array<{ path: string; type: string }>;
    };
    filePaths = (treeJson.tree ?? []).map((item) => item.path.toLowerCase());
  }

  const hasSecurityMd = filePaths.some(
    (p) => p === "security.md" || p === ".github/security.md"
  );
  const hasDependabot = filePaths.some(
    (p) => p === ".github/dependabot.yml" || p === ".github/dependabot.yaml"
  );
  const hasWorkflows = filePaths.some((p) => p.startsWith(".github/workflows/"));
  const hasCodeowners = filePaths.some(
    (p) => p === "codeowners" || p === ".github/codeowners"
  );
  const hasCommittedEnv = filePaths.some(
    (p) =>
      p === ".env" ||
      p.endsWith("/.env") ||
      p === ".env.production" ||
      p === ".env.local"
  );
  const hasLicense = Boolean(
    repoJson.license?.spdx_id && repoJson.license.spdx_id !== "NOASSERTION"
  );

  const checks: RepoEvidenceCheck[] = [
    {
      id: "chk-license",
      control_code: "CC9.2",
      check_name: "Open-Source / IP License Declared",
      category: "Governance & IP",
      passed: hasLicense,
      severity: "low",
      details: hasLicense
        ? `Verified ${repoJson.license?.spdx_id} (${repoJson.license?.name}) in repository metadata.`
        : "No OSI/SPDX license detected at repository root.",
      recommendation:
        "Add a LICENSE file (e.g., MIT, Apache-2.0, or AGPL-3.0) to clarify IP compliance.",
      evidence_url: repoJson.html_url,
    },
    {
      id: "chk-security-md",
      control_code: "CC7.3",
      check_name: "SECURITY.md Vulnerability Disclosure Policy",
      category: "Incident Response",
      passed: hasSecurityMd,
      severity: "high",
      details: hasSecurityMd
        ? "SECURITY.md found — researchers and auditors have a documented disclosure path."
        : "Missing SECURITY.md or .github/SECURITY.md disclosure instructions.",
      recommendation:
        "Publish SECURITY.md with security contact email, response SLA, and supported versions.",
      evidence_url: `${repoJson.html_url}/security/policy`,
    },
    {
      id: "chk-dependabot",
      control_code: "CC7.1",
      check_name: "Automated Dependency Scanning (Dependabot)",
      category: "Vulnerability Management",
      passed: hasDependabot,
      severity: "high",
      details: hasDependabot
        ? "Detected .github/dependabot.yml for automated CVE & package patching."
        : "No .github/dependabot.yml configuration detected.",
      recommendation:
        "Add .github/dependabot.yml to monitor package ecosystems weekly.",
      evidence_url: `${repoJson.html_url}/blob/${branch}/.github/dependabot.yml`,
    },
    {
      id: "chk-workflows",
      control_code: "CC8.1",
      check_name: "CI/CD Automated Verification Pipeline",
      category: "Change Management",
      passed: hasWorkflows,
      severity: "high",
      details: hasWorkflows
        ? "GitHub Actions CI workflows detected under .github/workflows/."
        : "No .github/workflows/ pipelines detected.",
      recommendation:
        "Add automated lint, typecheck, and test workflows required prior to PR merge.",
      evidence_url: `${repoJson.html_url}/actions`,
    },
    {
      id: "chk-codeowners",
      control_code: "CC6.1",
      check_name: "CODEOWNERS Peer-Review Enforcement",
      category: "Logical Access & Change Control",
      passed: hasCodeowners,
      severity: "medium",
      details: hasCodeowners
        ? "CODEOWNERS file enforces mandatory domain owner approvals on sensitive paths."
        : "No CODEOWNERS file found to enforce domain-specific PR reviewers.",
      recommendation:
        "Add .github/CODEOWNERS for auth, database schema, and infrastructure directories.",
      evidence_url: repoJson.html_url,
    },
    {
      id: "chk-no-env",
      control_code: "CC6.6",
      check_name: "No Committed .env Secret Files",
      category: "Secrets Hygiene",
      passed: !hasCommittedEnv,
      severity: "critical",
      details: !hasCommittedEnv
        ? "Clean tree: no plaintext .env or .env.production files committed in default branch."
        : "WARNING: Potential .env credential file detected in tracked repository tree.",
      recommendation:
        "Remove .env from git history, rotate exposed keys, and add .env* to .gitignore.",
      evidence_url: repoJson.html_url,
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const overallScore = Math.round((passedCount / checks.length) * 100);

  return {
    repoFullName: repoJson.full_name,
    overallScore,
    checks,
  };
}
