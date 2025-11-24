import { Prisma } from "@prisma/client";
import { IGenericErrorResponse } from "../interfaces/common";
import { IGenericErrorMessage } from "../interfaces/error";

const handleValidationError = (
  error: Prisma.PrismaClientValidationError
): IGenericErrorResponse => {
  // Extract the core message from Prisma's verbose output
  const rawMessage = error.message;
  const messageMatch = rawMessage.match(/Argument `([^`]+)` is missing/) || [
    "",
    "Unknown validation error",
  ];
  const missingArg = messageMatch[1] || "unknown field";

  const errors: IGenericErrorMessage[] = [
    {
      path: missingArg,
      message: `Required field '${missingArg}' is missing or invalid.`,
    },
  ];

  return {
    statusCode: 400,
    message: "Validation Error",
    errorMessages: errors,
  };
};

export default handleValidationError;
