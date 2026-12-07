"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Wallet } from "lucide-react";
import {
  shippingAddressSchema,
  type ShippingAddressInput,
} from "@/lib/validations/checkout.schema";
import { placeOrderAction } from "@/lib/actions/order.actions";
import type { HydratedCartItem } from "@/lib/services/cart.service";
import { calculateShippingFee } from "@/lib/shipping";
import { formatPrice } from "@/lib/format";

export function CheckoutClient({
  items,
  defaultFullName,
}: {
  items: HydratedCartItem[];
  defaultFullName: string;
}) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ShippingAddressInput>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      fullName: defaultFullName,
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  async function onSubmit(values: ShippingAddressInput) {
    setServerError(null);
    const res = await placeOrderAction(values);
    if (res && !res.success) {
      setServerError(res.message);
      if (res.fieldErrors) {
        for (const [k, msgs] of Object.entries(res.fieldErrors)) {
          if (
            k === "fullName" ||
            k === "phone" ||
            k === "addressLine" ||
            k === "city" ||
            k === "state" ||
            k === "pincode"
          ) {
            setError(k, { message: msgs[0] });
          }
        }
      }
    }
  }

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center">
        <h2 className="text-lg font-bold text-slate-900">
          Your cart is empty
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Add items to your cart before proceeding to checkout.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Shop Products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8"
      >
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Shipping Address
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            All orders are verified against live inventory and paid via Cash on
            Delivery.
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {serverError}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="checkout-fullName"
              className="block text-sm font-medium text-slate-700"
            >
              Full Name
            </label>
            <input
              id="checkout-fullName"
              type="text"
              {...register("fullName")}
              aria-describedby={
                errors.fullName ? "checkout-fullName-error" : undefined
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.fullName && (
              <p
                id="checkout-fullName-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-phone"
              className="block text-sm font-medium text-slate-700"
            >
              10-Digit Mobile Number
            </label>
            <input
              id="checkout-phone"
              type="tel"
              placeholder="9876543210"
              {...register("phone")}
              aria-describedby={
                errors.phone ? "checkout-phone-error" : undefined
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.phone && (
              <p
                id="checkout-phone-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="checkout-addressLine"
            className="block text-sm font-medium text-slate-700"
          >
            Street Address / Apartment / Landmark
          </label>
          <input
            id="checkout-addressLine"
            type="text"
            {...register("addressLine")}
            aria-describedby={
              errors.addressLine ? "checkout-addressLine-error" : undefined
            }
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.addressLine && (
            <p
              id="checkout-addressLine-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.addressLine.message}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="checkout-city"
              className="block text-sm font-medium text-slate-700"
            >
              City
            </label>
            <input
              id="checkout-city"
              type="text"
              {...register("city")}
              aria-describedby={errors.city ? "checkout-city-error" : undefined}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.city && (
              <p
                id="checkout-city-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.city.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-state"
              className="block text-sm font-medium text-slate-700"
            >
              State
            </label>
            <input
              id="checkout-state"
              type="text"
              {...register("state")}
              aria-describedby={
                errors.state ? "checkout-state-error" : undefined
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.state && (
              <p
                id="checkout-state-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.state.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-pincode"
              className="block text-sm font-medium text-slate-700"
            >
              6-Digit Pincode
            </label>
            <input
              id="checkout-pincode"
              type="text"
              placeholder="560001"
              {...register("pincode")}
              aria-describedby={
                errors.pincode ? "checkout-pincode-error" : undefined
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.pincode && (
              <p
                id="checkout-pincode-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.pincode.message}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-3">
            <Wallet className="h-5 w-5 text-slate-700" />
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Payment Method: Cash on Delivery (COD)
              </p>
              <p className="text-xs text-slate-500">
                Pay in cash or UPI upon delivery at your doorstep.
              </p>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
        >
          {isSubmitting
            ? "Placing Order..."
            : `Place COD Order (${formatPrice(total)})`}
        </button>
      </form>

      <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
        <ul className="mt-4 divide-y divide-slate-100">
          {items.map((item) => (
            <li
              key={`${item.productId}-${item.variant}`}
              className="flex items-center gap-3 py-3"
            >
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">
                  {item.name}
                </p>
                <p className="text-xs text-slate-500">
                  {item.variant} &times; {item.quantity}
                </p>
              </div>
              <p className="text-sm font-semibold text-slate-900">
                {formatPrice(item.price * item.quantity)}
              </p>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
          <div className="flex justify-between text-slate-600">
            <dt>Subtotal</dt>
            <dd>{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between text-slate-600">
            <dt>Shipping</dt>
            <dd>{shippingFee === 0 ? "Free" : formatPrice(shippingFee)}</dd>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
            <dt>Total (COD)</dt>
            <dd>{formatPrice(total)}</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
