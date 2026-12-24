// The start of every /api/admin address
// The lines below bring in the tools and files we need here
const express = require("express");
const requireAuth = require("../../middleware/requireAuth");
const requireAdmin = require("../../middleware/requireAdmin");

// A router is a small group of addresses. app.js connects it to the main app
const router = express.Router();

// Both checks (logged in? admin?) run before EVERY admin route below.
// Add a new file below this line and it's protected too
router.use(requireAuth, requireAdmin);

// Each admin address group is handled by its own file
router.use("/stats", require("./stats"));
router.use("/users", require("./users"));
router.use("/lessons", require("./lessons"));
router.use("/exercises", require("./exercises"));
router.use("/content", require("./content"));

// Share this router so other files can use it
module.exports = router;
