# D&D Character Registry

A learning project for a TypeScript web application with a React frontend, an Express API, and a local PostgreSQL database. The app can create, list, view, update, and delete characters, including their six ability scores.

## Project structure

```text
.
├── client/                     # React + TypeScript frontend (Vite)
│   └── src/
│       ├── features/characters/ # Shared character types and create/edit form
│       ├── pages/               # Landing, create, list, detail, and edit pages
│       ├── App.tsx              # Frontend routes
│       ├── App.css              # Shared responsive styles
│       └── main.tsx             # React Router setup
├── migrations/                  # Versioned PostgreSQL schema changes
├── src/
│   ├── db/
│   │   └── pool.ts              # Shared PostgreSQL connection pool
│   ├── mappers/
│   │   └── character.ts         # Database row to API response mapping
│   ├── routes/                  # One Express router per endpoint
│   ├── schemas/
│   │   └── character.ts         # Zod validation schemas and inferred types
│   ├── db-check.ts              # Direct database INSERT/SELECT example
│   └── server.ts                # Express setup and route mounting
├── .env                         # Local database connection string (not committed)
└── README.md
```

## Requirements

- Node.js compatible with the installed Vite version
- npm
- PostgreSQL running locally

## Database setup

Create a local PostgreSQL database if you have not already:

```bash
createdb dnd_characters
```

Create a `.env` file in the project root with your local PostgreSQL connection string:

```env
DATABASE_URL=postgresql://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/dnd_characters
```

If your local PostgreSQL setup does not use a password, omit `:YOUR_PASSWORD`. Keep `.env` private and do not commit real credentials.

Install the backend dependencies and apply the migrations from the project root:

```bash
npm install
npm run migrate:up
```

The migrations create the `characters` table and add ability scores, identity and progression fields, and combat and resource fields. Ability scores default to `10`; experience points, temporary hit points, hit dice spent, and death save counts default to `0`. Shield and Heroic Inspiration default to `false`. Armor Class, current and maximum hit points, Hit Die type, size, and speed may be left unset.

`npm run migrate:down` rolls back the latest applied migration. Rolling back the combat and resources migration removes those fields and their data; rolling back the identity and progression migration removes those fields and their data; rolling back the ability score migration removes the six score columns and their data. Rolling back the initial migration drops the `characters` table and its data.

The optional direct database exercise can be run with:

```bash
npx tsx src/db-check.ts
```

It inserts a sample Thorin character and reads it back; each run inserts another row.

## Run the application

Start the backend from the project root in one terminal:

```bash
npm run dev
```

In another terminal, install and start the frontend:

```bash
cd client
npm install
npm run dev
```

Open the local URL printed by Vite. During development, Vite proxies `/characters` API requests to Express at `http://localhost:3000`.

## Frontend

- `/` is a landing page with two tiles: **Create new character** and **Character list**.
- `/create-character` opens the character form. Identity and progression fields and ability scores are arranged in two columns, with combat and resource fields in a section below.
- `/character-list` shows created characters. Select a character to open its full details; delete asks for confirmation first.
- `/character/:id` displays the character's identity, progression, ability scores, and combat and resource details.
- `/edit-character/:id` opens the shared character form with the saved values and sends changes through the PATCH endpoint.

The layout adapts to smaller screens, where the form sections and landing tiles stack vertically.

## API

All API routes are mounted under `/characters`.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/characters` | List characters |
| `GET` | `/characters/:id` | Retrieve a character |
| `POST` | `/characters` | Create a character |
| `PATCH` | `/characters/:id` | Update one or more character fields |
| `DELETE` | `/characters/:id` | Delete a character |

Create request example:

```bash
curl -X POST http://localhost:3000/characters \
  -H "Content-Type: application/json" \
  -d '{"name":"Thorin","species":"Dwarf","characterClass":"Fighter","level":1,"background":"Soldier","experiencePoints":0,"armorClass":16,"shield":true,"currentHitPoints":12,"maximumHitPoints":12,"temporaryHitPoints":0,"hitDieType":"d10","hitDiceSpent":0,"deathSaveSuccesses":0,"deathSaveFailures":0,"heroicInspiration":false,"size":"Medium","speed":30,"strength":15,"dexterity":10,"constitution":14,"intelligence":10,"wisdom":12,"charisma":8}'
```

Update example (only the supplied field changes):

```bash
curl -X PATCH http://localhost:3000/characters/1 \
  -H "Content-Type: application/json" \
  -d '{"strength":16}'
```

Create and update bodies are validated with Zod. Character names, species, and class must be non-empty strings; level and ability scores must be positive integers. Hit Die type and size use supported values, and death save counts must be between `0` and `3`. An update must include at least one recognized field. Invalid request data, database constraint violations, or IDs return `400`; a missing character returns `404`. Successful creation returns `201`, successful deletion returns `204`, and character responses use camelCase keys such as `characterClass`, `currentHitPoints`, and `createdAt`.

## Current scope

Character records include name, species, class, level, background, optional subclass, experience points, optional alignment, six ability scores, Armor Class, shield status, current/maximum/temporary hit points, Hit Die type and spent count, death save counters, Heroic Inspiration status, size, speed, generated ID, and creation time. Some combat fields can remain unset. Hit Dice maximum is derived from character level. The frontend supports creating, listing, viewing, updating, and deleting these records. Authentication, character ownership, proficiencies, inventory, spells, and other detailed character-sheet data are not implemented yet.

## Planned roadmap: 2024 ruleset

The project will use the revised 2024 D&D 5e character sheet as its target. Build each milestone through the full stack: add a database migration, update the Zod schemas, connect the API, and then update the frontend.

1. **Identity and progression — complete:** Add background, optional subclass, experience points, and alignment to the database, validation schemas, API, and frontend.
2. **Combat and resources — complete:** Add Armor Class, shield status, current/maximum/temporary hit points, Hit Die type and spent count, death save counters, Heroic Inspiration, size, and speed to the database, validation schemas, API, and frontend.
3. **Proficiencies — next:** Track saving throw and skill proficiencies, armor/weapon/tool training, and languages. Use related records for repeatable selections such as skills and languages.
4. **Attacks and equipment:** Add weapons and damage cantrips, inventory, coins, treasure, and magic item attunement. Characters can have multiple attacks and inventory items, so these belong in related tables.
5. **Features and story:** Add class features, species traits, feats, appearance, backstory, personality, and allies or organizations. Use related records for repeatable features and traits.
6. **Spellcasting:** Add spellcasting ability, spell slots, and known or prepared spells. Keep spell data in related tables so characters without spells do not need empty spell fields.
7. **Calculated values:** Calculate ability modifiers, proficiency bonus, saving throw and skill totals, passive Perception, and spell bonuses from the character’s scores, level, and proficiencies where possible. Store tracked values such as current hit points and spent hit dice.

Keep one-per-character fields on the character record, and use related tables for collections that can contain multiple entries. Prefer deriving values from source data when the rules determine them, to avoid values drifting out of sync.
