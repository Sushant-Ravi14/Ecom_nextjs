import { ZodError } from "zod";
import { AppError, ValidationError } from "@/lib/errors";
import { formatZodErrors } from "@/lib/api-helpers";

export interface ActionResult<T = undefined> {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
}

export function actionFailure<T = undefined>(
  error: unknown
): ActionResult<T> {
  if (error instanceof ZodError) {
    return {
      success: false,
      message: "Please fix the highlighted form errors.",
      fieldErrors: formatZodErrors(error),
    };
  }

  if (error instanceof ValidationError) {
    return {
      success: false,
      message: error.message,
      fieldErrors: error.fieldErrors,
    };
  }

  if (error instanceof AppError) {
    return {
      success: false,
      message: error.message,
    };
  }

  console.error("Server Action error:", error);
  return {
    success: false,
    message: "Something went wrong. Please try again.",
  };
}
