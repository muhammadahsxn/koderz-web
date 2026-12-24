// Admin: how many users, courses, lessons and so on there are
// The lines below bring in the tools and files we need here
const express = require("express");
const { supabaseAdmin } = require("../../config/supabase");
const { isMissingTable } = require("../../utils/database");

// A router is a small group of addresses. admin/index.js connects this one
const router = express.Router();

// head:true + count:"exact" = only count the rows, don't download them
async function countRows(table, { optional = false } = {}) {
    const { count, error, status } = await supabaseAdmin.from(table).select("*", { count: "exact", head: true });
    // No problem: give back the number
    if (!error) return count;
    // For tables that may not exist yet, answer null instead of crashing
    if (optional && (isMissingTable(error) || status === 404)) return null;
    throw error;
}

// GET /api/admin/stats: the totals for the admin cards
router.get("/", async (req, res) => {
    // The last three tables may not exist yet, so they are optional
    const optional = { optional: true };
    const [users, courses, lessons, exercises, quiz_attempts, lesson_completions, challenges, game_levels, templates] =
        await Promise.all([
            countRows("profiles"), countRows("courses"), countRows("lessons"),
            countRows("exercises"), countRows("quiz_attempts"), countRows("lesson_progress"),
            countRows("challenges", optional), countRows("game_levels", optional), countRows("playground_templates", optional)
        ]);

    // Send all the totals
    res.json({ stats: { challenges, game_levels, templates, users, courses, lessons, exercises, quiz_attempts, lesson_completions } });
});

// Share this router so other files can use it
module.exports = router;
