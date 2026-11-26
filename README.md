# D&D Character Registry

A learning project for a TypeScript web application with a React frontend, an Express API, and a local PostgreSQL database. The app can create, list, view, update, and delete characters for both the 2014 and 2024 D&D 5e rulesets.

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
│   │   ├── pool.ts              # Shared PostgreSQL connection pool
│   │   ├── character-select.ts  # Character query including related selections
│   │   ├── character-proficiencies.ts # Replace proficiency selections in a transaction
│   │   ├── character-inventory.ts # Replace attacks and inventory in a transaction
│   │   └── character-story.ts    # Replace features and connections in a transaction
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

The migrations create the `characters` table and add ability scores, identity and progression fields, combat and resource fields, related proficiency tables, coin balances, attacks, inventory items, story fields, features, allies or organizations, spellcasting ability, spell slots, spells, and ruleset support. Existing characters default to the 2024 ruleset when the ruleset migration is applied. New characters also default to 2024 unless another ruleset is selected. Ability scores default to `10`; experience points, temporary hit points, hit dice spent, death save counts, and coin balances default to `0`. Shield and Inspiration default to `false`. Armor Class, current and maximum hit points, Hit Die type, size, and speed may be left unset. Initiative is calculated from Dexterity.

`npm run migrate:down` rolls back the latest applied migration. Rolling back the initiative cleanup migration recreates the old manually entered initiative column (without restoring its former values). Rolling back the ruleset migration removes the ruleset and initiative fields and converts any background feature entries to the generic feature type. Earlier migrations remove their respective fields, tables, and data.

## Free deployment preview

The repository includes a Render Blueprint in `render.yaml`. It builds the React client and serves it from the Express app on the same origin, uses Render's assigned `PORT`, and runs database migrations before starting the service. The service expects a PostgreSQL connection string in `DATABASE_URL`.

For a free preview, create a Neon Postgres project and copy its pooled connection string, then use Render's Blueprint flow to create the service from this repository. Add the Neon connection string as the `DATABASE_URL` environment variable when prompted. Character records live in Neon; Render's free web service can sleep after 15 minutes idle, so the first request after sleeping may take about a minute. Keep a separate database backup before using the app for anything important.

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
- The shared create/edit form lets you select D&D 5e (2014) or D&D 5e (2024). Existing records stay on 2024 by default. The selected ruleset changes labels such as Race/Species and Inspiration/Heroic Inspiration; 2014 characters can record a background feature. Initiative is derived from Dexterity. Weapon mastery is available only for 2024 characters.
- The form records saving throw and skill proficiencies, armor training, weapon proficiencies, tool proficiencies, and languages. Skill and training choices use checkboxes; weapon, tool, and language entries are entered one per line.
- The form tracks copper, silver, electrum, gold, and platinum balances, multiple weapon attacks and damage cantrips, inventory entries for equipment, treasure, magic items, and ammunition, plus appearance and story fields, repeatable features, allies, organizations, spell slots, and a list of known or prepared spells.
- Inventory entries can track quantity, weight, value in copper pieces, equipped status, and magic item attunement. A character can be attuned to no more than three items.
- `/character-list` shows created characters. Select a character to open its full details; delete asks for confirmation first.
- `/character/:id` displays the character's identity, progression, ability scores, combat and resource details, proficiencies, coin balances, attacks, inventory, story, features, and connections.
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
  -d '{"ruleset":"2024","name":"Thorin","species":"Dwarf","characterClass":"Fighter","level":1,"background":"Soldier","experiencePoints":0,"armorClass":16,"shield":true,"currentHitPoints":12,"maximumHitPoints":12,"temporaryHitPoints":0,"hitDieType":"d10","hitDiceSpent":0,"deathSaveSuccesses":0,"deathSaveFailures":0,"heroicInspiration":false,"size":"Medium","speed":30,"strength":15,"dexterity":10,"constitution":14,"intelligence":10,"wisdom":12,"charisma":8,"savingThrowProficiencies":["strength","constitution"],"skillProficiencies":["athletics","perception"],"armorTraining":["light","medium","shields"],"weaponProficiencies":["Simple weapons","Martial weapons"],"toolProficiencies":["Smith's tools"],"languages":["Common","Dwarvish"],"goldPieces":12,"items":[{"itemType":"equipment","name":"Longsword","quantity":1,"weight":3,"valueCopper":1500,"equipped":true},{"itemType":"magic_item","name":"Ring of Protection","quantity":1,"requiresAttunement":true,"attuned":true}],"attacks":[{"attackType":"weapon","name":"Longsword","attackBonusOrDc":5,"damage":"1d8 + 3","damageType":"Slashing","range":"Melee","mastery":"Sap"},{"attackType":"cantrip","name":"Sacred Flame","attackBonusOrDc":13,"damage":"1d8","damageType":"Radiant","range":"60 ft."}]}'
```

Update example (only the supplied field changes):

```bash
curl -X PATCH http://localhost:3000/characters/1 \
  -H "Content-Type: application/json" \
  -d '{"strength":16}'
```

Create and update bodies are validated with Zod. `ruleset` accepts `2014` or `2024` and defaults to `2024`; weapon mastery is rejected for 2014 characters. Character names, species/race, and class must be non-empty strings; level and ability scores must be positive integers. Hit Die type, size, saving throw proficiencies, skill proficiencies, armor proficiencies/training, item types, attack types, feature types, ally/organization types, spellcasting ability scores, and weapon mastery use supported values. Spell levels range from cantrip level `0` through level `9`; slot counts must be nonnegative, expended slots cannot exceed total slots, and one slot entry is allowed per level. Death save counts must be between `0` and `3`, and no character may have more than three attuned items. Proficiency, attack, inventory, feature, connection, spell slot, and spell collections are returned as arrays; PATCH replaces a collection only when that property is included. An update must include at least one recognized field. Invalid request data, database constraint violations, or IDs return `400`; a missing character returns `404`. Successful creation returns `201`, successful deletion returns `204`, and character responses use camelCase keys such as `characterClass`, `currentHitPoints`, and `createdAt`.

## Current scope

Character records include ruleset, name, species/race, class, level, background, optional subclass, experience points, optional alignment, six ability scores, Armor Class, shield status, current/maximum/temporary hit points, Hit Die type and spent count, death save counters, Inspiration status, size, speed, saving throw and skill proficiencies, armor proficiencies/training, weapon proficiencies, tool proficiencies, languages, five coin balances, attacks, inventory, appearance and story fields, features, allies, organizations, spell slots, and spells. Proficiencies, attacks, inventory, features, connections, and spell records are stored in related tables; some combat fields can remain unset. Hit Dice maximum is derived from character level. The API also calculates ability modifiers, initiative modifier, proficiency bonus, saving throw and skill bonuses, passive Perception, and spell save DC and attack bonus from source values. Ability scores are entered as final values; racial/background increases are not calculated automatically. The frontend supports creating, listing, viewing, updating, and deleting these records. Authentication, character ownership, expertise and other situational bonuses, and advanced spell automation are not implemented yet.

## Ruleset support and roadmap

The app now supports recording characters using either the 2014 or 2024 D&D 5e ruleset. Both editions share the same core character record; the selected ruleset controls edition-specific labels and weapon mastery availability. This is a character record and display tool, not a full rules engine.

1. **Identity and progression — complete:** Add background, optional subclass, experience points, and alignment to the database, validation schemas, API, and frontend.
2. **Combat and resources — complete:** Add Armor Class, shield status, current/maximum/temporary hit points, Hit Die type and spent count, death save counters, Heroic Inspiration, size, and speed to the database, validation schemas, API, and frontend.
3. **Proficiencies — complete:** Add saving throw and skill proficiencies, armor/weapon/tool training, and languages using related tables; expose them through the API and frontend.
4. **Attacks and equipment — complete:** Add weapon attacks and damage cantrips, inventory for equipment, treasure, magic items, and ammunition, coin balances, and magic item attunement.
5. **Features and story — complete:** Add appearance, backstory, personality traits, ideals, bonds, and flaws, plus repeatable class features, species traits, feats, allies, and organizations.
6. **Spellcasting — complete:** Record a character’s spellcasting ability, spell slots by level including expended slots, and known spells with prepared status, source, and notes.
7. **Calculated values — complete:** Return and display ability modifiers, proficiency bonus, saving throw and skill bonuses, passive Perception, spell save DC, and spell attack bonus based on each character’s recorded scores, level, and proficiencies. These values are derived in the API response; tracked resources such as current hit points and expended spell slots remain stored values.

Keep one-per-character fields on the character record, and use related tables for collections that can contain multiple entries. Prefer deriving values from source data when the rules determine them, to avoid values drifting out of sync.
