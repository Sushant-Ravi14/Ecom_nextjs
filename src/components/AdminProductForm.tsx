"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { productSchema } from "@/lib/validations/product.schema";
import type { ActionResult } from "@/lib/actions/action-result";
import type { SerializedProduct } from "@/lib/services/product.service";

const productFormUiSchema = z.object({
  name: productSchema.shape.name,
  description: productSchema.shape.description,
  price: z.coerce.number().min(1, "Price must be at least ₹1"),
  stock: z.coerce.number().int("Stock must be a whole number").min(0, "Stock cannot be negative"),
  category: productSchema.shape.category,
  subCategory: productSchema.shape.subCategory,
  brand: productSchema.shape.brand,
  imagesText: z.string().trim().min(1, "Enter at least one image URL"),
  variantsText: z.string().trim().min(1, "Enter at least one variant"),
  isActive: z.boolean(),
});

type ProductFormUiValues = z.infer<typeof productFormUiSchema>;

interface AdminProductFormProps {
  mode: "create" | "edit";
  initialProduct?: SerializedProduct;
  onSubmitAction: (
    data: z.infer<typeof productSchema>
  ) => Promise<ActionResult<{ id: string }>>;
}

export function AdminProductForm({
  mode,
  initialProduct,
  onSubmitAction,
}: AdminProductFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormUiValues>({
    resolver: zodResolver(productFormUiSchema),
    defaultValues: {
      name: initialProduct?.name ?? "",
      description: initialProduct?.description ?? "",
      price: initialProduct?.price ?? 999,
      stock: initialProduct?.stock ?? 10,
      category: initialProduct?.category ?? "Electronics",
      subCategory: initialProduct?.subCategory ?? "Audio",
      brand: initialProduct?.brand ?? "",
      imagesText:
        initialProduct?.images.join(", ") ?? "/images/products/headphones.jpg",
      variantsText: initialProduct?.variants.join(", ") ?? "Standard",
      isActive: initialProduct?.isActive ?? true,
    },
  });

  async function onSubmit(values: ProductFormUiValues) {
    setServerError(null);

    const images = values.imagesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const variants = values.variantsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: values.name,
      description: values.description,
      price: Number(values.price),
      stock: Number(values.stock),
      category: values.category,
      subCategory: values.subCategory,
      brand: values.brand,
      images,
      variants,
      isActive: values.isActive,
    };

    const validated = productSchema.safeParse(payload);
    if (!validated.success) {
      setServerError("Please check the form fields.");
      return;
    }

    const res = await onSubmitAction(validated.data);
    if (res && !res.success) {
      setServerError(res.message);
      if (res.fieldErrors) {
        for (const [key, msgs] of Object.entries(res.fieldErrors)) {
          if (
            key === "name" ||
            key === "description" ||
            key === "price" ||
            key === "stock" ||
            key === "category" ||
            key === "subCategory" ||
            key === "brand"
          ) {
            setError(key, { message: msgs[0] });
          } else if (key === "images") {
            setError("imagesText", { message: msgs[0] });
          } else if (key === "variants") {
            setError("variantsText", { message: msgs[0] });
          }
        }
      }
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xs sm:p-8"
    >
      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {serverError}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="prod-name"
            className="block text-sm font-medium text-slate-700"
          >
            Product Name
          </label>
          <input
            id="prod-name"
            type="text"
            {...register("name")}
            aria-describedby={errors.name ? "prod-name-error" : undefined}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.name && (
            <p id="prod-name-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.name.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="prod-description"
            className="block text-sm font-medium text-slate-700"
          >
            Description
          </label>
          <textarea
            id="prod-description"
            rows={4}
            {...register("description")}
            aria-describedby={
              errors.description ? "prod-description-error" : undefined
            }
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.description && (
            <p
              id="prod-description-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.description.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-price"
            className="block text-sm font-medium text-slate-700"
          >
            Price (INR)
          </label>
          <input
            id="prod-price"
            type="number"
            min={1}
            {...register("price")}
            aria-describedby={errors.price ? "prod-price-error" : undefined}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.price && (
            <p id="prod-price-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-stock"
            className="block text-sm font-medium text-slate-700"
          >
            Stock Quantity
          </label>
          <input
            id="prod-stock"
            type="number"
            min={0}
            {...register("stock")}
            aria-describedby={errors.stock ? "prod-stock-error" : undefined}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.stock && (
            <p id="prod-stock-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.stock.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-category"
            className="block text-sm font-medium text-slate-700"
          >
            Category
          </label>
          <input
            id="prod-category"
            type="text"
            {...register("category")}
            aria-describedby={
              errors.category ? "prod-category-error" : undefined
            }
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.category && (
            <p
              id="prod-category-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-subcategory"
            className="block text-sm font-medium text-slate-700"
          >
            Subcategory
          </label>
          <input
            id="prod-subcategory"
            type="text"
            {...register("subCategory")}
            aria-describedby={
              errors.subCategory ? "prod-subcategory-error" : undefined
            }
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.subCategory && (
            <p
              id="prod-subcategory-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.subCategory.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-brand"
            className="block text-sm font-medium text-slate-700"
          >
            Brand
          </label>
          <input
            id="prod-brand"
            type="text"
            {...register("brand")}
            aria-describedby={errors.brand ? "prod-brand-error" : undefined}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.brand && (
            <p id="prod-brand-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.brand.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-variants"
            className="block text-sm font-medium text-slate-700"
          >
            Variants (comma-separated)
          </label>
          <input
            id="prod-variants"
            type="text"
            placeholder="Black, Silver"
            {...register("variantsText")}
            aria-describedby={
              errors.variantsText ? "prod-variants-error" : undefined
            }
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.variantsText && (
            <p
              id="prod-variants-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.variantsText.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="prod-images"
            className="block text-sm font-medium text-slate-700"
          >
            Image URLs (comma-separated)
          </label>
          <input
            id="prod-images"
            type="text"
            {...register("imagesText")}
            aria-describedby={
              errors.imagesText ? "prod-images-error" : undefined
            }
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.imagesText && (
            <p
              id="prod-images-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.imagesText.message}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 sm:col-span-2">
          <input
            id="prod-active"
            type="checkbox"
            {...register("isActive")}
            className="h-4 w-4 rounded border-slate-300 text-slate-900"
          />
          <label htmlFor="prod-active" className="text-sm text-slate-700">
            Active (visible on storefront)
          </label>
        </div>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {isSubmitting
            ? mode === "create"
              ? "Creating..."
              : "Saving..."
            : mode === "create"
              ? "Create Product"
              : "Save Changes"}
        </button>
        <Link
          href="/admin/products"
          className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
