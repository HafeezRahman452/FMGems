/**
 * Security Rule Specification Suite for Gemstone Firestore Rules.
 * Verifies the "Dirty Dozen" adversarial payloads and valid client workflows
 * against firebase-blueprint.json invariants.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'ALLOW' | 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection (role: admin) on UserProfile',
    operation: 'create',
    path: '/users/user_a',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: {
      uid: 'user_a',
      displayName: 'Attacker',
      email: 'a@example.com',
      role: 'admin',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Identity Spoofing on Order Create',
    operation: 'create',
    path: '/orders/ord_1',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: {
      id: 'ord_1',
      orderNumber: 'GEM-2026-1001',
      userId: 'victim_uid',
      status: 'confirmed',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified Admin Email Spoofing Attack',
    operation: 'list',
    path: '/orders',
    auth: { uid: 'spoof', email: 'careerwingssocialmedia@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Cross-User PII Read on /users/{otherUid}',
    operation: 'get',
    path: '/users/user_victim',
    auth: { uid: 'user_attacker', email: 'att@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Unscoped List Query on /orders',
    operation: 'list',
    path: '/orders',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'ID Poisoning with Oversized or Illegal Characters',
    operation: 'create',
    path: '/orders/invalid!id$%2000',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: { id: 'invalid!id$%2000', userId: 'user_a' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Client-Forged Timestamp on Order Creation',
    operation: 'create',
    path: '/orders/ord_forged_time',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: {
      id: 'ord_forged_time',
      userId: 'user_a',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'State Shortcutting on Order Create (status: delivered)',
    operation: 'create',
    path: '/orders/ord_shortcut',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: {
      id: 'ord_shortcut',
      userId: 'user_a',
      status: 'delivered',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Non-Admin Order Status Escalation Update',
    operation: 'update',
    path: '/orders/ord_existing',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: { status: 'shipped' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Terminal State Mutation on Completed Consultation',
    operation: 'update',
    path: '/consultations/con_completed',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: { status: 'cancelled' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Empty or Oversized Order Items Array',
    operation: 'create',
    path: '/orders/ord_empty_items',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: { id: 'ord_empty_items', userId: 'user_a', items: [] },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Orphaned Subcollection Write Before Parent User Exists',
    operation: 'create',
    path: '/users/new_user/savedDesigns/design_1',
    auth: { uid: 'new_user', email: 'new@example.com', email_verified: true },
    payload: { id: 'design_1', userId: 'new_user' },
    expected: 'PERMISSION_DENIED',
  },
];
