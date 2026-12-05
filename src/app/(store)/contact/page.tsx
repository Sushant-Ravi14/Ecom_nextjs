export const dynamic = "force-static";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">Contact Us</h1>
      <p className="mt-4 text-base text-slate-600">
        Have a question about an order, product sizing, or returns? Reach our
        support desk Monday through Saturday, 9:00 AM – 6:00 PM IST.
      </p>
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-700">
        <p>
          <strong>Support Email:</strong> support@shopzy.example
        </p>
        <p className="mt-2">
          <strong>Phone:</strong> +91 80000 12345
        </p>
        <p className="mt-2">
          <strong>Fulfillment Hub:</strong> Bengaluru, Karnataka 560001
        </p>
      </div>
    </div>
  );
}
