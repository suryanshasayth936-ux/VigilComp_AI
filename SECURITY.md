# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in **VigilComp AI**, please report it responsibly instead of opening a public issue:

- **Contact:** `suryanshseth936@gmail.com`
- **Initial Response SLA:** Within 48 hours
- **Remediation Target:** Critical and High issues within 7 business days

## Security Architecture Notes
- `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are strictly server-side environment variables and are never exposed to client bundles.
- Do not commit `.env`, `.env.local`, or credential files to version control.
