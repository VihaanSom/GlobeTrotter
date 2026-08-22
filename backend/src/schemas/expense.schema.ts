import { z } from "zod";

const isValidDate = (val: string) => !isNaN(Date.parse(val));

export const expenseCategoryEnum = z.enum([
  "TRANSPORT",
  "STAY",
  "FOOD",
  "ACTIVITY",
  "OTHER",
]);

export const createExpenseSchema = z.object({
  body: z.object({
    category: expenseCategoryEnum,
    description: z
      .string({
        required_error: "Description is required",
        invalid_type_error: "Description must be a string",
      })
      .trim()
      .min(1, "Description cannot be empty")
      .max(500, "Description cannot exceed 500 characters"),
    amount: z
      .number({
        required_error: "Amount is required",
        invalid_type_error: "Amount must be a number",
      })
      .min(0, "Amount must be greater than or equal to 0"),
    currency: z
      .string()
      .trim()
      .length(3, "Currency must be a 3-letter code")
      .default("USD")
      .optional(),
    date: z
      .string({
        required_error: "Date is required",
        invalid_type_error: "Date must be a string",
      })
      .refine(isValidDate, "Invalid date format"),
    stopId: z.string().nullable().optional(),
  }),
});

export const updateExpenseSchema = z.object({
  body: z.object({
    category: expenseCategoryEnum.optional(),
    description: z
      .string({
        invalid_type_error: "Description must be a string",
      })
      .trim()
      .min(1, "Description cannot be empty")
      .max(500, "Description cannot exceed 500 characters")
      .optional(),
    amount: z
      .number({
        invalid_type_error: "Amount must be a number",
      })
      .min(0, "Amount must be greater than or equal to 0")
      .optional(),
    currency: z
      .string()
      .trim()
      .length(3, "Currency must be a 3-letter code")
      .optional(),
    date: z
      .string({
        invalid_type_error: "Date must be a string",
      })
      .refine(isValidDate, "Invalid date format")
      .optional(),
    stopId: z.string().nullable().optional(),
  }),
});

export const listExpensesQuerySchema = z.object({
  query: z.object({
    category: expenseCategoryEnum.optional(),
    stopId: z.string().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(50),
  }),
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>["body"];
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>["body"];
export type ListExpensesQuery = z.infer<
  typeof listExpensesQuerySchema
>["query"];
