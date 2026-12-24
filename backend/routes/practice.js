// Saves the stars from the game and the coding challenges
// The lines below bring in the tools and files we need here
const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const { supabaseAdmin } = require("../config/supabase");
const HttpError = require("../utils/httpError");
const { unwrap } = require("../utils/database");

// A router is a small group of addresses. app.js connects it to the main app
const router = express.Router();

// Most stars an item can give; 0 if the item doesn't exist.
// A game level always gives up to 3. A challenge gives up to its difficulty (1-3)
async function maxStars(kind, id) {
    const { data, error } = kind === "game"
        ? await supabaseAdmin.from("game_levels").select("id").eq("id", id).maybeSingle()
        : await supabaseAdmin.from("challenges").select("id, difficulty").eq("id", id).maybeSingle();
    if (error) throw error;
    if (!data) return 0;
    return kind === "game" ? 3 : data.difficulty;
}

router.use(requireAuth); // every route in this file needs login

// GET /api/practice: everything I solved so far
router.get("/", async (req, res) => {
    const progress = unwrap(await req.db
        .from("practice_progress").select("item_id, stars, completed_at").eq("user_id", req.user.id));
    res.json({ progress });
});

// PUT /api/practice/game-3: save my result. Body: { stars: 1-3 }
router.put("/:itemId", async (req, res) => {
    // The item from the address, and the stars the browser sent
    const { itemId } = req.params;
    const reported = req.body?.stars;

    // The id must look like "game-5" or "challenge-12". match() splits it into kind and number
    const [, kind, id] = itemId.match(/^(game|challenge)-([1-9]\d{0,8})$/) || [];
    if (!kind) throw new HttpError(400, "Unknown practice item.");
    if (!Number.isInteger(reported) || reported < 1 || reported > 3) throw new HttpError(400, "Stars must be 1, 2 or 3.");

    // The most stars this item can give (0 = it does not exist)
    const most = await maxStars(kind, Number(id));
    if (!most) throw new HttpError(404, "This practice item no longer exists.");
    const stars = Math.min(reported, most); // never more than the item allows

    // What did I have before?
    const old = unwrap(await req.db.from("practice_progress").select("stars")
        .eq("user_id", req.user.id).eq("item_id", itemId).maybeSingle());

    // A worse result never replaces a better one
    if (old && old.stars >= stars) return res.json({ message: "Already saved.", stars: old.stars });

    // Save it: upsert adds a new row, or updates my old one
    unwrap(await req.db.from("practice_progress").upsert(
        { user_id: req.user.id, item_id: itemId, stars, completed_at: new Date().toISOString() },
        { onConflict: "user_id,item_id" }
    ));
    res.json({ message: "Progress saved.", stars });
});

// Share this router so other files can use it
module.exports = router;
