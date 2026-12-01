import { connectToDatabase } from "@/lib/mongodb";
import { Order, type IOrder } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";
import { getRevenueDateRanges } from "@/lib/date-ranges";
import { serializeOrder, type SerializedOrder } from "./order.service";
import { serializeProduct, type SerializedProduct } from "./product.service";

export interface AdminStatsSummary {
  timeZone: string;
  orderCounts: {
    total: number;
    pending: number;
    inProgress: number;
    delivered: number;
    cancelledAndRejected: number;
    returnsPending: number;
  };
  revenue: {
    today: number;
    yesterday: number;
    thisWeek: number;
    lastWeek: number;
    thisMonth: number;
    allTime: number;
  };
  catalog: {
    totalActiveProducts: number;
    totalCustomers: number;
    lowStockCount: number;
  };
  lowStockProducts: SerializedProduct[];
  recentOrders: SerializedOrder[];
}

export async function getAdminDashboardStats(): Promise<AdminStatsSummary> {
  await connectToDatabase();

  const ranges = getRevenueDateRanges();

  const [
    orderStatusBuckets,
    revenueFacet,
    totalActiveProducts,
    totalCustomers,
    lowStockDocs,
    recentOrderDocs,
  ] = await Promise.all([
    Order.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    RevenueEntry.aggregate<{
      today: { total: number }[];
      yesterday: { total: number }[];
      thisWeek: { total: number }[];
      lastWeek: { total: number }[];
      thisMonth: { total: number }[];
      allTime: { total: number }[];
    }>([
      {
        $facet: {
          today: [
            {
              $match: {
                createdAt: { $gte: ranges.today.start, $lt: ranges.today.end },
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          yesterday: [
            {
              $match: {
                createdAt: {
                  $gte: ranges.yesterday.start,
                  $lt: ranges.yesterday.end,
                },
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          thisWeek: [
            {
              $match: {
                createdAt: {
                  $gte: ranges.thisWeek.start,
                  $lt: ranges.thisWeek.end,
                },
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          lastWeek: [
            {
              $match: {
                createdAt: {
                  $gte: ranges.lastWeek.start,
                  $lt: ranges.lastWeek.end,
                },
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          thisMonth: [
            {
              $match: {
                createdAt: {
                  $gte: ranges.thisMonth.start,
                  $lt: ranges.thisMonth.end,
                },
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          allTime: [{ $group: { _id: null, total: { $sum: "$amount" } } }],
        },
      },
    ]),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1, name: 1 })
      .limit(10)
      .lean(),
    Order.find({})
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
  ]);

  const countMap = new Map(orderStatusBuckets.map((b) => [b._id, b.count]));
  const getCount = (status: string) => countMap.get(status) ?? 0;

  const totalOrders = orderStatusBuckets.reduce((acc, b) => acc + b.count, 0);
  const pending = getCount("PENDING");
  const inProgress = getCount("CONFIRMED") + getCount("SHIPPED");
  const delivered = getCount("DELIVERED");
  const cancelledAndRejected = getCount("CANCELLED") + getCount("REJECTED");
  const returnsPending = getCount("RETURN_REQUESTED");

  const rev = revenueFacet[0];
  const pickSum = (arr?: { total: number }[]) => arr?.[0]?.total ?? 0;

  return {
    timeZone: ranges.timeZone,
    orderCounts: {
      total: totalOrders,
      pending,
      inProgress,
      delivered,
      cancelledAndRejected,
      returnsPending,
    },
    revenue: {
      today: pickSum(rev?.today),
      yesterday: pickSum(rev?.yesterday),
      thisWeek: pickSum(rev?.thisWeek),
      lastWeek: pickSum(rev?.lastWeek),
      thisMonth: pickSum(rev?.thisMonth),
      allTime: pickSum(rev?.allTime),
    },
    catalog: {
      totalActiveProducts,
      totalCustomers,
      lowStockCount: lowStockDocs.length,
    },
    lowStockProducts: lowStockDocs.map(serializeProduct),
    recentOrders: recentOrderDocs.map((o) =>
      serializeOrder(o as unknown as IOrder)
    ),
  };
}
