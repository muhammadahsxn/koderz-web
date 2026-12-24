// One lesson page, and marking a lesson as done or not done
// The lines below bring in the tools and files we need here
const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const HttpError = require("../utils/httpError");
const { unwrap } = require("../utils/database");
const { getCompletedLessonIds } = require("../utils/progress");
const { parseId } = require("../utils/validation");

// A router is a small group of addresses. app.js connects it to the main app
const router = express.Router();
router.use(requireAuth); // every route in this file needs login

// GET /api/lessons/5: one lesson + sidebar + previous/next
router.get("/:id", async (req, res) => {
    const lessonId = parseId(req.params.id, "lesson id");

    // courses(...) also pulls the parent course in the same question
    const lesson = unwrap(await req.db
        .from("lessons")
        .select("id, course_id, title, content, code_example, lesson_order, updated_at, courses(id, title, slug)")
        .eq("id", lessonId)
        .maybeSingle()); // null if not found, instead of an error
    if (!lesson) throw new HttpError(404, "Lesson not found.");

    // The other lessons of this course (for the sidebar) + which ones I finished
    const [siblingsResult, completedIds] = await Promise.all([
        req.db.from("lessons").select("id, title, lesson_order")
            .eq("course_id", lesson.course_id).order("lesson_order").order("id"),
        getCompletedLessonIds(req)
    ]);

    // Add completed: true/false to every lesson in the list
    const siblings = unwrap(siblingsResult).map(item => ({ ...item, completed: completedIds.has(item.id) }));
    const index = siblings.findIndex(item => item.id === lesson.id); // where am I in the list?

    res.json({
        lesson: {
            id: lesson.id, course_id: lesson.course_id, title: lesson.title,
            content: lesson.content, code_example: lesson.code_example,
            lesson_order: lesson.lesson_order, completed: completedIds.has(lesson.id)
        },
        course: lesson.courses,
        lessons: siblings,
        position: index + 1,                    // "lesson 3 of 10"
        previous: siblings[index - 1] || null,  // null = this is the first lesson
        next: siblings[index + 1] || null       // null = this is the last lesson
    });
});

// POST /api/lessons/5/complete: mark as done
router.post("/:id/complete", async (req, res) => {
    const lessonId = parseId(req.params.id, "lesson id");

    // Does this lesson exist? (gives a clean 404 instead of a confusing database error)
    const lesson = unwrap(await req.db.from("lessons").select("id").eq("id", lessonId).maybeSingle());
    if (!lesson) throw new HttpError(404, "Lesson not found.");

    // upsert = insert, or update if it exists. The unique (user, lesson) pair stops duplicates
    unwrap(await req.db.from("lesson_progress").upsert(
        { user_id: req.user.id, lesson_id: lessonId, completed: true, completed_at: new Date().toISOString() },
        { onConflict: "user_id,lesson_id" }
    ));
    res.json({ message: "Lesson marked as completed.", completed: true });
});

// DELETE /api/lessons/5/complete: mark as not done (deletes my progress row)
router.delete("/:id/complete", async (req, res) => {
    const lessonId = parseId(req.params.id, "lesson id");
    unwrap(await req.db.from("lesson_progress").delete()
        .eq("user_id", req.user.id).eq("lesson_id", lessonId));
    res.json({ message: "Lesson marked as not completed.", completed: false });
});

// Share this router so other files can use it
module.exports = router;
