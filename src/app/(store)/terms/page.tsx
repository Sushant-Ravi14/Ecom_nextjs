export const dynamic = "force-static";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">
        Terms, Cash on Delivery &amp; Returns
      </h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600">
        <p>
          <strong>Payment Method:</strong> All orders currently operate via Cash
          on Delivery (COD). Order totals are calculated server-side from
          current catalog prices at checkout.
        </p>
        <p>
          <strong>Order Cancellation:</strong> Customers may cancel orders while
          they remain in Pending or Confirmed status by providing a short reason.
          Once shipped, orders cannot be cancelled.
        </p>
        <p>
          <strong>7-Day Return Policy:</strong> Delivered orders are eligible
          for a return request within 7 days of delivery. Returned items approved
          by our operations team restore inventory and record a refund ledger
          entry.
        </p>
      </div>
    </div>
  );
}
