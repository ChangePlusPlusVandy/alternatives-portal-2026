/**
 * ALT-35: order stage rules.
 * An order moves through six stages, always in this order (docs/SPEC.md 4.3).
 * Pure functions only: no UI, no database. Who may make each move comes later.
 */

export const ORDER_STATUSES = [
  "submitted",
  "supervisor_signed",
  "ordered",
  "delivered",
  "payment_form_signed",
  "packet_built",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** The stage after `status`, or null once the packet is built. */
export function nextStatus(status: OrderStatus): OrderStatus | null {
  return ORDER_STATUSES[ORDER_STATUSES.indexOf(status) + 1] ?? null;
}

/**
 * Whether an order can move from `from` to `to`.
 * Only one stage forward. Skipping, staying put, and moving back are refused
 * until the client says whether an order can be canceled or sent back (ALT-23).
 */
export function canMove(from: OrderStatus, to: OrderStatus): boolean {
  return nextStatus(from) === to;
}

/** The stage's place in the flow, 1 (submitted) to 6 (packet built). */
export function stageNumber(status: OrderStatus): number {
  return ORDER_STATUSES.indexOf(status) + 1;
}
