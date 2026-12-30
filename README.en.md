<h1 align="center">
  <a href="#three-visits-to-kamakura">
    <picture>
      <source media="(max-width: 640px)" srcset="docs/preview/journal-mobile.jpg">
      <img src="docs/preview/journal.jpg" width="100%" alt="A Travel Journal for Two">
    </picture>
  </a>
</h1>

<p align="center">
  <strong>A Travel Journal for Two</strong><br>
  A self-hosted journal with two logins, one map and a timeline of every visit.
</p>

<p align="center">
  <a href="#quick-start"><strong>Quick start</strong></a> ·
  <a href="docs/DEPLOYMENT.md">Deployment</a> ·
  <a href="docs/PRIVATE-BACKUP-RESTORE.md">Backups</a> ·
  <a href="README.md">简体中文</a>
</p>

## Three visits to Kamakura

I missed my stop and found a tiny pudding shop on the walk back. Two years later, you found it with the map I drew. When we finally went together, we pointed at the same table and said, “That's where I sat last time.”

Kamakura gets one pin on the map. Open it to find **three separate visits**, each with its own date, travelers, journal entry and photo album.

<picture>
  <source media="(max-width: 640px)" srcset="docs/preview/kamakura-mobile.jpg">
  <img src="docs/preview/kamakura.jpg" width="100%" alt="The Kamakura page lists a solo visit in 2022, the other member's visit in 2024 and a shared visit in 2026.">
</picture>

<p align="center"><sub>These screenshots show the app in Chinese with a fictional story. A new journal starts empty.</sub></p>

## Quick start

Single container + single SQLite file with no external database or cache required—runs comfortably in 512 MB RAM. Start the prebuilt Linux AMD64 image on localhost:

```sh
docker run -d --name travel-journal -p 127.0.0.1:3000:3000 -v travel-journal-data:/app/data ghcr.io/zby909/travel-planner-next:latest
```

<details>
<summary><strong>Run with Docker Compose (NAS / VPS)</strong></summary>

```yaml
services:
  travel-journal:
    image: ghcr.io/zby909/travel-planner-next:latest
    container_name: travel-journal
    restart: unless-stopped
    ports:
      - "127.0.0.1:3000:3000"
    volumes:
      - travel-journal-data:/app/data

volumes:
  travel-journal-data:
```

</details>

1. Open [first-time setup](http://localhost:3000/setup), name the journal and create the administrator account. The form preselects **members only**.
2. Open **Record a trip** (`/admin/places/new`). Choose a new or existing place, save the visit and add photos to its album.
3. When you're ready to invite your partner, follow the [deployment guide](docs/DEPLOYMENT.md) to set up HTTPS and a reverse proxy. Sign in at an address you can both reach. Open **Members and invitations** (`/admin/users`) and share a single-use link. Your partner has 24 hours to open it and set a password.

The `travel-journal-data` volume holds the database and photos. Before upgrading, [export a backup](docs/PRIVATE-BACKUP-RESTORE.md). Mount the same volume at `/app/data` in the new container.

> [!IMPORTANT]
> If you create the administrator via environment variables or the CLI, the site defaults to **public** when no visibility setting exists. Check `/admin/settings` before adding personal content. Switching to private cannot recall copies that visitors have already saved.

## Keeping a journal together

- **Before you go**, save places to a wishlist. Add a plan when you need dates, a budget or a link to a guide. Only members can see plans and expenses.
- **On the road**, search for a place to fill in its coordinates. Both members can write, and a revision check catches conflicting edits before they overwrite an entry.
- **Back home**, bring dates and travelers over from a plan or record a visit directly. Order and caption photos, then feature a favorite on the cover.
- **Years later**, pick a place on the map or filter visits by who went. You can recover a deleted visit from the trash.

<picture>
  <source media="(max-width: 640px)" srcset="docs/preview/footprint-map-mobile.jpg">
  <img src="docs/preview/footprint-map.jpg" width="100%" alt="Offline footprint map with country, province and city views color-coded by shared visits and each partner's solo trips.">
</picture>

<p align="center"><sub>Offline country, province and city footprint map color-coded by traveler—no third-party map API required. Shown with fictional pins.</sub></p>

<details>
<summary><strong>Photos, storage and backups</strong></summary>

- The web album accepts JPG, PNG, WebP or AVIF files up to 20 MiB each. The server converts them to WebP, generates previews and strips EXIF and GPS metadata.
- Each place defaults to **120 photos and 24 MiB of compressed images**, shared across visits and photos in the trash. The administrator can adjust both limits.
- Archiving a place hides its entries, albums and timeline events until you restore it. Archiving a wishlist item keeps its plans.
- Before upgrading, download a ZIP of the database and photos from `/admin/restore`. Store it off the server. To restore, upload it to a blank instance, review the checks, confirm and restart. See [Backup and restore](docs/PRIVATE-BACKUP-RESTORE.md).

</details>

<details>
<summary><strong>Pages and shortcuts</strong></summary>

| Page | Path |
| --- | --- |
| Home, wishlist and destination | `/` · `/#destinations` · `/destinations/[id]` |
| Places, timeline and map | `/visited` · `/visited#timeline` · `/visited#footprint-map` |
| Visits to a place | `/visited/[id]` |
| Setup, invitation and login | `/setup` · `/invite/[token]` · `/login` |
| Editor and new visit | `/admin` · `/admin/places/new` |
| Members, settings and backups | `/admin/users` · `/admin/settings` · `/admin/restore` |
| Health check | `/api/health` |

Legacy `/memories` links redirect to the places page. A site supports two active accounts. Inactive accounts retained during a restore do not count toward that limit.

</details>

<details>
<summary><strong>Local development and testing</strong></summary>

The app uses Next.js App Router, React, TypeScript, Prisma, SQLite and Sharp. Install Node.js 22.13 or later and start the dev server from a fresh clone:

```sh
npm ci
cp .env.example .env
npm run db:generate
npm run db:deploy
npm run dev
```

On a trusted network, open [first-time setup](http://localhost:3000/setup). The local defaults are `data/travel.db` and `data/uploads/`. To create an administrator from the terminal instead, run `npm run user:create -- owner "Administrator" ADMIN` before starting the server. Enter the password twice when prompted.

```sh
npm run lint
npm run typecheck
npm run build
```

The [development guide](docs/DEVELOPMENT.md) lists commands and prerequisites for browser, migration, import, startup and recovery tests. These tests use isolated data.

</details>

## Documentation and license

[Deployment](docs/DEPLOYMENT.md) · [Development](docs/DEVELOPMENT.md) · [AI and CLI imports](docs/AI-CLI.md) · [Privacy](docs/PRIVACY-AND-SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Report a vulnerability](SECURITY.md)

Use `travelctl` and the [travel-import skill](skills/travel-import/SKILL.md) to draft and preview imports before confirming them. You can host HTML guides separately and save the links in your plans.

The project is under active development. The [MIT License](LICENSE) covers original code and documentation. Fonts, maps, photographs and dependencies have separate terms. Some photos in earlier commits carry CC BY-SA notices. Review the [third-party notices](docs/THIRD-PARTY-NOTICES.md) and [release checklist](docs/OPEN-SOURCE-RELEASE-CHECKLIST.md) before redistribution.
