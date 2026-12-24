// All the numbers for the student dashboard
// The lines below bring in the tools and files we need here
const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const { supabaseAdmin } = require("../config/supabase");
const { unwrap, isMissingTable } = require("../utils/database");
const { percent, averageScore } = require("../utils/progress");

// A router is a small group of addresses. app.js connects it to the main app
const router = express.Router();

// A certificate needs every lesson of a course AND at least this % on its quiz
const CERTIFICATE_SCORE = 70;

// The ids of challenges or game levels. Returns null if that table isn't created yet
async function contentIds(table) {
    const { data, error } = await supabaseAdmin.from(table).select("id");
    if (isMissingTable(error)) return null;
    if (error) throw error;
    return data.map(row => row.id);
}

// GET /api/dashboard: everything the student dashboard shows, in ONE answer
router.get("/", requireAuth, async (req, res) => {
    // Ask 7 things at once (much faster than one after another)
    const [levelIds, challengeIds, ...results] = await Promise.all([
        contentIds("game_levels"),
        contentIds("challenges"),
        req.db.from("profiles").select("full_name, email, role, created_at").eq("id", req.user.id).maybeSingle(),
        req.db.from("courses").select("id, slug, title, description, course_order").order("course_order"),
        req.db.from("lessons").select("id, course_id, title, lesson_order").order("lesson_order").order("id"),
        req.db.from("lesson_progress").select("lesson_id, completed_at")
            .eq("user_id", req.user.id).eq("completed", true).order("completed_at", { ascending: false }),
        req.db.from("quiz_attempts").select("id, course_id, score, total_questions, attempted_at")
            .eq("user_id", req.user.id).order("attempted_at", { ascending: false })
    ]);
    // Take the data out of the last five answers, or throw their error
    const [profile, allCourses, lessons, progress, attempts] = results.map(unwrap);

    const completedIds = new Set(progress.map(p => p.lesson_id));              // lessons I finished
    // A small helper: gives the title of a course from its id
    const courseTitle = id => allCourses.find(c => c.id === id)?.title || "Course";

    // Numbers for each course
    const courses = allCourses.map(course => {
        // This course's lessons, how many I finished, and my quiz attempts
        const courseLessons = lessons.filter(l => l.course_id === course.id);
        const done = courseLessons.filter(l => completedIds.has(l.id)).length;
        const courseAttempts = attempts.filter(a => a.course_id === course.id);
        // best quiz score so far (start at 0 and keep the bigger value)
        const best = courseAttempts.reduce((max, a) => Math.max(max, percent(a.score, a.total_questions)), 0);

        // Certificate: all lessons done + a passing quiz. Dated when the LAST requirement was met
        const passed = courseAttempts.filter(a => (a.score / a.total_questions) * 100 >= CERTIFICATE_SCORE);
        let certificateDate = null;
        if (courseLessons.length && done === courseLessons.length && passed.length) {
            const lessonIds = new Set(courseLessons.map(l => l.id));
            const finished = progress.filter(p => lessonIds.has(p.lesson_id)).map(p => Date.parse(p.completed_at));
            const firstPass = Math.min(...passed.map(a => Date.parse(a.attempted_at)));
            certificateDate = new Date(Math.max(firstPass, ...finished)).toISOString();
        }

        // Everything the page needs to know about this course
        return {
            id: course.id, slug: course.slug, title: course.title,
            lesson_count: courseLessons.length,
            completed_count: done,
            progress: percent(done, courseLessons.length),
            best_quiz_score: courseAttempts.length ? best : null,
            certificate_date: certificateDate,
            next_lesson: courseLessons.find(l => !completedIds.has(l.id)) || null, // first unfinished lesson
            // the next 4 unfinished lessons, for the "Up next" cards
            upcoming: courseLessons
                .map((l, index) => ({ id: l.id, title: l.title, number: index + 1, completed: completedIds.has(l.id) }))
                .filter(l => !l.completed)
                .slice(0, 4)
        };
    });

    // "Continue learning": the course of the lesson I finished most recently,
    // otherwise the first course that still has unfinished lessons
    const lastDone = progress[0] && lessons.find(l => l.id === progress[0].lesson_id);
    let continueCourse = lastDone && courses.find(c => c.id === lastDone.course_id && c.next_lesson);
    if (!continueCourse) continueCourse = courses.find(c => c.next_lesson) || null;

    // Send it all to the browser
    res.json({
        profile,
        stats: {
            completed_lessons: completedIds.size,
            total_lessons: lessons.length,
            overall_progress: percent(completedIds.size, lessons.length),
            quiz_attempts: attempts.length,
            average_score: averageScore(attempts, 0)
        },
        courses,
        practice: { level_ids: levelIds, challenge_ids: challengeIds },   // what exists, for "3 of 12 levels"
        // Raw dates only: the BROWSER groups them into days and counts the streak,
        // because only it knows the student's time zone
        activity: { lessons: progress.map(p => p.completed_at), quizzes: attempts.map(a => a.attempted_at) },
        continue_learning: continueCourse
            ? { course_id: continueCourse.id, course_title: continueCourse.title, lesson: continueCourse.next_lesson }
            : null,
        // My 5 newest quiz results
        recent_quizzes: attempts.slice(0, 5).map(a => ({
            ...a, course_title: courseTitle(a.course_id), percentage: percent(a.score, a.total_questions)
        }))
    });
});

// Share this router so other files can use it
module.exports = router;
