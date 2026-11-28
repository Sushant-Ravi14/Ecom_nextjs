import type { UserRole } from "@/models/User";

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
  "CANCELLED",
  "REJECTED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface StatusTransitionRule {
  to: OrderStatus;
  allowedRoles: readonly UserRole[];
  requiresReason: boolean;
  label: string;
  buttonStyle: "primary" | "danger" | "warning" | "neutral";
  maxDaysSinceDelivery?: number;
}

export const RETURN_WINDOW_DAYS = 7;

export const TERMINAL_ORDER_STATUSES: readonly OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export const STOCK_RESTORE_STATUSES: readonly OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
];

/**
 * Single source of truth for order status transitions, role permissions,
 * reason requirements, and 7-day return window rules.
 * Imported by both server mutations and client UI buttons.
 */
export const ORDER_TRANSITIONS: Record<OrderStatus, readonly StatusTransitionRule[]> = {
  PENDING: [
    {
      to: "CONFIRMED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Confirm Order",
      buttonStyle: "primary",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
      buttonStyle: "danger",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
      buttonStyle: "danger",
    },
  ],
  CONFIRMED: [
    {
      to: "SHIPPED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Mark as Shipped",
      buttonStyle: "primary",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
      buttonStyle: "danger",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
      buttonStyle: "danger",
    },
  ],
  SHIPPED: [
    {
      to: "DELIVERED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Mark as Delivered",
      buttonStyle: "primary",
    },
  ],
  DELIVERED: [
    {
      to: "RETURN_REQUESTED",
      allowedRoles: ["USER"],
      requiresReason: true,
      label: "Request Return",
      buttonStyle: "warning",
      maxDaysSinceDelivery: RETURN_WINDOW_DAYS,
    },
  ],
  RETURN_REQUESTED: [
    {
      to: "RETURNED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Approve Return",
      buttonStyle: "primary",
    },
    {
      to: "RETURN_REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Return",
      buttonStyle: "danger",
    },
  ],
  RETURNED: [],
  RETURN_REJECTED: [],
  CANCELLED: [],
  REJECTED: [],
};

export function isTerminalStatus(status: OrderStatus): boolean {
  return TERMINAL_ORDER_STATUSES.includes(status);
}

export function isWithinReturnWindow(
  deliveredAt?: Date | string | null,
  now: Date = new Date()
): boolean {
  if (!deliveredAt) return false;
  const deliveredDate =
    typeof deliveredAt === "string" ? new Date(deliveredAt) : deliveredAt;
  if (Number.isNaN(deliveredDate.getTime())) return false;
  const diffMs = now.getTime() - deliveredDate.getTime();
  const maxMs = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return diffMs >= 0 && diffMs <= maxMs;
}

export function getTransitionRule(
  from: OrderStatus,
  to: OrderStatus
): StatusTransitionRule | undefined {
  return ORDER_TRANSITIONS[from]?.find((rule) => rule.to === to);
}

export function getAvailableTransitions(
  currentStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null,
  now: Date = new Date()
): StatusTransitionRule[] {
  const rules = ORDER_TRANSITIONS[currentStatus] ?? [];
  return rules.filter((rule) => {
    if (!rule.allowedRoles.includes(role)) return false;
    if (
      typeof rule.maxDaysSinceDelivery === "number" &&
      !isWithinReturnWindow(deliveredAt, now)
    ) {
      return false;
    }
    return true;
  });
}

export function validateTransition(params: {
  from: OrderStatus;
  to: OrderStatus;
  role: UserRole;
  reason?: string;
  deliveredAt?: Date | string | null;
  now?: Date;
}): { ok: true; rule: StatusTransitionRule } | { ok: false; error: string; code: "FORBIDDEN" | "CONFLICT" | "BAD_REQUEST" } {
  const { from, to, role, reason, deliveredAt, now = new Date() } = params;

  if (isTerminalStatus(from)) {
    return {
      ok: false,
      error: `Order is already in terminal status ${from} and cannot be updated.`,
      code: "CONFLICT",
    };
  }

  const rule = getTransitionRule(from, to);
  if (!rule) {
    return {
      ok: false,
      error: `Transition from ${from} to ${to} is not allowed.`,
      code: "CONFLICT",
    };
  }

  if (!rule.allowedRoles.includes(role)) {
    return {
      ok: false,
      error: `Role ${role} is not permitted to transition order from ${from} to ${to}.`,
      code: "FORBIDDEN",
    };
  }

  if (
    typeof rule.maxDaysSinceDelivery === "number" &&
    !isWithinReturnWindow(deliveredAt, now)
  ) {
    return {
      ok: false,
      error: `Return window (${RETURN_WINDOW_DAYS} days from delivery) has expired.`,
      code: "CONFLICT",
    };
  }

  if (rule.requiresReason && (!reason || reason.trim().length < 3)) {
    return {
      ok: false,
      error: "A short reason (at least 3 characters) is required for this status change.",
      code: "BAD_REQUEST",
    };
  }

  return { ok: true, rule };
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  PENDING: {
    label: "Pending",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
  },
  CONFIRMED: {
    label: "Confirmed",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
  },
  SHIPPED: {
    label: "Shipped",
    badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
  },
  DELIVERED: {
    label: "Delivered",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  RETURN_REQUESTED: {
    label: "Return Requested",
    badgeClass: "bg-orange-100 text-orange-800 border-orange-200",
  },
  RETURNED: {
    label: "Returned",
    badgeClass: "bg-slate-200 text-slate-800 border-slate-300",
  },
  RETURN_REJECTED: {
    label: "Return Rejected",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-200",
  },
  CANCELLED: {
    label: "Cancelled",
    badgeClass: "bg-zinc-200 text-zinc-700 border-zinc-300",
  },
  REJECTED: {
    label: "Rejected",
    badgeClass: "bg-red-100 text-red-800 border-red-200",
  },
};
