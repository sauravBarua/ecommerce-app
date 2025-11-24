import { ZodError, ZodIssue } from "zod";
import { IGenericErrorResponse } from "../interfaces/common";
import { IGenericErrorMessage } from "../interfaces/error";

export const formatMessage = (message: string): string => {
  // Remove newlines and extra whitespace, then capitalize
  const cleanMessage = message
    .replace(/\n/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleanMessage.charAt(0).toUpperCase() + cleanMessage.slice(1);
};

const handleZodError = (error: ZodError): IGenericErrorResponse => {
  const errors: IGenericErrorMessage[] = error.issues.map(
    (issue: ZodIssue) => ({
      path: issue.path.join(".") || "unknown",
      message: formatMessage(issue.message),
    })
  );

  return {
    statusCode: 400,
    message: "Validation Error",
    errorMessages: errors,
  };
};
export default handleZodError;
