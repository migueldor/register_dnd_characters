# D&D Character Registry

A learning project for building a TypeScript web application with an Express API, PostgreSQL database, and React frontend. The current backend can create, list, retrieve, and delete characters. The frontend provides a form and character list that use those API routes.

## Project structure

```text
.
├── migrations/                 # PostgreSQL schema migrations
├── src/
│   ├── db/
│   │   └── pool.ts             # Shared PostgreSQL connection pool
│   ├── routes/
│   │   └── characters.ts       # Character API endpoints
│   ├── types/
│   │   └── character.ts        # Character and create-request types
│   ├── db-check.ts             # Standalone database connection/query exercise
│   └── server.ts               # Express app setup
└── client/                     # React + TypeScript app built with Vite
```

## Requirements

- Node.js compatible with the installed Vite version
- npm
- PostgreSQL running locally

## Database setup

Create a local PostgreSQL database:

```bash
createdb dnd_characters
```

Create a `.env` file in the project root and set the connection string for your local PostgreSQL user:

```env
DATABASE_URL=postgresql://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/dnd_characters
```

If your local PostgreSQL setup does not require a password, omit `:YOUR_PASSWORD` from the connection string. Keep `.env` private; do not commit real credentials.

Apply migrations from the project root:

```bash
npm install
npm run migrate:up
```

The initial migration creates the `characters` table with an automatically generated ID, name, species, class, level, and creation timestamp. Use a new migration for future schema changes rather than editing a migration that has already been applied.

`npm run migrate:down` rolls back the latest migration. The current initial migration drops the `characters` table, including its data, so use that command carefully.

## Run the application

Run the backend from the project root in one terminal:

```bash
npm run dev
```

Run the frontend in another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL printed by Vite. Vite proxies `/characters` requests to the Express API at `http://localhost:3000` during development.

## API

All character endpoints are mounted under `/characters`.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/characters` | List all characters |
| `GET` | `/characters/:id` | Retrieve one character by ID |
| `POST` | `/characters` | Create a character |
| `DELETE` | `/characters/:id` | Delete a character |

Example create request:

```bash
curl -X POST http://localhost:3000/characters \
  -H "Content-Type: application/json" \
  -d '{"name":"Thorin","species":"Dwarf","characterClass":"Fighter","level":1}'
```

The create endpoint expects `name`, `species`, `characterClass`, and a positive integer `level`. The API currently returns database fields using snake_case names, such as `character_class` and `created_at`. A successful delete returns HTTP `204` with no response body. Invalid IDs return `400`; a character ID that does not exist returns `404`.

## Current scope

Character records currently include name, species, class, level, generated ID, and creation time. The frontend supports creating and deleting characters and viewing the character list. The project does not yet include detailed ability scores, character editing, authentication, or a character detail page.
