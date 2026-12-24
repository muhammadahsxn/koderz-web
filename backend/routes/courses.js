// The course list, and the page of one course
// The lines below bring in the tools and files we need here
const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const { supabaseAdmin } = require("../config/supabase");
const HttpError = require("../utils/httpError");
const { unwrap } = require("../utils/database");
const { percent, getCompletedLessonIds } = require("../utils/progress");
const { parseId } = require("../utils/validation");
const { QUIZ_LENGTH } = require("../utils/quiz");

// A router is a small group of addresses. app.js connects it to the main app
const router = express.Router();
router.use(requireAuth); // every route in this file needs login

// GET /api/courses: all courses with my progress in each
router.get("/", async (req, res) => {
    // Ask 4 things at the same time. The first answer goes into completedIds,
    // the other three go into `results`
    const [completedIds, ...results] = await Promise.all([
        getCompletedLessonIds(req),
        req.db.from("courses").select("id, slug, title, description, course_order").order("course_order"),
        req.db.from("lessons").select("id, course_id"),
        // We only COUNT questions here (secret key), never send them
        supabaseAdmin.from("exercises").select("course_id")
    ]);
    // unwrap each database answer: data, or throw the error
    const [allCourses, allLessons, allQuestions] = results.map(unwrap);

    // Build one object per course with its numbers
    const courses = allCourses.map(course => {
        const lessons = allLessons.filter(l => l.course_id === course.id);               // this course's lessons
        const completed = lessons.filter(l => completedIds.has(l.id)).length;            // how many I finished
        return {
            ...course,                                                                      // copy id, title, etc.
            lesson_count: lessons.length,
            completed_count: completed,
            // a quiz shows at most QUIZ_LENGTH (15) questions
            question_count: Math.min(QUIZ_LENGTH, allQuestions.filter(q => q.course_id === course.id).length),
            progress: percent(completed, lessons.length)
        };
    });

    res.json({ courses });
});

// GET /api/courses/3: one course and its lesson list
router.get("/:id", async (req, res) => {
    const courseId = parseId(req.params.id, "course id"); // must be a positive whole number

    // Ask 4 things at the same time again
    const [completedIds, courseResult, lessonsResult, questionsResult] = await Promise.all([
        getCompletedLessonIds(req),
        req.db.from("courses").select("id, slug, title, description").eq("id", courseId).maybeSingle(),
        req.db.from("lessons").select("id, title, lesson_order").eq("course_id", courseId)
            .order("lesson_order").order("id"),
        // head:true + count = only the NUMBER of questions
        supabaseAdmin.from("exercises").select("id", { count: "exact", head: true }).eq("course_id", courseId)
    ]);
    // unwrap checks all three for errors; we only need the data of the first two
    const [course, courseLessons] = [courseResult, lessonsResult, questionsResult].map(unwrap);
    if (!course) throw new HttpError(404, "Course not found.");

    // Add completed: true/false to every lesson
    const lessons = courseLessons.map(l => ({ ...l, completed: completedIds.has(l.id) }));

    res.json({ course, lessons, question_count: Math.min(QUIZ_LENGTH, questionsResult.count || 0) });
});

// Share this router so other files can use it
module.exports = router;
