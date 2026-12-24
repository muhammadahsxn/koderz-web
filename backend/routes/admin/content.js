// Admin: list, add, edit and delete challenges, game levels and templates
// The lines below bring in the tools and files we need here
const express = require("express");
const { supabaseAdmin } = require("../../config/supabase");
const HttpError = require("../../utils/httpError");
const { unwrap, isMissingTable } = require("../../utils/database");
const { parseId, requireText, optionalText, optionalCode, parseWhole, parseChoice } = require("../../utils/validation");

// A router is a small group of addresses. admin/index.js connects this one
const router = express.Router();

const CODE = { max: 20000 };                                         // longest allowed code text
const order = body => parseWhole(body.sort_order, "Order", 1, 9999); // position in the list

// Checks and cleans a coding challenge
function readChallenge(body) {
    // Checks are the little tests that decide if a student's code passes
    if (!Array.isArray(body.checks) || body.checks.length < 1 || body.checks.length > 12) {
        throw new HttpError(400, "A challenge needs 1 to 12 checks.");
    }
    return {
        language: parseChoice(body.language, "Language", ["html", "css", "js"]),
        difficulty: parseWhole(body.difficulty, "Difficulty", 1, 3),
        title: requireText(body.title, "Title", { min: 3, max: 150 }),
        task: requireText(body.task, "Task", { min: 10, max: 1000 }),
        hint: optionalText(body.hint, "Hint", { max: 1000 }),
        page_html: optionalCode(body.page_html, "Page HTML", CODE),
        starter: optionalCode(body.starter, "Starter code", CODE),
        solution: optionalCode(body.solution, "Solution", CODE),
        // Check every single check has a description and a test
        checks: body.checks.map((check, index) => ({
            text: requireText(check?.text, `Text of check ${index + 1}`, { max: 200 }),
            test: requireText(check?.test, `Test of check ${index + 1}`, { max: 4000 })
        })),
        sort_order: order(body)
    };
}

// Checks and cleans a Beeline game level
function readLevel(body) {
    // Where the bee starts. Columns and rows are counted from 0
    const start_x = parseWhole(body.start_x, "Start column", 0, 15);
    const start_y = parseWhole(body.start_y, "Start row", 0, 11);

    // A level has 1 to 5 gardens (maps)
    if (!Array.isArray(body.maps) || body.maps.length < 1 || body.maps.length > 5) {
        throw new HttpError(400, "A level needs 1 to 5 gardens.");
    }
    body.maps.forEach((map, index) => {
        const name = `Garden ${index + 1}`;
        // A garden is a list of text rows; each tile is . (grass) # (hedge) ~ (water) or 1-9 (flowers)
        if (!Array.isArray(map) || map.length < 1 || map.length > 12 ||
            !map.every(row => typeof row === "string" && /^[.#~1-9]{1,16}$/.test(row))) {
            throw new HttpError(400, `${name}: use up to 12 rows of up to 16 tiles, with only . # ~ and 1-9.`);
        }
        // Every row must be the same width
        if (map.some(row => row.length !== map[0].length)) throw new HttpError(400, `${name}: every row must be equally long.`);
        // At least one flower to collect
        if (!/[1-9]/.test(map.join(""))) throw new HttpError(400, `${name} needs at least one flower.`);
        // The bee must start on a real tile that isn't a hedge (?. avoids a crash if the row is missing)
        const tile = map[start_y]?.[start_x];
        if (tile === undefined || tile === "#") throw new HttpError(400, `${name}: the bee must start inside the garden, not on a hedge.`);
    });

    return {
        title: requireText(body.title, "Title", { min: 3, max: 150 }),
        teaches: optionalText(body.teaches, "Teaches", { max: 150 }),
        goal: requireText(body.goal, "Goal", { min: 10, max: 1000 }),
        starter: optionalCode(body.starter, "Starter code", CODE),
        solution: optionalCode(body.solution, "Solution", CODE),
        start_x, start_y,
        direction: parseWhole(body.direction, "Direction", 0, 3),                 // 0-3 = which way the bee faces
        // Use this many blocks or fewer to get three stars
        par: parseWhole(body.par, "Blocks for three stars", 1, 200),
        maps: body.maps,
        sort_order: order(body)
    };
}

// Checks and cleans a playground template
function readTemplate(body) {
    const template = {
        name: requireText(body.name, "Name", { min: 3, max: 150 }),
        about: optionalText(body.about, "Description", { max: 300 }),
        tone: parseChoice(body.tone, "Color", ["html", "css", "javascript", "other"]),
        html: optionalCode(body.html, "HTML", CODE),
        css: optionalCode(body.css, "CSS", CODE),
        js: optionalCode(body.js, "JavaScript", CODE),
        sort_order: order(body)
    };
    // At least one of the three code boxes must have something in it
    if (![template.html, template.css, template.js].some(code => code.trim())) {
        throw new HttpError(400, "A template needs some code.");
    }
    return template;
}

// The 3 kinds of content: which table, what to call it, how to check it.
// `stars` says how saved stars for it are named (see practice_progress)
const TYPES = {
    challenges: { table: "challenges", name: "Challenge", read: readChallenge, stars: "challenge" },
    "game-levels": { table: "game_levels", name: "Level", read: readLevel, stars: "game" },
    templates: { table: "playground_templates", name: "Template", read: readTemplate }
};

// Runs whenever an address contains :type. Finds the matching kind, or answers 404
router.param("type", (req, res, next, type) => {
    req.content = Object.hasOwn(TYPES, type) ? TYPES[type] : null;
    next(req.content ? undefined : new HttpError(404, "Unknown kind of content."));
});

// GET /api/admin/content/challenges: all rows, solutions included (admin only)
router.get("/:type", async (req, res) => {
    const items = unwrap(await supabaseAdmin.from(req.content.table).select("*").order("sort_order").order("id"));
    res.json({ items });
});

// POST: add one
router.post("/:type", async (req, res) => {
    const { table, name, read } = req.content;
    const item = unwrap(await supabaseAdmin.from(table).insert(read(req.body || {})).select().single());
    res.status(201).json({ message: `${name} added.`, item });
});

// PUT: edit one
router.put("/:type/:id", async (req, res) => {
    const { table, name, read } = req.content;
    const id = parseId(req.params.id);
    const item = unwrap(await supabaseAdmin.from(table).update(read(req.body || {})).eq("id", id).select().maybeSingle());
    if (!item) throw new HttpError(404, `${name} not found.`);
    res.json({ message: `${name} updated.`, item });
});

// DELETE: delete one, and also the stars students saved for it
router.delete("/:type/:id", async (req, res) => {
    const { table, name, stars } = req.content;
    const id = parseId(req.params.id);
    const deleted = unwrap(await supabaseAdmin.from(table).delete().eq("id", id).select("id"));
    if (!deleted.length) throw new HttpError(404, `${name} not found.`);

    if (stars) {
        // item_id looks like "challenge-4" or "game-2"
        const { error } = await supabaseAdmin.from("practice_progress").delete().eq("item_id", `${stars}-${id}`);
        // It's fine if the stars table was never created
        if (error && !isMissingTable(error)) throw error;
    }
    res.json({ message: `${name} deleted.` });
});

// Share this router so other files can use it
module.exports = router;
