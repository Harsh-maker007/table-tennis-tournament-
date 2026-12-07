# Table Tennis Tournament Manager — Architecture & Deliverables

## 1. Database Schema (24 Entities)
Defined in `prisma/schema.prisma`:
- **Identity & Org**: `users`, `organizations`, `plans`, `subscriptions`
- **Event & Venue**: `tournaments`, `venues`, `tables`, `categories`
- **Participants**: `players`, `teams`, `registrations`
- **Competition**: `matches`, `games`, `scores`, `standings`, `brackets`
- **Finance & Ratings**: `payments`, `refunds`, `ratings`, `rating_history`, `certificates`
- **Operations**: `notifications`, `announcements`, `audit_logs`

## 2. API Endpoint List
- `GET /api/tournaments` — List tournaments with category & registration counts
- `POST /api/tournaments` — Create tournament, venue, tables, and categories
- `GET /api/tournaments/[slug]` — Full public microsite payload (matches, standings, brackets, announcements)
- `PATCH /api/tournaments/[slug]` — Update tournament status/details
- `POST /api/tournaments/[slug]/register` — Player registration with duplicate-category guard, waitlist, UPI payment & notification
- `POST /api/categories/[id]/draw` — Auto-generate balanced Group + Knockout or Single Elimination draw + conflict-free table schedule
- `GET /api/matches` — List matches (filter by `status`, `tournamentId`)
- `GET /api/matches/[id]` — Match details with games and audit logs
- `PATCH /api/matches/[id]` — Update table/time slot with simultaneous-match conflict prevention
- `POST /api/matches/[id]/score` — Live scoring (`START`, `POINT`, `WALKOVER`, `RETIRED`, `OVERRIDE`), auto game/match win, bracket progression, standings & ELO update, SSE broadcast
- `GET /api/realtime` — Server-Sent Events (SSE) stream for live score, bracket, and leaderboard updates
- `GET /api/players/[id]` — Player profile, ELO, certificates, match history
- `GET /api/leaderboards` — Overall player ELO leaderboard & corporate/club leaderboard
- `GET /api/analytics` — Organizer KPIs, category breakdown, table utilization, top affiliations
- `POST /api/auth/otp` — Phone OTP send & verify (`123456` in demo mode)

## 3. Frontend Page Structure
- `/` — Landing page, tournament discovery, features, pricing
- `/t/[slug]` — Public tournament microsite (QR code, live matches, schedule, standings, knockout bracket, rules)
- `/t/[slug]/scoreboard` — TV / venue screen live scoreboard
- `/t/[slug]/register` — Mobile-first OTP + Category + UPI registration wizard
- `/leaderboards` — Player ELO & Corporate/Club leaderboards
- `/players/[id]` — Player profile, ELO stats, match history, printable/shareable certificates
- `/scorekeeper` — Referee match selector
- `/matches/[id]/score` — Touch-friendly live scoring screen with offline queue & service indicator
- `/organizer` — Organizer command center & draw generator
- `/organizer/new` — 5-minute tournament creation wizard
- `/organizer/analytics` — Organizer KPIs & Recharts visualizations

## 4. User Roles & Permissions Matrix
| Capability | Super Admin | Organizer | Referee / Scorekeeper | Player | Public Visitor |
|---|---|---|---|---|---|
| View public tournament, bracket, scoreboard | Yes | Yes | Yes | Yes | Yes |
| Register & pay entry fee | Yes | Yes | Yes | Yes | — |
| Download personal certificates | Yes | Yes | — | Yes | — |
| Enter live scores / walkovers | Yes | Yes | Yes | — | — |
| Override completed scores (audited) | Yes | Yes | — | — | — |
| Create tournament, generate draws, refunds | Yes | Yes | — | — | — |
| Manage platform plans & organizations | Yes | — | — | — | — |

## 5. Workflows
- **Scoring & Bracket Progression**: `POST /api/matches/[id]/score` validates ITTF 11-point deuce rules (`isGameWon`), updates service indicator (`getServingPlayer`), advances winners to `nextMatchId`, recalculates group standings (`Win=3, Loss=1, WO Win=3, WO Loss=0`), updates ELO ratings (`K=32`), logs to `audit_logs`, and pushes real-time SSE events.
- **Conflict-Free Scheduling**: `generateCategoryDraw` and `PATCH /api/matches/[id]` enforce 15–20 minute player rest buffers and prevent simultaneous double-booking.

## 6. Deployment Instructions
1. Provision PostgreSQL (Supabase / Railway / Neon) and update `provider = "postgresql"` in `prisma/schema.prisma`.
2. Set `DATABASE_URL`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `WHATSAPP_API_TOKEN`, `RESEND_API_KEY` in Vercel environment variables.
3. Run `npx prisma db push && npx tsx prisma/seed.ts`.
4. Deploy frontend & API routes to Vercel (`vercel --prod`).

## 7. Testing Checklist
- [x] Prisma schema push & 32-player seed script (`npx prisma db push && npx tsx prisma/seed.ts`)
- [x] Production TypeScript & Next.js build (`npm run build`)
- [ ] Live scoring deuce (10-10 win by 2) & automatic next-round advancement
- [ ] Duplicate registration prevention on same category
- [ ] Offline scoring queue flush when network reconnects

## 8. Roadmap (V1 → V2 → V3)
- **V1 (Current MVP)**: Tournament wizard, 32-player Group+Knockout & Single Elim, OTP + UPI registration, touch live scorer with offline queue, TV scoreboard, corporate & ELO leaderboards, analytics, certificates.
- **V2**: Double elimination, Swiss & Team League formats, Razorpay live webhooks, WhatsApp Cloud API automated match reminders, bulk CSV player import/export, drag-and-drop schedule editor.
- **V3**: Multi-city state association rankings, season-long corporate leagues, automated highlight poster generator, sponsor ad placements on TV scoreboards.
