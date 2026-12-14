# Privacy and Security

## Data ownership and isolation

Each deployment is an independent travel space with its own SQLite database and upload directory. The repository and generic Docker image should contain application code and generic assets only, not a deployer's travel records or photographs.

Runtime data is stored under data/ locally or /app/data in Docker:

- travel.db: travel content, member accounts, settings, audit records and media metadata.
- uploads/: processed WebP images.
- Backup and restore staging files: temporary files managed by the application.

Do not commit runtime databases, uploads, local environment files, CLI credentials, or private backups.

## Site visibility

The web setup form at `/setup` preselects **PRIVATE**. Sites initialized through environment variables or the CLI default to **PUBLIC** if no visibility setting exists. Check `/admin/settings` before uploading personal content.

- In **PUBLIC** mode, visitors can browse the home page, destinations, visited places, notes and linked photos without logging in.
- The admin area always requires a valid member session.
- Future trip plans, planned budgets and external guide links remain in the authenticated admin area.

The administrator can switch to **PRIVATE** mode. Private mode requires an authenticated member session for travel pages and media. Health checks and properly scoped CLI API tokens continue to work independently of public page visibility.

Archiving is reversible, not deletion. Archived destinations are removed from public pages. Archived places also hide linked timeline events and diaries. Anonymous media requests require a visible content reference; members can preview archived images with private, non-cacheable responses. Shared images remain visible if another visible record still uses them.

A visibility switch is not a way to revoke content already copied, downloaded, cached, or indexed by visitors.

## Member accounts and permissions

A site supports up to two active member accounts; inactive historical identities retained during restore do not consume login slots:

- ADMIN: site settings, account management, backup/restore and travel content.
- EDITOR: shared travel content management, without administrator-only operations.

There is no public registration endpoint. Each member has a separate password and session. Passwords are stored as salted scrypt hashes; session tokens are stored as SHA-256 hashes. Login attempts are throttled and privileged changes are audited.

## Photo processing

The web album accepts static JPEG, PNG, WebP and AVIF images up to 20 MiB each. CLI uploads accept JPEG, PNG and WebP images up to 8 MiB each. The server validates the image format, limits pixel count, corrects orientation, resizes images, converts them to WebP and removes EXIF/GPS metadata.

Travel diary photos use managed media records and the same site-visibility gate as other uploaded images. Soft-deleted visits keep their photos in the trash until explicitly purged. Replacing a cover, removing a photo, purging a trashed visit, or canceling an import releases only assets with no remaining content or active-draft references; archived records retain their photos. Do not upload photos of other people without appropriate permission.

Full-site ZIP export and restore require a same-origin administrator session, not an editor account or CLI Token. Exported ZIPs contain sensitive data and are not encrypted. File hashes detect corruption, not whether an unknown backup source is trustworthy. Restore disables historical login credentials and keeps the new instance administrator. See [Backup and restore](PRIVATE-BACKUP-RESTORE.md).

## API tokens

CLI API Tokens are scoped, revocable, bound to the creating member, and stored in the database as hashes. A newly created token is displayed once. Do not paste it into chat, an AI prompt, a command-line argument, source code, screenshots, or issue reports.

## Deployment

- Use HTTPS in production.
- Keep BOOTSTRAP_ADMIN_PASSWORD out of source control and remove it from deployment settings after initial setup.
- Keep SQLite and uploads in a persistent data volume.
- Back up the database and all required image directories together.
- Restrict access to backup ZIP files; backups may contain password hashes, account data, private diaries and photographs.
- Never place SQLite databases or uploaded files under public/.

## Reporting a vulnerability

Please follow [SECURITY.md](../SECURITY.md). Avoid publishing exploit details or private travel data in public issues.
