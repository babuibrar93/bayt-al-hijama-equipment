import { z } from "zod";
import { slugify } from "@/utils";

/** Server / API payload for product create & update. */
export const productSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(160, "Name is too long"),
  slug: z
    .string()
    .min(2, "Slug is required")
    .max(160)
    .regex(
      /^[a-z0-9-]+$/,
      "Slug can only contain lowercase letters, numbers, and hyphens",
    ),
  description: z
    .string()
    .trim()
    .min(10, "Please add a description (at least 10 characters)")
    .max(4000, "Description is too long"),
  price: z.number().nonnegative("Sell price must be 0 or more"),
  cost_price: z
    .number()
    .nonnegative("Cost price must be 0 or more")
    .nullable()
    .optional(),
  stock: z
    .number()
    .int("Stock must be a whole number")
    .nonnegative("Stock must be 0 or more")
    .default(0),
  images: z.array(z.string().url()).default([]),
  features: z.array(z.string().min(1)).default([]),
  category_id: z.string().uuid().nullable().optional(),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().default(false),
});

export type ProductPayload = z.infer<typeof productSchema>;

const optionalNumberString = (label: string) =>
  z
    .string()
    .trim()
    .refine(
      (value) => value === "" || Number.isFinite(Number(value)),
      `Enter a valid ${label}`,
    )
    .refine(
      (value) => value === "" || Number(value) >= 0,
      `${label} must be 0 or more`,
    );

/**
 * Admin create/edit form values (string inputs from HTML fields).
 * Stock is optional and defaults to 0 when left blank.
 */
export const productFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name is required")
    .max(160, "Name is too long"),
  description: z
    .string()
    .trim()
    .min(10, "Please add a description (at least 10 characters)")
    .max(4000, "Description is too long"),
  price: z
    .string()
    .trim()
    .min(1, "Sell price is required")
    .refine((value) => Number.isFinite(Number(value)), "Enter a valid price")
    .refine((value) => Number(value) >= 0, "Sell price must be 0 or more"),
  cost_price: optionalNumberString("Cost price"),
  stock: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || Number.isFinite(Number(value)),
      "Enter a valid stock quantity",
    )
    .refine(
      (value) => value === "" || Number.isInteger(Number(value)),
      "Stock must be a whole number",
    )
    .refine(
      (value) => value === "" || Number(value) >= 0,
      "Stock must be 0 or more",
    ),
  category_id: z.string(),
  images: z.array(z.string()),
  features: z.array(z.string()),
  is_active: z.boolean(),
  is_featured: z.boolean(),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export function toProductPayload(values: ProductFormValues): ProductPayload {
  const slug = slugify(values.name);
  const parsed = productSchema.parse({
    name: values.name.trim(),
    slug,
    description: values.description.trim(),
    price: Number(values.price),
    cost_price:
      values.cost_price.trim() === "" ? null : Number(values.cost_price),
    stock: values.stock.trim() === "" ? 0 : Number(values.stock),
    images: values.images,
    features: values.features.map((feature) => feature.trim()).filter(Boolean),
    category_id: values.category_id || null,
    is_active: values.is_active,
    is_featured: values.is_featured,
  });
  return parsed;
}
