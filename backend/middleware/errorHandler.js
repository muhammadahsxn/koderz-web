// Our own error type, and a check for "this table does not exist"
const HttpError = require("../utils/httpError");
const { isMissingTable } = require("../utils/database");

// Answers 404 for addresses that don't exist
function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Express treats a function with FOUR inputs as the error handler. Every error ends up here
function errorHandler(err, req, res, next) {
  // The browser sent broken JSON
  if (err.type === "entity.parse.failed") return res.status(400).json({ message: "Request body must be valid JSON." });
  // The browser sent something too big
  if (err.type === "entity.too.large") return res.status(413).json({ message: "That is too large to save." });
  // Our own errors: safe to show their message
  if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });

  // Anything else is unexpected: log it for us, show a vague message to the user
  console.error("Unexpected error:", err);

  // 42501 is the database code for "permission missing"
  if (err.code === "42501") {
    return res.status(503).json({ message: "The database is not set up yet (missing permissions)." });
  }
  // A table is missing
  if (isMissingTable(err)) {
    return res.status(503).json({ message: "A database table is missing. Run the SQL setup files." });
  }
  // Any other problem: a general message, so we never show private details
  res.status(500).json({ message: "Something went wrong on the server. Please try again." });
}

// Share both functions with app.js
module.exports = { notFound, errorHandler };
