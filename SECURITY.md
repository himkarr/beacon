# Security Policy

Beacon is a security scanning tool that clones external repositories, invokes
local scanner subprocesses, handles authentication tokens, and communicates with
optional third-party AI APIs. We take security issues seriously and appreciate
responsible disclosure.

## Supported Versions

Beacon is currently in pre-1.0 active development on the `main` branch.

| Version / Branch | Supported |
| --- | --- |
| `main` (latest commit) | Yes |
| Older commits / forks | No |

Security fixes are applied to `main`. Please pull the latest commit before
reporting an issue if possible.

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues,
pull requests, or discussions.**

Use GitHub's private vulnerability reporting feature (if enabled on the
repository):

- Go to [github.com/himkarr/beacon/security/advisories](https://github.com/himkarr/beacon/security/advisories)
  and click **Report a vulnerability**.

*Note for maintainers: ensure GitHub Private Vulnerability Reporting is enabled
under **Settings → Code security and analysis** and optionally add a dedicated
security contact email here.*

If private vulnerability reporting is not yet available, please open a minimal
public issue asking for a private contact channel **without** sharing exploit
details, proof-of-concept payloads, affected endpoints, or sensitive data.

## What to Include in a Report

To help us reproduce and triage the issue quickly, please include:

- A clear description of the vulnerability and its potential impact.
- Affected component(s) or file paths (for example, `backend/app/repository/clone.py`
  or `backend/app/auth/security.py`).
- Step-by-step reproduction instructions or a minimal proof of concept.
- Environment details (OS, Python version, Node.js version, scanner versions,
  and whether AI integration is enabled).
- Any suggested remediation or mitigation, if you have one.

Please redact any API keys, tokens, passwords, or private data before sending a
report.

## Response Process

Because Beacon is maintained on a best-effort open-source basis, exact response
times may vary. Our typical process is:

1. **Acknowledgement:** Confirm receipt of the report and begin initial triage.
2. **Assessment:** Reproduce the issue, evaluate severity, and check affected
   code paths on `main`.
3. **Fix and verification:** Develop a patch, add regression tests where
   feasible, and verify the fix.
4. **Disclosure:** Coordinate public release notes or a GitHub Security Advisory
   once a fix is available, crediting the reporter if they wish.

## Safe Harbor and Testing Boundaries

- Only test against your own local instance of Beacon and repositories you own
  or have explicit permission to scan.
- Do not attempt to disrupt public services, access other users' data, or use
  third-party API keys without authorization.
- Avoid submitting automated scanner dumps without verifying whether a finding
  is actually exploitable in Beacon's context.

## Known Development-Time Considerations

The following items are documented design limitations of the current local
development setup (not hidden vulnerabilities), tracked on the
[roadmap](README.md#roadmap):

- The default `JWT_SECRET` in `backend/app/core/config.py` is for local
  development only and must be overridden before any shared or public
  deployment.
- `SEED_DEMO_ACCOUNT` defaults to `true`, creating `demo@beacon.local` /
  `demo1234` on first start; disable it outside local evaluation.
- CORS in `backend/app/main.py` is configured for local development
  (`http://localhost:5173`).
