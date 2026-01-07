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
1. **As a hiker**, I want to click on a map to add waypoints and have the app calculate the best hiking route between them
2. **As a hiker**, I want to organize my route into multiple days
3. **As a hiker**, I want to see the elevation profile for each day
4. **As a hiker**, I want to see weather forecasts for my trip dates
5. **As a hiker**, I want to save and share my trip plans

### Nice to Have
6. **As a hiker**, I want difficulty ratings based on distance + elevation
7. **As a hiker**, I want estimated calories burned per day
8. **As a hiker**, I want to export my trip to GPX
9. **As a hiker**, I want to drag waypoints to adjust my route
10. **As a hiker**, I want route suggestions that prefer trails over roads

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
  
  waypoints   Waypoint[]
  
  // Cached route data (calculated from waypoints)
  routeGeometry     Json?    // GeoJSON LineString - the calculated route
  totalDistanceM    Float?
  totalElevationGainM Float?
  totalElevationLossM Float?
  estimatedDurationMin Int?
  estimatedCalories Int?
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model Waypoint {
  id          String   @id @default(cuid())
  order       Int
  
  // Location
  lat         Float
  lng         Float
  name        String?  // Optional label (e.g., "Lunch spot", "Camp")
  
  tripDayId   String
  tripDay     TripDay  @relation(fields: [tripDayId], references: [id], onDelete: Cascade)
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@unique([tripDayId, order])
}
```

### Routing Logic

When waypoints change, recalculate the route:
1. Take all waypoints in order for a day
2. Call routing API (e.g., OSRM, GraphHopper, or OpenRouteService) with `profile=foot-hiking`
3. Store the returned geometry + distance + elevation in TripDay
4. Frontend displays the calculated route on the map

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

### Waypoints
```
POST   /trips/:tripId/days/:dayId/waypoints           # Add waypoint (triggers route recalc)
PUT    /trips/:tripId/days/:dayId/waypoints/:wpId     # Update waypoint position
DELETE /trips/:tripId/days/:dayId/waypoints/:wpId     # Remove waypoint
POST   /trips/:tripId/days/:dayId/waypoints/reorder   # Reorder waypoints
```

### Routing
```
POST   /routing/calculate    # Calculate route between points
       Body: { waypoints: [{lat, lng}, ...], profile: "foot-hiking" }
       Returns: { geometry: GeoJSON, distanceM, elevationGainM, durationMin }
```

### External
```
GET    /weather?lat=X&lon=Y&date=YYYY-MM-DD   # Weather forecast
```

### Routing Service Options
- **OpenRouteService** (free tier, hiking profiles): openrouteservice.org
- **GraphHopper** (free tier): graphhopper.com
- **OSRM** (self-hosted, free): project-osrm.org
- **Valhalla** (self-hosted, great hiking): github.com/valhalla/valhalla

Recommended: **OpenRouteService** — free API, has `foot-hiking` profile, returns elevation data.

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
- **Left panel:** Day list with waypoints
- **Center:** Interactive map (MapLibre)
  - Click to add waypoint
  - Drag waypoints to reposition
  - Route auto-calculated between waypoints
- **Right panel:** Details (weather, stats, elevation chart)
- **Actions:** Add day, click to add waypoints, drag to reorder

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
│   │   ├── RouteLayer.tsx     # GeoJSON route display (calculated route)
│   │   ├── WaypointMarkers.tsx # Draggable waypoint markers
│   │   └── DayMarkers.tsx     # Start/end markers per day
│   ├── trip/
│   │   ├── TripHeader.tsx     # Title, dates, share button
│   │   ├── DayList.tsx        # Sidebar day list
│   │   ├── DayCard.tsx        # Single day with waypoints
│   │   └── WaypointItem.tsx   # Single waypoint row (lat/lng, label)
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
│   ├── useRouting.ts          # Route calculation (calls routing API)
│   ├── useWeather.ts          # Weather API
│   └── useMapClick.ts         # Handle map clicks to add waypoints
├── lib/
│   ├── api.ts                 # API client (fetch wrapper)
│   ├── routing.ts             # OpenRouteService client
│   ├── geo.ts                 # GeoJSON helpers
│   └── stats.ts               # Distance/elevation calculations
└── types/
    └── index.ts               # Shared TypeScript types
```

---

## Technical Notes

### Map
- Use MapLibre GL JS (open source)
- Tile source: OpenStreetMap / Maptiler / CARTO
- Click handler to add waypoints
- Draggable markers for waypoints
- Route display: GeoJSON LineString with day-based coloring

### Routing
- **Service:** OpenRouteService (free, 2000 req/day)
- **Profile:** `foot-hiking` (prefers trails, avoids roads)
- **Flow:**
  1. User clicks map → waypoint added
  2. Frontend calls `/routing/calculate` with all day's waypoints
  3. Backend calls OpenRouteService API
  4. Returns route geometry + stats
  5. Cache result in TripDay.routeGeometry
- **API Key:** Get free key at openrouteservice.org/dev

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
