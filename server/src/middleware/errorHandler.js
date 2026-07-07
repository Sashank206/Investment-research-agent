/**
 * Global Error Handler Middleware
 * Returns a flat, serializable JSON — never a nested object
 * that would cause React to crash with "Objects are not valid as a React child"
 */
export const errorHandler = (err, req, res, _next) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  console.error(`[ERROR] ${req.method} ${req.originalUrl} → ${status}: ${message}`);
  if (process.env.NODE_ENV !== "production" && err.stack) {
    console.error(err.stack);
  }

  // Map common Gemini / Google API error codes to user-friendly messages
  let userMessage = message;
  if (status === 403 || message.includes("403")) {
    userMessage = "Gemini API key is invalid or lacks permission. Check GEMINI_API_KEY in .env";
  } else if (status === 429 || message.includes("429")) {
    userMessage = "Gemini API rate limit exceeded. Please wait a moment and try again.";
  } else if (message.includes("CORS")) {
    userMessage = "Cross-origin request blocked. Check FRONTEND_URL in server .env";
  }

  res.status(status).json({
    success: false,
    error: userMessage,
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
};
