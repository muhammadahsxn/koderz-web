// Lessons and quiz questions need the same four routes: list, add, edit and delete.
// CRUD = Create, Read, Update, Delete. We write them once here and use them twice
const express = require("express");
const HttpError = require("../../utils/httpError");
const { unwrap } = require("../../utils/database");
const { parseId } = require("../../utils/validation");

// Postgres error 23503 = the course_id given doesn't exist
function unwrapSaved(result) {
    if (result.error?.code === "23503") throw new HttpError(400, "That course does not exist.");
    return unwrap(result);
}

// A function that BUILDS a router from the options we give it:
//   table = database table,  columns = what the list shows,  order = columns to sort by
//   one / many = names in the JSON answer,  label / added = words for the messages
//   read = checks the data that was sent,  client = which database connection to use
function createCrudRouter({ table, columns, order, one, many, label, added, read, client }) {
    const router = express.Router(); // the new router
    // Used in messages, like "Invalid lesson id."
    const idLabel = `${label.toLowerCase()} id`;

    // GET /: list all rows (optional ?course_id=3)
    router.get("/", async (req, res) => {
        let query = client(req).from(table).select(columns);
        for (const column of order) query = query.order(column);          // sort by each column
        if (req.query.course_id) query = query.eq("course_id", parseId(req.query.course_id, "course"));
        res.json({ [many]: unwrap(await query) });                        // [many] = "lessons" or "exercises"
    });

    // POST /: add one. read() checks and cleans what the browser sent
    router.post("/", async (req, res) => {
        const row = unwrapSaved(await client(req).from(table).insert(read(req.body)).select().single());
        res.status(201).json({ message: added, [one]: row });
    });

    // PUT /5: edit one
    router.put("/:id", async (req, res) => {
        const id = parseId(req.params.id, idLabel);
        const row = unwrapSaved(await client(req).from(table).update(read(req.body)).eq("id", id).select().maybeSingle());
        if (!row) throw new HttpError(404, `${label} not found.`);
        res.json({ message: `${label} updated.`, [one]: row });
    });

    // DELETE /5: delete one
    router.delete("/:id", async (req, res) => {
        const id = parseId(req.params.id, idLabel);
        const deleted = unwrap(await client(req).from(table).delete().eq("id", id).select("id"));
        if (!deleted.length) throw new HttpError(404, `${label} not found.`);
        res.json({ message: `${label} deleted.` });
    });

    // Give back the finished router
    return router;
}

// Share the builder with lessons.js and exercises.js
module.exports = createCrudRouter;
