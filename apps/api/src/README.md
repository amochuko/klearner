# API (GraphQL Yoga + GraphQL Modules) — apps/api

Requirements:
- Node 18+
- PostgreSQL instance
- pnpm or npm installed at repo root

1. Copy .env
   cp .env.example .env
   # edit DATABASE_URL in .env to point to your Postgres

2. Install dependencies (from repository root)
   npm install

3. Run migrations
   cd apps/api
   npm run migrate
   # If migrate fails, ensure DATABASE_URL is correct

4. Seed initial data (optional)
   npm run seed

5. Start dev server
   npm run dev

The GraphQL endpoint will be available at http://localhost:4000/graphql
