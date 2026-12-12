Here is the complete relational database schema for the **Document Version Control System**, mapped to all the functional requirements in your project specification (roles, folders, immutable versions, concurrent edit locking, and activity logging).

### 1. Tables & Attributes

#### **`users`** (Registered accounts)

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` / `INT` | **PK** | Unique user identifier |
| `name` | `VARCHAR` | `NOT NULL` | Display name |
| `email` | `VARCHAR` | `UNIQUE, NOT NULL` | Login credential |
| `password_hash` | `VARCHAR` | `NOT NULL` | Encrypted password |
| `created_at` | `TIMESTAMP` | `DEFAULT NOW()` | Account creation time |

#### **`workspaces`** (Shared team spaces)

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` / `INT` | **PK** | Unique workspace identifier |
| `name` | `VARCHAR` | `NOT NULL` | Workspace name |
| `owner_id` | `UUID` / `INT` | **FK** $\rightarrow$ `users(id)` | Creator/owner of the workspace |
| `created_at` | `TIMESTAMP` | `DEFAULT NOW()` | Creation timestamp |

#### **`workspace_members`** (Junction table for Role-Based Access Control)

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `workspace_id` | `UUID` / `INT` | **PK, FK** $\rightarrow$ `workspaces(id)` | Composite PK part 1 |
| `user_id` | `UUID` / `INT` | **PK, FK** $\rightarrow$ `users(id)` | Composite PK part 2 |
| `role` | `ENUM` | `NOT NULL` | `'OWNER'`, `'EDITOR'`, or `'VIEWER'` |
| `joined_at` | `TIMESTAMP` | `DEFAULT NOW()` | When member was added |

#### **`repositories`** (Projects inside a workspace)

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` / `INT` | **PK** | Unique repository identifier |
| `workspace_id` | `UUID` / `INT` | **FK** $\rightarrow$ `workspaces(id)` | Parent workspace |
| `name` | `VARCHAR` | `NOT NULL` | Project/repo name |
| `description` | `TEXT` | `NULL` | Optional project summary |
| `created_at` | `TIMESTAMP` | `DEFAULT NOW()` | Creation timestamp |

#### **`folders`** (Hierarchical directory structure inside a repository)

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` / `INT` | **PK** | Unique folder identifier |
| `repository_id` | `UUID` / `INT` | **FK** $\rightarrow$ `repositories(id)` | Parent repository |
| `parent_folder_id` | `UUID` / `INT` | **FK** $\rightarrow$ `folders(id)`, `NULL` | Self-referencing FK (`NULL` = root folder) |
| `name` | `VARCHAR` | `NOT NULL` | Folder name |
| `created_at` | `TIMESTAMP` | `DEFAULT NOW()` | Creation timestamp |

#### **`files`** (The logical document metadata & concurrency lock)

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` / `INT` | **PK** | Unique logical file ID |
| `repository_id` | `UUID` / `INT` | **FK** $\rightarrow$ `repositories(id)` | Parent repository |
| `folder_id` | `UUID` / `INT` | **FK** $\rightarrow$ `folders(id)`, `NULL` | Parent folder (`NULL` = repo root) |
| `name` | `VARCHAR` | `NOT NULL` | Current filename (e.g., `Report.pdf`) |
| `current_version_id` | `UUID` / `INT` | **FK** $\rightarrow$ `file_versions(id)`, `NULL` | Points to latest version for fast reads & optimistic locking |
| `is_deleted` | `BOOLEAN` | `DEFAULT FALSE` | Soft-delete flag so audit history stays intact |
| `updated_at` | `TIMESTAMP` | `DEFAULT NOW()` | Last modified timestamp |

#### **`file_versions`** (Immutable history of every upload/restore)

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` / `INT` | **PK** | Unique version record ID |
| `file_id` | `UUID` / `INT` | **FK** $\rightarrow$ `files(id)` | Parent logical file |
| `version_number` | `INT` | `NOT NULL` | Sequential integer (`1, 2, 3...`), unique per `file_id` |
| `storage_key` | `VARCHAR` | `NOT NULL` | Path/key to binary file in S3/disk (never stored in DB) |
| `mime_type` | `VARCHAR` | `NOT NULL` | File format (DOCX, PDF, PPTX, TXT) |
| `size_bytes` | `BIGINT` | `NOT NULL` | File size in bytes |
| `change_note` | `TEXT` | `NULL` | Optional commit/change description |
| `uploaded_by` | `UUID` / `INT` | **FK** $\rightarrow$ `users(id)` | User who uploaded or restored this version |
| `created_at` | `TIMESTAMP` | `DEFAULT NOW()` | Upload timestamp |

#### **`activity_logs`** (Audit trail for collaboration)

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` / `INT` | **PK** | Unique log entry ID |
| `workspace_id` | `UUID` / `INT` | **FK** $\rightarrow$ `workspaces(id)` | Scopes logs to a workspace |
| `actor_id` | `UUID` / `INT` | **FK** $\rightarrow$ `users(id)` | User who performed the action |
| `action_type` | `ENUM` | `NOT NULL` | `UPLOAD`, `UPDATE`, `RESTORE`, `DELETE`, `MEMBER_ADD`, `ROLE_CHANGE` |
| `target_type` | `VARCHAR` | `NOT NULL` | `'FILE'`, `'VERSION'`, `'MEMBER'`, `'REPOSITORY'` |
| `target_id` | `UUID` / `INT` | `NOT NULL` | ID of the affected entity |
| `details` | `JSONB` / `TEXT` | `NULL` | Extra context (e.g., `"Restored v1 as v4"`) |
| `created_at` | `TIMESTAMP` | `DEFAULT NOW()` | When the action happened

 |

---

### 2. Key Relationships (For Your ER Diagram)

* **1-to-Many (`1:N`):**
* One `User` owns many `Workspaces`.
* One `Workspace` contains many `Repositories` and `ActivityLogs`.
* One `Repository` contains many `Folders` and `Files`.
* One `Folder` can contain many sub-`Folders` (self-referencing) and many `Files`.
* One `File` has many `FileVersions` (and `files.current_version_id` points back `1:1` to the latest row in `file_versions`).


* **Many-to-Many (`M:N`):**
* `Users` $\leftrightarrow$ `Workspaces` resolved via `workspace_members` (carrying the `role` attribute).





---

### 3. How This Solves Your Hardest Backend Rules

1. **Non-Destructive Restore:** When a user restores `v1`, you copy `v1`'s `storage_key` into a brand-new row in `file_versions` with `version_number = 4` (if `v3` was latest) and update `files.current_version_id` to point to `v4`. Nothing is deleted.


2. **Optimistic Locking (Concurrent Updates):** When the frontend loads a file to edit/update it, it also receives `current_version_id`. When uploading the new version, the frontend sends back that `base_version_id`. Your backend runs:
```sql
UPDATE files 
SET current_version_id = :new_version_id 
WHERE id = :file_id AND current_version_id = :base_version_id;

```


If `0 rows affected`, someone else updated the file in the meantime—return a `409 Conflict` error.