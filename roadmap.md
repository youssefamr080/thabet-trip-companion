# Thabet Comfort Trip roadmap

## Current increment — fleet and 2D seats
- [x] Add secure vehicle storage and administrator create/edit controls.
- [x] Add vehicle types, specifications and configurable interactive 2D seating.
- [x] Verify saved vehicles and seat layouts on desktop and mobile.

## Current increment — trips, tickets and the money manifest
- [x] Record every trip with its own date and its own vehicle.
- [x] Issue each reservation a printable ticket carrying a QR code and the booked seat numbers.
- [x] Show a finished trip as a manifest listing who paid and who still owes.
- [x] Keep booking status and payment status separate, and serialize seat approval in the database.
- [x] Verify booking, tickets and payments in the browser with an isolated administrator test account.

## Current increment — owner account
- [x] Fix owner activation so an existing owner account receives a password-setup link.
- [x] Verify owner sign-in reaches the administrator dashboard and signed-out access is blocked.
- [ ] Confirm the owner receives the activation email (needs a configured email sender).

## Current increment — simple company accounts
- [x] Simplify adding a tourism company to its essential details.
- [x] Allow account access by either mobile number or email address.
- [x] Let the administrator delete a company, archiving it when booking history must be preserved.
- [ ] Verify the simplified creation and sign-in flows for both contact methods.

## Current increment — company staff permissions
- [ ] Let a company manager create staff access with per-employee permissions.
- [ ] Enforce each employee's permitted views and booking actions on the server and in the interface.
- [ ] Keep company data isolated across companies and verify allowed and denied actions.

## Current increment — public introduction
- [x] Add a public Arabic introduction page for tourism and transport companies.
- [x] Store demo requests securely and verify the full submission flow.
- [x] Keep the existing sign-in experience unchanged.

## Web foundation
- [x] Apply the new identity across the existing pages and metadata.
- [x] Harden authenticated workspace access and company account management.
- [x] Verify signed-in access, denied access, and company isolation.
- [x] Document the supported architecture and staged delivery scope.

## Subsequent delivery phases
1. Complete users, configurable roles, permissions and scoped staff access.
2. Geography, routes, vehicles and configurable seat layouts.
3. Trips, transactional segment inventory, expiring holds and reservations.
4. Tourism company employee portal and customer booking experience.
5. Verified manual payments, ledger, expenses and PDF/Excel reports.
6. Supervisor custody, signed QR tickets and roadside bookings.
7. Active-trip GPS and live maps.
8. Inventory-synchronized advertising and display adapters.
9. Rental marketplace, owner approvals, historical commissions and withdrawals.
10. Airport transfers, driver scheduling, complaints and notifications.
11. Security, performance, recovery and deployment review.

## External prerequisites
- Owner activation requires access to the designated email inbox.
- Push/SMS/WhatsApp delivery requires an approved service and disclosed operating costs.
- External displays require the actual device model, protocol and hardware tests.
- Flight status and future electronic payments require approved providers and credentials.
