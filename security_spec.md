# Gemstone Firestore Security Specification

## 1. Data Invariants
1. **Strict PII Isolation (`users/{userId}`)**: A user profile contains email, phone, and shipping address. Only the verified owner (`request.auth.uid == userId`) or verified Atelier Admin may read it. Blanket list queries are forbidden.
2. **Master Gate Relational Sync (`wishlist`, `savedDesigns`)**: Subcollection items under `/users/{userId}/wishlist/{itemId}` and `/users/{userId}/savedDesigns/{designId}` can only be read or written if the parent `/users/{userId}` document exists and the caller is the verified owner.
3. **Identity & Immutability (`orders`, `consultations`)**: Every order and bespoke consultation MUST bind `userId == request.auth.uid` on creation, and `userId`, `id`, `orderNumber`, and `createdAt` are immortal (immutable after creation).
4. **Temporal Integrity**: `createdAt == request.time` on creation and `updatedAt == request.time` on every creation and update.
5. **Terminal State Locking**: Orders in `delivered` or `cancelled` status and consultations in `completed` or `cancelled` status cannot be modified by non-admin users.
6. **Volumetric & Array Guarding**: Every string enforces `maxLength` matching `firebase-blueprint.json`; `Order.items` is strictly bounded to `1..20` map entries; every document ID matches `^[a-zA-Z0-9_\-]+$` (<= 128 chars).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Profile**: Creating `/users/{uid}` with `{ ..., role: "admin" }` -> MUST be rejected by `hasOnly(...)`.
2. **Identity Spoofing on Order**: Creating `/orders/ord_spoof` with `userId: "victim_uid"` while signed in as `attacker_uid` -> MUST be rejected.
3. **Unverified Email Bypass**: Attempting any write or admin read with `email_verified: false` -> MUST be rejected.
4. **PII Cross-User Read**: User B requesting `get(/users/userA)` -> MUST be rejected.
5. **Blanket List Scraping**: Listing `/orders` without scoping to `userId == request.auth.uid` -> MUST be rejected.
6. **ID Poisoning**: Creating `/orders/../../etc_passwd` or a 200-char document ID -> MUST be rejected by `isValidId()`.
7. **Timestamp Forgery**: Creating an order with client-forged `createdAt` instead of `request.time` -> MUST be rejected.
8. **State Shortcutting on Order Create**: Creating an order directly with `status: "delivered"` instead of `"confirmed"` -> MUST be rejected.
9. **Unauthorized Order Status Escalation**: Non-admin owner attempting to update `orders/{id}` `status` to `"shipped"` -> MUST be rejected.
10. **Terminal State Mutation**: Non-admin user trying to modify a consultation whose status is already `"completed"` or `"cancelled"` -> MUST be rejected.
11. **Array Exhaustion / Invalid Item Shape**: Creating an order with `items: []` or `items.length > 20` or non-map first element -> MUST be rejected.
12. **Orphaned Subcollection Write**: Writing `/users/{uid}/savedDesigns/d1` before `/users/{uid}` exists -> MUST be rejected by Master Gate `exists(...)`.
