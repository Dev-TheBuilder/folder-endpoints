# Security Policy

## Scope

The Document Version Control System handles user accounts, workspace data, uploaded files, and document revision history.

Security vulnerabilities that could compromise user accounts, private documents, workspace isolation, or application integrity should be reported responsibly.

## Reporting a Vulnerability

Do not disclose security vulnerabilities through public GitHub issues or pull requests.

Report suspected vulnerabilities privately to the project maintainers through the designated project security contact.

Include:

- A description of the vulnerability.
- The affected component or endpoint.
- Steps to reproduce the issue.
- Potential security impact.
- Relevant logs or screenshots, with sensitive information removed.

Do not access, modify, or download other users' private data while investigating a suspected vulnerability.

## Security Requirements

Contributors must follow these requirements:

### Authentication and Authorization
- Authenticate protected requests.
- Enforce permissions on the backend.
- Verify workspace membership before accessing workspace resources.
- Apply role-based access control consistently.
- Do not rely exclusively on frontend authorization.

### File Handling
- Validate uploaded file types and sizes.
- Prevent unauthorized file downloads.
- Restrict access to historical revisions.
- Do not expose direct public storage URLs for private files unless explicitly intended and secured.
- Avoid trusting user-provided filenames and file metadata.

### Application Security
- Never commit secrets, credentials, or private keys.
- Validate and sanitize incoming data.
- Use secure authentication practices.
- Protect sensitive endpoints against unauthorized access.
- Avoid exposing stack traces or internal implementation details to clients.
- Use secure configuration for deployment environments.

### Data Integrity
- Preserve historical versions.
- Prevent unauthorized revision restoration.
- Detect conflicting updates.
- Maintain consistency between database metadata and stored files.

## Secrets Management

All sensitive configuration must be provided through environment variables or an approved secrets-management solution.

Environment files containing actual secrets must not be committed.

Use `.env.example` to document required configuration variables without including real values.

## Responsible Disclosure

Contributors and users are encouraged to report security concerns promptly and allow maintainers to investigate before publicly disclosing vulnerabilities.