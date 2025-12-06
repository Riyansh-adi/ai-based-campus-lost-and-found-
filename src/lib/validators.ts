import { z } from "zod";
import { ITEM_CATEGORIES } from "@/lib/constants";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const registerSchema = z
  .object({
    name: z.string().min(2),
    universityName: z.string().min(2),
    email: z.string().regex(emailRegex, "Invalid email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    studentId: z.string().optional(),
    adminCode: z.string().optional(),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.string().regex(emailRegex, "Invalid email"),
    password: z.string().min(6),
  })
  .strict();

export const itemSchema = z
  .object({
    title: z.string().min(3).max(120),
    description: z.string().min(10).max(2000),
    category: z.string().refine((val) => ITEM_CATEGORIES.includes(val), {
      message: "Invalid category",
    }),
    type: z.enum(["lost", "found"]),
    status: z.enum(["open", "matched", "resolved"]).optional(),
    location: z.string().min(2).max(160),
    date: z.string(),
    images: z.array(z.string()).max(4).optional(),
    verificationQuestion: z
      .string()
      .min(10, "Verification question should be specific")
      .max(200)
      .optional(),
    verificationAnswer: z
      .string()
      .min(2, "Answer must be at least 2 characters")
      .max(120)
      .optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.type === "found") {
      if (!data.verificationQuestion) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Verification question is required for found reports",
          path: ["verificationQuestion"],
        });
      }
      if (!data.verificationAnswer) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Correct answer is required for found reports",
          path: ["verificationAnswer"],
        });
      }
    }
  });

export const filtersSchema = z.object({
  type: z.enum(["lost", "found"]).optional(),
  status: z.enum(["open", "matched", "resolved"]).optional(),
  category: z.string().optional(),
  location: z.string().optional(),
  mine: z.string().optional(),
  search: z.string().optional(),
});

export const updateItemSchema = itemSchema.partial().extend({
  verified: z.boolean().optional(),
  verificationQuestion: z.string().optional(),
  verificationAnswer: z.string().optional(),
});
