export function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  // Invalid JSON syntax in request body
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON request body." });
  }

  // Request body exceeds express.json size limit
  if (err.type === "entity.too.large" || err.status === 413) {
    return res.status(413).json({ message: "Request body is too large." });
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({ message: messages[0] || "Validation failed." });
  }

  // Invalid MongoDB ObjectId format
  if (err.name === "CastError") {
    return res.status(400).json({ message: `Invalid ${err.path} format.` });
  }

  // Duplicate key error (e.g. unique email)
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "value";
    return res.status(409).json({ message: `That ${field} is already in use.` });
  }

  // Log unexpected errors server-side without exposing internal details to clients
  console.error("Unhandled server error:", err.message);

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message:
      statusCode === 500
        ? "An unexpected server error occurred."
        : err.message,
  });
}
