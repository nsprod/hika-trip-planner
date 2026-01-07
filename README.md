# Hika Trip Planner 🥾

Multi-day hiking trip planner built with the Lucis tech stack.

## Tech Stack

- **Monorepo:** PNPM workspaces
- **Backend:** NestJS + TypeScript + Prisma + PostgreSQL
- **Frontend:** React + TypeScript + Tailwind + Vite
- **Maps:** MapLibre GL JS
- **Infrastructure:** AWS CDK (Fargate, RDS)
- **CI/CD:** GitHub Actions

## Getting Started

### Prerequisites

- Node.js 20+
- PNPM 8+
- PostgreSQL (local or Docker)

### Setup

```bash
# Clone and install
git clone <your-repo>
cd hika-trip-planner
pnpm install

# Set up environment
cp packages/api/.env.example packages/api/.env
# Edit .env with your DATABASE_URL

# Run database migrations
pnpm db:migrate

# Start development
pnpm dev
```

### Development URLs

- **Frontend:** http://localhost:5173
- **API:** http://localhost:3000

## Project Structure

```
hika-trip-planner/
├── packages/
│   ├── api/          # NestJS backend
│   │   ├── src/
│   │   │   ├── auth/       # JWT authentication
│   │   │   ├── trips/      # Trip CRUD
│   │   │   ├── weather/    # Weather API integration
│   │   │   └── prisma/     # Database service
│   │   └── prisma/
│   │       └── schema.prisma
│   └── web/          # React frontend
│       └── src/
│           ├── components/
│           │   ├── map/      # MapLibre components
│           │   └── trip/     # Trip planner UI
│           └── pages/
├── infra/            # AWS CDK (TODO)
├── PRD.md            # Product requirements
└── README.md
```

## Milestones

### Week 1: Foundation
- [x] Project setup (monorepo, TypeScript)
- [ ] NestJS API with Prisma
- [ ] Auth (JWT)
- [ ] React app shell

### Week 2: Features & Deploy
- [ ] Trip planner UI
- [ ] Weather integration
- [ ] AWS CDK infrastructure
- [ ] GitHub Actions CI/CD

## License

Private - for learning purposes
