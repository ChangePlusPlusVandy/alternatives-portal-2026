import { describe, expect, it } from "vitest";

import {
  ORDER_STATUSES,
  canMove,
  nextStatus,
  stageNumber,
  type OrderStatus,
} from "./status";

const pairs: [OrderStatus, OrderStatus][] = ORDER_STATUSES.flatMap((from) =>
  ORDER_STATUSES.map((to): [OrderStatus, OrderStatus] => [from, to]),
);

describe("order stage rules", () => {
  it("lists the six stages in order", () => {
    expect(ORDER_STATUSES).toEqual([
      "submitted",
      "supervisor_signed",
      "ordered",
      "delivered",
      "payment_form_signed",
      "packet_built",
    ]);
  });

  it("allows every forward step", () => {
    for (let i = 0; i < ORDER_STATUSES.length - 1; i++) {
      expect(canMove(ORDER_STATUSES[i], ORDER_STATUSES[i + 1])).toBe(true);
    }
  });

  it("refuses every skip", () => {
    for (const [from, to] of pairs) {
      if (stageNumber(to) - stageNumber(from) > 1) {
        expect(canMove(from, to), `${from} -> ${to}`).toBe(false);
      }
    }
  });

  it("refuses every backward move", () => {
    for (const [from, to] of pairs) {
      if (stageNumber(to) < stageNumber(from)) {
        expect(canMove(from, to), `${from} -> ${to}`).toBe(false);
      }
    }
  });

  it("refuses staying in the same stage", () => {
    for (const status of ORDER_STATUSES) {
      expect(canMove(status, status), status).toBe(false);
    }
  });

  it("gives the next stage, and null after packet built", () => {
    expect(nextStatus("submitted")).toBe("supervisor_signed");
    expect(nextStatus("payment_form_signed")).toBe("packet_built");
    expect(nextStatus("packet_built")).toBeNull();
  });

  it("numbers the stages 1 to 6", () => {
    expect(ORDER_STATUSES.map(stageNumber)).toEqual([1, 2, 3, 4, 5, 6]);
  });
});
