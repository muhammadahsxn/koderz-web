// Challenges, game levels and playground templates. These work without login
// The lines below bring in the tools and files we need here
const express = require("express");
const { supabaseAdmin } = require("../config/supabase");
const HttpError = require("../utils/httpError");
const { unwrap } = require("../utils/database");
const { parseId } = require("../utils/validation");

// A router is a small group of addresses. app.js connects it to the main app
const router = express.Router();

// Reads a table in its saved order. We always name the columns, so solutions are NEVER sent
async function list(table, columns) {
    return unwrap(await supabaseAdmin.from(table).select(columns).order("sort_order").order("id"));
}

// GET /api/content/challenges: the list only
router.get("/challenges", async (req, res) => {
    res.json({ challenges: await list("challenges", "id, language, difficulty, title") });
});

// GET /api/content/challenges/4: one challenge with its checks (but not the solution)
router.get("/challenges/:id", async (req, res) => {
    const id = parseId(req.params.id, "challenge id");
    // Get this challenge and the list of all ids at the same time
    const [result, all] = await Promise.all([
        supabaseAdmin.from("challenges")
            .select("id, language, difficulty, title, task, hint, page_html, starter, checks")
            .eq("id", id).maybeSingle(),
        list("challenges", "id")
    ]);
    const challenge = unwrap(result);
    // 404 means "not found"
    if (!challenge) throw new HttpError(404, "Challenge not found.");

    // The challenge after this one, for a "Next" button
    const next = all[all.findIndex(item => item.id === id) + 1];
    res.json({ challenge, next_id: next ? next.id : null });
});

// GET /api/content/game-levels: every level of the game
router.get("/game-levels", async (req, res) => {
    res.json({ levels: await list("game_levels", "id, title, teaches, goal, starter, start_x, start_y, direction, par, maps") });
});

// GET /api/content/templates: starter code for the playground
router.get("/templates", async (req, res) => {
    res.json({ templates: await list("playground_templates", "id, name, about, tone, html, css, js") });
});

// Share this router so other files can use it
module.exports = router;
