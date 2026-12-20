import { DrizzleError } from "drizzle-orm";
import { ZodError } from "zod";

/**
 * Type for a server error.
 */
export type ServerErrorType = {
  success: boolean;
  error: string;
  data: null;
};

/**
 * Type for a server success response.
 */
export type ServerSuccessType<T> = {
  success: boolean;
  error: null;
  data: T;
};

/**
 * Handles any errors that may occur on the server by returning an object with a
 * success property set to false, an error property with a string describing the
 * error, and a data property set to null.
 *
 * If the error is a Zod validation error, the error message will be "Validation
 * error", and the formatted validation error will be logged to the console.
 *
 * If the error is a Drizzle error, the error message will be "Database error",
 * and the error message will be logged to the console.
 *
 * If the error is any other type of error, the error message will be the error's
 * message property, and the error's stack will be logged to the console.
 *
 * If the error is of an unknown type, the error will be logged to the console.
 *
 * @param error The error to handle.
 * @returns An object with a success property set to false, an error property with
 * a string describing the error, and a data property set to null.
 */
export function handleServerActionError(error: unknown): ServerErrorType {
  let errorMessage = "An unknown error occurred";

  if (error instanceof ZodError) {
    errorMessage = "Validation error";
    console.error("Zod Validation Error:", error.format());
  } else if (error instanceof DrizzleError) {
    errorMessage = "Database error";
    console.error("Drizzle Error:", error.message);
  } else if (error instanceof Error) {
    errorMessage = error.message;
    console.error("General Error:", error.stack);
  } else {
    console.error("Unknown Error:", error);
  }

  return { success: false, error: errorMessage, data: null };
}
