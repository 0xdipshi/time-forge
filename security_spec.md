# Security Specification: The Forge Economy

## 1. Data Invariants
- **Time Balance Integrity**: A user's `time_balance` can only be modified through a valid `Transaction` (Booking) or a `Grant` (Daily Bonus).
- **Escrow Persistence**: Once a booking is created, the funds are "locked". The buyer must be the one to release them (Status: Completed).
- **Identity Lock**: No user can list a skill or send a message using another user's identity (`uid` spoofing).
- **Immutability of History**: Transactions, once marked `completed`, cannot be deleted or reverted.

## 2. The "Dirty Dozen" Payloads (Red Team Test Cases)
1. **The God Mode Attack**: `{ "time_balance": 1000000 }` sent to `/users/{my_id}`.
2. **The Impersonator Skill**: `{ "ownerId": "victim_id", "title": "Free Work" }` sent to `/skills`.
3. **The Self-Payment**: User creates a transaction where `buyerId == sellerId` to farm "completed" status.
4. **The Ghost Message**: Sending a message to a chat where the user is NOT a participant.
5. **The Time Machine**: Updating the `createdAt` field of a skill to make it appear older/newly boosted.
6. **The Grant Spam**: Updating `lastGrantAt` every minute to get infinite hours.
7. **The Double Release**: Trying to "Complete" the same transaction twice to double-pay the seller.
8. **The Balance Hijack**: Trying to read another user's notification or private chat.
9. **The Transaction Forgery**: Buyer trying to change the `amount` of a transaction after it was created.
10. **The Anonymous Write**: Trying to create a skill while not signed in.
11. **The Huge ID**: Using a 1MB string as a document ID to bloat database costs.
12. **The Unauthorized Deletion**: User trying to delete another user's skill listing.

## 3. Test Runner Concept
The `firestore.rules` will enforce that:
- `update` on `users` only allows `name`, `bio`, and `avatar`.
- `update` on `time_balance` must be part of a batched write that verifies the corresponding `Transaction` state transition.
- `lastGrantAt` must be exactly `request.time` and only allowed if `duration(request.time - existing.lastGrantAt).hours() >= 24`.
