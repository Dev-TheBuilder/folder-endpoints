# Document Version Control System

A collaborative document management platform that brings version control concepts to everyday files. Upload documents, maintain their revision history, compare changes, restore previous versions, and collaborate with others through shared workspaces and access controls.

## Overview

Managing documents across a team often results in multiple copies of the same file, unclear revision histories, and accidental loss of changes.

The Document Version Control System addresses this problem by providing a centralized platform for managing files and their revisions. It takes inspiration from version control systems such as Git, adapting concepts like revision history, change tracking, restoration, and collaboration to documents and other commonly used file formats.

Users can organize files into repositories, collaborate through shared workspaces, and track changes made by different members.

## Core Features

### User Authentication and Access Control
- User registration, login, and logout.
- Individual user accounts.
- Workspace creation and member invitations.
- Role-based access control with Owner, Editor, and Viewer roles.

### File and Repository Management
- Create repositories within workspaces.
- Upload and download documents.
- Organize files using folders.
- Rename and delete files.
- View file metadata, including size, format, uploader, and modification date.
- Support for common formats such as PDF, DOCX, PPTX, and TXT.

### Version Management
- Maintain a complete revision history for each file.
- Automatically preserve previous versions when files are updated.
- Assign sequential version numbers.
- Record uploader, timestamp, and optional change descriptions.
- Download individual historical versions.
- Restore previous versions without deleting existing history.

### Version Comparison
- Select two revisions of a file for comparison.
- Identify additions, deletions, and modifications in supported text-based formats.
- Present differences in a readable comparison interface.
- Display revision metadata for formats where content-level comparison is unavailable.

### Collaboration and Activity Tracking
- Shared workspaces with multiple members.
- Permission-based access to files and repositories.
- Activity history for important operations.
- Track who uploaded, modified, restored, or deleted a file.
- Record workspace membership and permission changes.

### Concurrent Update Protection
- Detect conflicting updates to the same file.
- Prevent silent overwriting of another user's changes.
- Use version-based conflict detection or optimistic locking to maintain consistency.

## Technology Stack

The following technologies form the proposed technology stack. Final implementation choices should be reflected here as the project evolves.

| Layer | Proposed Technologies |
|---|---|
| Frontend | React, TypeScript, Tailwind CSS |
| Backend | Node.js, Express.js / NestJS |
| Database | PostgreSQL / MySQL |
| ORM | Prisma |
| File Storage | AWS S3 or equivalent object storage |
| Authentication | Secure sessions / JWT |
| API Architecture | REST |
| API Documentation | Swagger / OpenAPI |

## System Architecture

The application follows a separation of concerns between the frontend, backend, database, and file storage.

```text
                  Client
                    |
                    v
             React Frontend
                    |
                 REST API
                    |
                    v
             Backend Server
                    |
          +---------+---------+
          |         |         |
          v         v         v
       Auth     File &     Workspace
       Module   Version    & RBAC
                Module
          |         |         |
          +---------+---------+
                    |
              Data Layer
               /      \
              v        v
        Relational   Object
        Database     Storage
```

The relational database is responsible for application metadata, user information, workspace membership, permissions, version relationships, and activity records.

File contents are maintained separately using an object storage solution. The database maintains the references required to retrieve the corresponding file versions.

## Project Structure

The following is a suggested high-level repository organization. The final structure should reflect the actual implementation.

```text
document-version-control/
│
├── frontend/
│   ├── src/
│   └── ...
│
├── backend/
│   ├── src/
│   └── ...
│
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── DATABASE.md
│   └── DEVELOPMENT.md
│
├── .github/
│   ├── ISSUE_TEMPLATE/
│   └── PULL_REQUEST_TEMPLATE.md
│
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SECURITY.md
├── LICENSE
└── README.md
```

## Getting Started

### Prerequisites

Install the tools required by the selected implementation:

- Node.js and npm
- Git
- PostgreSQL or the configured relational database
- Access to the configured object storage service
- Any additional tools specified in the development documentation

### Clone the Repository

```bash
git clone <repository-url>
cd document-version-control
```

### Configure Environment Variables

Create the required environment files using the corresponding examples provided in the project.

```bash
cp .env.example .env
```

Configure the database connection, authentication secrets, file storage credentials, and other required settings.

Never commit real credentials or environment files containing secrets.

### Install Dependencies and Run

Installation and startup commands will depend on the final frontend and backend setup.

Refer to the setup instructions maintained by the respective project components.

## User Roles

The application supports three primary workspace roles.

| Role | Permissions |
|---|---|
| Owner | Manage workspace members, permissions, and workspace resources |
| Editor | Upload files, create revisions, and modify permitted resources |
| Viewer | View and download accessible files and their versions |

Authorization must be enforced by the backend. Frontend restrictions alone must never be treated as an access-control mechanism.

## Development and Contribution

This project is developed collaboratively by frontend and backend contributors.

Contributions should follow the conventions documented in [`CONTRIBUTING.md`](CONTRIBUTING.md).

Before submitting a pull request:

1. Check existing issues and pull requests.
2. Create a dedicated feature or fix branch.
3. Follow the established coding conventions.
4. Test the affected functionality.
5. Update relevant documentation.
6. Submit a pull request with a clear description of the changes.

## Project Objectives

The project aims to demonstrate the practical application of:

- Full-stack web application development.
- Relational database design and data consistency.
- File storage and revision management.
- Authentication and role-based authorization.
- REST API design and integration.
- Concurrent update handling.
- Collaborative software development using Git and GitHub.
