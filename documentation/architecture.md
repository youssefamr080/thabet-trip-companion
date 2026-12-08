# Thabet Comfort Trip — supported web architecture

## Scope and status
The complete master specification is retained as the product target. Implementation is phased; this document distinguishes existing functionality from planned contracts. No Python backend, Flutter client, APK or iOS binary is included in this web implementation.

## Runtime boundaries
```text
Public sign-in + explicitly marked sample pages
                    |
Authenticated role-specific web workspaces
                    |
TanStack authenticated server functions
                    |
Lovable Cloud Auth + PostgreSQL grants/RLS + transactional procedures
                    |
Future verified provider callbacks under /api/public/*
```
- Browser state is never an authorization source.
- Ordinary account reads use authenticated RLS, not privileged clients.
- Administrative Auth operations require a server-validated administrator role before loading the privileged client.
- Public provider callbacks must validate signatures/callers and input before any privileged operation.
- Public sample state cannot enter real account or financial records.

## Current normalized foundation
| Table | Purpose | Access |
|---|---|---|
| profiles | Existing display name, avatar and preferences | Own read/update |
| user_roles | Protected admin/company assignments | Own read only; verified server provisioning |
| transport_companies | Account ownership, contacts, payment permissions, credit limit, suspension | Administrator management; active owner read |
| transport_bookings | Existing legacy company requests and travel date | Administrator/active owning company read; decision procedure only |
| transport_audit | Booking decisions and company changes | Administrator read only |

Explicit Data API grants accompany RLS. Existing confirmed legacy seat approvals are serialized in the database and validate travel date, seat overlap, company status and credit. This legacy mechanism is **not** the future per-segment seat inventory and does not implement reservation creation or expiring holds.

## Account flow
- `/` and `/auth`: public sign-in, recovery request, owner invitation.
- `/reset-password`: invitation/recovery password setup.
- `/dashboard` and `/manage/*`: client-gated authenticated workspace; server reads enforce permissions independently.
- `getWorkspace`: validates roles and active company membership, then returns only rows RLS permits.
- `saveCompany`: administrator-only create/update; new account invitations, immutable login email, failure cleanup for newly created accounts. Phone accounts use a deterministic internal email because no SMS provider is connected.
- `deleteCompany`: administrator-only; deletes the company, role and auth account only when it has no bookings, otherwise archives it to preserve financial history.
- `decide`: authenticated database procedure; final authorization in the database.
- `claimOwner`: verifies the designated email and its confirmation with the Auth server before role provisioning.
- `login`: validates credentials through Auth, then rejects suspended companies. Phone identifiers resolve to the company's internal login email and lazily migrate older phone-only accounts.
- `inviteOwner`: fixed-recipient invitation with an allowlisted same-origin recovery destination. Delivery throttling currently depends on the Auth service; application-level rate limiting remains a later hardening task.

## Target module and schema map — not implemented yet
| Phase | Modules | Planned tables |
|---|---|---|
| 1 remainder | Configurable permissions, staff and scoped assignments | role definitions, permissions, role permissions, user assignments, account suspension |
| 2 | Geography, route administration, fleet and layouts | countries, governorates, cities, areas, places, airports, routes, route stops, vehicle types, vehicle models, vehicles, layout versions, seats, vehicle documents, maintenance |
| 3 | Scheduling and inventory | trips, trip stops, assignments, segment prices, inventory segments, holds, reservations, passengers, reservation seats, history |
| 4 | Company staff and customer portal | company memberships, customers, customer booking links |
| 5 | Verified financial records | payment methods, payment submissions, verified payments, refunds, immutable ledger entries, expenses, attachments |
| 6 | Supervisor operations | supervisor assignments, ticket records, QR verification, boarding records, collections, custody, settlements |
| 7 | Restricted active-trip tracking | tracking sessions, GPS observations, devices, visibility grants |
| 8 | Inventory-driven advertising | advertisements, target areas, history, external display devices and adapters |
| 9 | Rental providers and settlement | owners, owner approvals, rental vehicles, availability intervals, rental requests, document approvals, agreements, handover/return inspections, commission snapshots, entitlements, withdrawals |
| 10 | Transfers and service operations | drivers, flight details, airport transfer requests, complaints, disputes, completed-booking reviews, notifications, contact numbers |
| 11 | Operations and recovery | report jobs, export history, backup/recovery runbooks |

Keep user references as plain UUIDs or profile references except the existing approved profile/role links. Give every new public table explicit grants, RLS, indexes and an owner-read path for hidden/pending states. Financial and reservation changes require immutable history or audited exceptions, not ordinary record overwrites.

## Target interfaces and permissions
Super Admin, System Administrator, Operations Manager, Accounting Manager, Booking Employee, Customer Service Employee, Tourism Company Owner/Employee, Individual Customer, Bus Supervisor, Driver, Car Rental Company Owner, Individual Car Owner and Car Rental Employee are required target roles. Only the existing administrator/company roles are operational in this increment. Do not label a role or permission completed until its server enforcement and denial tests are delivered.

## Future API contract organization
Internal web operations remain typed authenticated server functions under feature modules. External versioned HTTP endpoints are added only when there is a real external caller, with authentication in each handler:
- `/api/public/v1/trips`: safe public trip projections only.
- `/api/public/v1/reservations`: authenticated caller, idempotency key and transactional inventory.
- `/api/public/v1/tracking`: assigned active trip only; bounded coordinates and timestamp.
- `/api/public/v1/displays`: provisioned device credentials and safe advertisement payloads.
- `/api/public/v1/webhooks/*`: verified provider signatures.
These are planned contracts, not currently deployed endpoints.

## Critical transaction rules for later phases
- Inventory is unique per trip/layout version/seat/segment; route intervals overlap only when their actual occupied segments overlap.
- Hold acquisition locks central inventory; expired holds are released transactionally when inventory is accessed and by a scheduled cleanup when required.
- Booking confirmation and payment state remain independent. Only verified payments affect collected balances; keep verification actor, time and receipt evidence.
- Roadside pickup cannot precede the latest passed stop; drop-off must follow pickup; offline requests remain unconfirmed.
- GPS writes require an active assigned trip and a tracking session; distinguish stale observations from live state.
- Advertisement availability is derived from the same inventory, never entered by supervisors. Full/completed/cancelled/expired trips stop active advertising.
- Save applied commission amount/rate on each rental booking; future setting changes never recalculate historical entitlement.
- QR payloads use opaque signed identifiers and permission-checked verification, not passenger details.
- Closed trips and ledger records require reasoned, authorized, audited exceptions.

## Frontend direction
Preserve the existing semantic design system while introducing role-specific functional screens. Arabic remains the current UI language; complete English/LTR, light/dark controls and localization are pending. Use actual model/layout data for 2D/3D selection and test both mobile and desktop. Do not turn static imagery into an inventory claim.

## Acceptance and release gates
Every increment runs applicable automated tests plus signed-in UI verification with actual records. Include negative company-isolation and suspension tests. Later reservation phases must add concurrency, hold expiry and segment tests; financial phases must prove ledger/report reconciliation. Test provider callbacks and real display hardware before declaring their integrations complete. Production release also requires operational backup/restore exercises, load testing and permission review.
