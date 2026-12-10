# Contributing Guidelines

Thank you for contributing to the Document Version Control System.

This document defines the development workflow, coding standards, Git conventions, and pull request process expected from all contributors.

The objective is to maintain a consistent, understandable, and maintainable codebase throughout development.

All contributors are expected to read these guidelines before making changes.

## 1. Development Workflow

All development work should happen through dedicated branches and pull requests.

Direct commits to the main branch should be avoided.

The standard contribution workflow is:

1. Synchronize your local repository with the latest main branch.
2. Identify an existing issue or create one describing the proposed change.
3. Create a dedicated branch.
4. Implement the change.
5. Run relevant tests and checks.
6. Commit your changes using the established commit conventions.
7. Push your branch to GitHub.
8. Open a pull request.
9. Address review feedback.
10. Merge after the required approvals and checks.

## 2. Branching Strategy

Use descriptive branch names that communicate the purpose of the work.

Branch naming conventions:

| Branch Prefix | Purpose |
|---|---|
| `feature/` | New functionality |
| `fix/` | Bug fixes |
| `refactor/` | Code restructuring without intended behaviour changes |
| `docs/` | Documentation updates |
| `test/` | Adding or modifying tests |
| `chore/` | Maintenance and configuration |

Examples:

```bash
feature/workspace-management
feature/file-version-history
feature/version-comparison
fix/file-upload-validation
fix/concurrent-update-conflict
refactor/authentication-service
docs/api-documentation
test/version-restoration
```

Create a branch from the latest main branch:

```bash
git checkout main
git pull origin main
git checkout -b feature/your-feature-name
```

Do not use the main branch for regular development.

## 3. Commit Message Convention

Use clear, concise commit messages.

Follow this format:

```text
<type>(<scope>): <description>
```

Common commit types:

| Type | Purpose |
|---|---|
| `feat` | Introduces a new feature |
| `fix` | Fixes a bug |
| `refactor` | Improves internal code structure |
| `docs` | Documentation changes |
| `test` | Adds or updates tests |
| `chore` | Maintenance tasks |
| `style` | Formatting-only changes |

Examples:

```bash
feat(auth): implement user registration
feat(workspace): add member invitation
feat(files): implement document upload
feat(versioning): add revision history
fix(storage): handle failed file uploads
fix(versioning): prevent conflicting updates
refactor(api): separate route and service logic
test(files): add upload validation tests
docs(readme): update setup instructions
```

Commit messages should describe the actual changes made.

Avoid vague messages such as:

```text
update
changes
final code
fixed stuff
new changes
```

## 4. Coding Standards

All contributors should follow the conventions of the language and framework they are working with.

### General Guidelines

- Write readable and maintainable code.
- Prefer simple implementations over unnecessary abstraction.
- Use descriptive variable, function, and component names.
- Avoid duplicated logic.
- Keep functions and components focused on a single responsibility.
- Remove unused imports, variables, and debugging statements.
- Handle errors explicitly.
- Avoid hardcoding credentials, secrets, or environment-specific values.
- Do not commit generated build artifacts unless explicitly required.
- Do not introduce dependencies without a valid reason.

### Frontend Guidelines

- Use TypeScript for application code.
- Build reusable UI components.
- Keep API communication separate from presentation logic.
- Use consistent naming conventions.
- Handle loading, error, and empty states.
- Validate user input before submitting requests.
- Avoid duplicating API request logic across components.
- Do not rely on frontend checks for authorization.

### Backend Guidelines

- Keep routes, controllers, services, and data access responsibilities separated.
- Validate all incoming requests.
- Enforce authentication and authorization on the server.
- Use consistent API response structures.
- Handle exceptions through centralized error handling.
- Use database transactions where multiple related operations must succeed or fail together.
- Never expose sensitive information in API responses or logs.
- Keep file storage operations separate from application metadata management.

### Database Guidelines

- Use descriptive table and column names.
- Define appropriate primary and foreign keys.
- Add indexes where justified by query patterns.
- Use migrations for schema changes.
- Avoid modifying production database schemas manually.
- Maintain referential integrity.
- Preserve historical versions when restoring documents.

## 5. Frontend and Backend Coordination

Frontend and backend contributors must coordinate before implementing features that require API integration.

For every new API:

1. Agree on the endpoint and HTTP method.
2. Define the request structure.
3. Define the response structure.
4. Specify validation and error responses.
5. Document authentication and authorization requirements.
6. Update the API documentation.

API contracts should be documented before parallel frontend and backend implementation begins.

Changes to an existing API contract must be communicated to affected contributors.

## 6. Pull Request Guidelines

Every contribution must be submitted through a pull request.

A pull request should:

- Have a descriptive title.
- Explain the problem being addressed.
- Summarize the implementation.
- Reference the relevant issue, if applicable.
- Include testing details.
- Mention any API, database, or configuration changes.
- Include screenshots for relevant UI changes.

Keep pull requests focused. Avoid combining unrelated features, refactoring, and bug fixes into one submission.

### Before Opening a Pull Request

Verify the following:

- [ ] The branch is up to date with the target branch.
- [ ] The code follows project conventions.
- [ ] Relevant tests have been executed.
- [ ] No unnecessary files or dependencies are included.
- [ ] No secrets or credentials are committed.
- [ ] API documentation is updated if necessary.
- [ ] Database migrations are included if necessary.
- [ ] The changes have been tested locally.

### Code Review

Reviewers should evaluate:

- Correctness of implementation.
- Readability and maintainability.
- Error handling.
- Security implications.
- Database consistency.
- Potential regressions.
- Test coverage.

Address review comments before requesting final approval.

## 7. Testing Requirements

Contributors should test the functionality they introduce or modify.

Testing should cover, where applicable:

- Successful operations.
- Invalid inputs.
- Unauthorized requests.
- Missing resources.
- Database failures.
- File storage failures.
- Concurrent modification scenarios.
- Regression cases.

Do not submit changes that knowingly break existing functionality.

## 8. Database and Migration Changes

Database schema changes must be tracked through migration files.

Contributors must:

1. Create migrations using the project's configured migration tooling.
2. Ensure migrations work with the current schema.
3. Include any necessary data model updates.
4. Verify affected queries and relationships.
5. Document breaking changes.

Never commit changes that require other contributors to manually modify their local databases without providing migration instructions.

## 9. Security Considerations

Security is especially important because the application handles private documents and collaborative workspaces.

Contributors must:

- Never commit `.env` files or secrets.
- Validate file types and upload sizes on the backend.
- Verify workspace membership before allowing resource access.
- Enforce role-based permissions server-side.
- Prevent users from accessing another workspace's files through manipulated IDs.
- Avoid exposing internal errors or sensitive data.
- Use parameterized queries or the configured ORM safely.
- Ensure historical file versions follow the same access restrictions as current versions.

Report security vulnerabilities privately rather than creating public issues.

Refer to [SECURITY.md](SECURITY.md) for reporting instructions.

## 10. Documentation

Code changes should be accompanied by relevant documentation updates.

Examples:

- New API endpoints should be documented in the API reference.
- New environment variables should be added to `.env.example` and the setup guide.
- Database changes should be reflected in the schema documentation.
- New features should be reflected in the README.
- Changes to development commands should be reflected in the development guide.

Documentation should describe the actual implementation.

## 11. Communication and Ownership

This project involves separate frontend and backend contributors.

Before beginning work on a feature:

- Coordinate with the relevant team.
- Check whether another contributor is already working on the same functionality.
- Agree on dependencies and interfaces.
- Keep the relevant issue updated.
- Communicate blockers early.

Avoid making unrelated changes to another contributor's work without coordination.

## 12. Final Note

A contribution is considered complete when it is implemented, tested, reviewed, and integrated into the project.

The goal is not simply to add functionality, but to maintain a codebase that every team member can understand, develop, and extend.