# Security policy

## Supported source

The maintainers intend to review security reports against the latest `main` source and latest prepared release. This is an early open-source project; no response-time guarantee, penetration-test certification or long-term support commitment is implied.

## Report a vulnerability privately

When the repository's private vulnerability reporting is enabled, open its **Security → Advisories → Report a vulnerability** flow. Include:

- A clear description and affected version/commit.
- Reproduction steps using invented local sample data.
- Expected versus actual behaviour and likely impact.
- Relevant browser/OS details and a minimal proof of concept.

Do not include real children's names, images, local progress backups, passwords or access tokens. Do not post exploitable details in a public issue before coordinated review. If the repository does not yet expose private reporting, open a minimal issue asking the maintainer to enable a confidential reporting channel, without disclosing the exploit or personal data.

**Repository owner setup:** enable GitHub's private vulnerability reporting before inviting broad public use. It is a repository setting; this source file cannot enable it. [Official GitHub instructions](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/configure-for-a-repository).

## Security boundaries

- Tuki is a static client application. It has no application server, account system or public child-profile database.
- Local storage is readable by scripts running on the same origin. Profiles are convenience separation, not encrypted or authenticated isolation.
- The parent gate discourages accidental access; it is not proof of adulthood or a security credential.
- Backup imports are untrusted input. Validate schema, size, IDs, numeric bounds and object keys before accepting them.
- Do not store secrets in frontend code, `VITE_` variables, audio metadata or source-control history.
- A service worker can retain previous assets. Changes to caching/update logic require production-build testing and a recovery path.
- Remote device voices are optional and off by default. Enabling them can transfer lesson text to the browser/device's voice provider.
- Hosting operators may log HTTP traffic. No legal compliance certification is claimed.

## Dependency review

Use the committed `package-lock.json` and install with `npm ci`. Review lockfile changes, upstream advisories and dependency licences. A practical production dependency check is:

```bash
npm audit --omit=dev --audit-level=high
```

Check development/build dependencies separately when relevant. Do not use `npm audit fix --force` without reviewing the breaking changes it proposes. Record the date and actual output; an audit result is a time-bound check, not a guarantee that all vulnerabilities are absent.

## GitHub Actions

Pull requests run with read-only repository permissions. The deployment job receives only the Pages/OIDC permissions it needs. Do not switch untrusted pull-request workflows to `pull_request_target` or give them deployment secrets to make a build pass. Review action/version updates and protected-branch/environment settings before a public release.
