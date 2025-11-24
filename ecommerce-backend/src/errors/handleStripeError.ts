import { IGenericErrorMessage } from "../interfaces/error";

const handleStripeError = (error: any) => {
  let errors: IGenericErrorMessage[] = [];
  let message = "";
  let statusCode = 400;

  switch (error.type) {
    case "StripeCardError":
      message = "Card payment failed";
      errors = [
        {
          path: "card",
          message: error.message || "Your card was declined",
        },
      ];
      break;

    case "StripeRateLimitError":
      message = "Too many requests";
      statusCode = 429;
      errors = [
        {
          path: "rate_limit",
          message: "Too many requests made to the API too quickly",
        },
      ];
      break;

    case "StripeInvalidRequestError":
      message = "Invalid payment request";
      const param = error.param || "request";
      errors = [
        {
          path: param,
          message: error.message || "The request was invalid",
        },
      ];
      break;

    case "StripeAPIError":
      message = "Payment service error";
      statusCode = 502;
      errors = [
        {
          path: "payment_service",
          message: "An error occurred with the payment service",
        },
      ];
      break;

    case "StripeConnectionError":
      message = "Payment service unavailable";
      statusCode = 503;
      errors = [
        {
          path: "connection",
          message: "Unable to connect to payment service",
        },
      ];
      break;

    case "StripeAuthenticationError":
      message = "Payment authentication failed";
      statusCode = 401;
      errors = [
        {
          path: "authentication",
          message: "Payment service authentication failed",
        },
      ];
      break;

    default:
      message = "Payment processing failed";
      statusCode = 500;
      errors = [
        {
          path: "payment",
          message: error.message || "An unexpected payment error occurred",
        },
      ];
  }

  return {
    statusCode,
    message,
    errorMessages: errors,
  };
};

export default handleStripeError;
