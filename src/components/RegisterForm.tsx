"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  registerSchema,
  type RegisterInput,
} from "@/lib/validations/auth.schema";
import { registerUserAction } from "@/lib/actions/auth.actions";
import { useCartStore, type CartItem } from "@/lib/stores/cart.store";

function sanitizeCallbackUrl(raw?: string): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/";
  }
  return raw;
}

export function RegisterForm({ callbackUrl }: { callbackUrl?: string }) {
  const router = useRouter();
  const safeCallback = sanitizeCallbackUrl(callbackUrl);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: RegisterInput) {
    setServerError(null);
    const res = await registerUserAction(values);

    if (!res.success) {
      setServerError(res.message);
      if (res.fieldErrors) {
        for (const [field, messages] of Object.entries(res.fieldErrors)) {
          if (
            field === "name" ||
            field === "email" ||
            field === "password" ||
            field === "confirmPassword"
          ) {
            setError(field, { message: messages[0] });
          }
        }
      }
      return;
    }

    const signInResult = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    if (signInResult?.ok) {
      try {
        const sessionRes = await fetch("/api/auth/session", {
          cache: "no-store",
        });
        const sessionData = (await sessionRes.json()) as {
          user?: { id?: string };
        };
        const userId = sessionData?.user?.id;
        if (userId) {
          const localItems = useCartStore.getState().items;
          const syncRes = await fetch("/api/cart", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              mode: "merge",
              items: localItems.map((i) => ({
                productId: i.productId,
                variant: i.variant,
                quantity: i.quantity,
              })),
            }),
          });
          if (syncRes.ok) {
            const data = (await syncRes.json()) as { items?: CartItem[] };
            useCartStore.getState().setItems(data.items ?? []);
            useCartStore.getState().setSyncedForUserId(userId);
          }
        }
      } catch {
        // AuthCartSync will retry automatically
      }
      router.push(safeCallback);
      router.refresh();
    } else {
      router.push("/login");
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
      <h1 className="text-2xl font-bold text-slate-900">Create Account</h1>
      <p className="mt-1 text-sm text-slate-500">
        Sign up to track orders, save wishlists, and sync your cart.
      </p>

      {serverError && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="register-name"
            className="block text-sm font-medium text-slate-700"
          >
            Full Name
          </label>
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            {...register("name")}
            aria-describedby={errors.name ? "register-name-error" : undefined}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          {errors.name && (
            <p
              id="register-name-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="block text-sm font-medium text-slate-700"
          >
            Email Address
          </label>
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            {...register("email")}
            aria-describedby={errors.email ? "register-email-error" : undefined}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          {errors.email && (
            <p
              id="register-email-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="block text-sm font-medium text-slate-700"
          >
            Password
          </label>
          <input
            id="register-password"
            type="password"
            autoComplete="new-password"
            {...register("password")}
            aria-describedby={
              errors.password ? "register-password-error" : undefined
            }
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          {errors.password && (
            <p
              id="register-password-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-confirm"
            className="block text-sm font-medium text-slate-700"
          >
            Confirm Password
          </label>
          <input
            id="register-confirm"
            type="password"
            autoComplete="new-password"
            {...register("confirmPassword")}
            aria-describedby={
              errors.confirmPassword ? "register-confirm-error" : undefined
            }
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          {errors.confirmPassword && (
            <p
              id="register-confirm-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
        >
          {isSubmitting ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link
          href={
            callbackUrl
              ? `/login?callbackUrl=${encodeURIComponent(safeCallback)}`
              : "/login"
          }
          className="font-semibold text-indigo-600 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
