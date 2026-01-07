# Hika Trip Planner — Product Requirements Document

## Overview

A web-based trip planning feature for Hika that lets hikers plan multi-day adventures, visualize routes, and prepare for their trips with weather and difficulty insights.

**Goal:** Learn the Lucis tech stack (TypeScript, NestJS, React, Prisma, AWS CDK) by building a real feature for Hika.

**Timeline:** 2 weeks

**Stack:**
- Frontend: React + TypeScript + Tailwind + Vite
- Backend: NestJS + TypeScript + Prisma + PostgreSQL
- Infrastructure: AWS CDK (Fargate, RDS, S3)
- CI/CD: GitHub Actions
- Monorepo: PNPM workspaces

---

## User Stories

### Core
1. **As a hiker**, I want to create a multi-day trip by selecting trails from Hika's database
2. **As a hiker**, I want to see my trip on a map with day-by-day segments
3. **As a hiker**, I want to see the elevation profile for each day
4. **As a hiker**, I want to see weather forecasts for my trip dates
5. **As a hiker**, I want to save and share my trip plans

### Nice to Have
6. **As a hiker**, I want difficulty ratings based on distance + elevation
7. **As a hiker**, I want estimated calories burned per day
8. **As a hiker**, I want to export my trip to GPX
9. **As a hiker**, I want offline access to my trip details

---

## Data Model

```prisma
// schema.prisma

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  trips     Trip[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Trip {
  id          String    @id @default(cuid())
  name        String
  description String?
  startDate   DateTime?
  endDate     DateTime?
  isPublic    Boolean   @default(false)
  
  userId      String
  user        User      @relation(fields: [userId], references: [id])
  
  days        TripDay[]
  
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}

model TripDay {
  id          String   @id @default(cuid())
  dayNumber   Int
  date        DateTime?
  notes       String?
  
  tripId      String
  trip        Trip     @relation(fields: [tripId], references: [id], onDelete: Cascade)
  
  segments    TripSegment[]
  
  // Computed/cached fields
  totalDistanceM    Float?
  totalElevationM   Float?
  estimatedDurationMin Int?
  estimatedCalories Int?
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model TripSegment {
  id          String   @id @default(cuid())
  order       Int
  
  // Reference to Hika trail or custom segment
  trailId     String?
  
  // For custom segments (not from Hika DB)
  name        String?
  geometry    Json?    // GeoJSON LineString
  distanceM   Float?
  elevationGainM Float?
  elevationLossM Float?
  
  tripDayId   String
  tripDay     TripDay  @relation(fields: [tripDayId], references: [id], onDelete: Cascade)
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

---

## API Endpoints

### Auth
```
POST   /auth/register     # Create account
POST   /auth/login        # Login, returns JWT
GET    /auth/me           # Get current user
```

### Trips
```
GET    /trips             # List user's trips
POST   /trips             # Create trip
GET    /trips/:id         # Get trip with days & segments
PUT    /trips/:id         # Update trip
DELETE /trips/:id         # Delete trip
GET    /trips/:id/share   # Get shareable link
```

### Trip Days
```
POST   /trips/:tripId/days           # Add day
PUT    /trips/:tripId/days/:dayId    # Update day
DELETE /trips/:tripId/days/:dayId    # Remove day
POST   /trips/:tripId/days/reorder   # Reorder days
```

### Trip Segments
```
POST   /trips/:tripId/days/:dayId/segments           # Add segment
PUT    /trips/:tripId/days/:dayId/segments/:segId    # Update segment
DELETE /trips/:tripId/days/:dayId/segments/:segId    # Remove segment
POST   /trips/:tripId/days/:dayId/segments/reorder   # Reorder segments
```

### External
```
GET    /weather?lat=X&lon=Y&date=YYYY-MM-DD   # Weather forecast
GET    /trails/search?q=X&bounds=X            # Search Hika trails
GET    /trails/:id                            # Get trail details
```

---

## Frontend Pages

### `/` — Home
- Hero with CTA to create trip
- List of user's recent trips (if logged in)
- Featured public trips

### `/trips/new` — Create Trip
- Trip name, description, dates
- Redirect to planner on create

### `/trips/:id` — Trip Planner (main feature)
- **Left panel:** Day list with segments
- **Center:** Interactive map (Mapbox/MapLibre)
- **Right panel:** Details (weather, stats, elevation chart)
- **Actions:** Add day, add segment, drag to reorder

### `/trips/:id/view` — Public Trip View
- Read-only version for sharing
- Print-friendly layout

### `/auth/login` & `/auth/register`
- Simple auth forms

---

## Component Structure

```
src/
├── components/
│   ├── ui/                    # Shadcn/Tailwind primitives
│   ├── map/
│   │   ├── TripMap.tsx        # Main map component
│   │   ├── RouteLayer.tsx     # GeoJSON route display
│   │   └── DayMarkers.tsx     # Start/end markers per day
│   ├── trip/
│   │   ├── TripHeader.tsx     # Title, dates, share button
│   │   ├── DayList.tsx        # Sidebar day list
│   │   ├── DayCard.tsx        # Single day with segments
│   │   ├── SegmentItem.tsx    # Single segment row
│   │   └── AddSegmentModal.tsx
│   ├── charts/
│   │   └── ElevationChart.tsx # Recharts elevation profile
│   └── weather/
│       └── WeatherForecast.tsx
├── pages/
│   ├── Home.tsx
│   ├── TripPlanner.tsx
│   ├── TripView.tsx
│   └── Auth.tsx
├── hooks/
│   ├── useTrip.ts             # Trip CRUD operations
│   ├── useWeather.ts          # Weather API
│   └── useMap.ts              # Map interactions
├── lib/
│   ├── api.ts                 # API client (fetch wrapper)
│   ├── geo.ts                 # GeoJSON helpers
│   └── stats.ts               # Distance/elevation calculations
└── types/
    └── index.ts               # Shared TypeScript types
```

---

## Technical Notes

### Map
- Use MapLibre GL JS (open source) or Mapbox GL JS
- Tile source: OpenStreetMap or Maptiler
- Route display: GeoJSON LineString with day-based coloring

### Weather API
- Open-Meteo (free, no API key): https://open-meteo.com/
- Cache responses in Redis or DB (forecasts don't change often)

### Elevation Data
- If trail has elevation data, use it
- Otherwise, query Open-Elevation API or store elevation in PostGIS

### Calorie Estimation
- Formula: `calories = (distance_km * weight_kg * 0.9) + (elevation_gain_m * weight_kg * 0.1)`
- Use default weight (70kg) or let user set preference

### Auth
- JWT tokens (access + refresh)
- Store refresh token in httpOnly cookie
- Access token in memory (React state)

---

## Infrastructure (AWS CDK)

```
lib/
├── hika-trip-stack.ts
│   ├── VPC
│   ├── RDS PostgreSQL (db.t3.micro for dev)
│   ├── Fargate Service (API)
│   ├── S3 Bucket (static frontend)
│   ├── CloudFront Distribution
│   └── Secrets Manager (DB creds, JWT secret)
```

### Environments
- `dev`: Single Fargate task, small RDS
- `prod`: Auto-scaling Fargate, larger RDS, read replicas

---

## CI/CD (GitHub Actions)

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - run: pnpm install
      - run: pnpm test
      - run: pnpm lint

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
      - run: pnpm install
      - run: pnpm build
      - run: pnpm cdk deploy --require-approval never
```

---

## Milestones

### Week 1: Foundation
- [ ] Day 1-2: Project setup (monorepo, TypeScript, ESLint, Prettier)
- [ ] Day 3-4: NestJS API with Prisma (User, Trip, TripDay, TripSegment)
- [ ] Day 5: Auth (JWT, register, login)
- [ ] Day 6-7: React app shell, routing, basic UI

### Week 2: Features & Deploy
- [ ] Day 8-9: Trip planner UI (map, day list, segments)
- [ ] Day 10: Weather integration, elevation charts
- [ ] Day 11-12: AWS CDK infrastructure
- [ ] Day 13: GitHub Actions CI/CD
- [ ] Day 14: Polish, testing, documentation

---

## Success Criteria

1. ✅ Can create, edit, and delete trips
2. ✅ Can add days with multiple trail segments
3. ✅ Map displays full route with day colors
4. ✅ Weather forecast shown for trip dates
5. ✅ Elevation profile per day
6. ✅ Deployed on AWS via CDK
7. ✅ CI/CD pipeline passing

---

## Interview Talking Points

After building this, you can say:

> "I built a trip planner feature for my hiking app in 2 weeks using your exact stack. TypeScript monorepo with PNPM, NestJS backend with Prisma, React frontend with Tailwind, deployed on AWS Fargate with CDK, CI/CD via GitHub Actions. I used Cursor throughout — started with a PRD like this one, then built iteratively with AI assistance. Here's the repo."

This demonstrates:
- 0→1 building ability
- Full-stack competence
- Your exact tech stack proficiency
- AI-assisted development workflow
- Shipping something real, not a toy project
