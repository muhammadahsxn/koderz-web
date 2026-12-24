// Gives out quiz questions, checks the answers and saves the score
// The lines below bring in the tools and files we need here
const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const { supabaseAdmin } = require("../config/supabase");
const HttpError = require("../utils/httpError");
const { unwrap } = require("../utils/database");
const { percent } = require("../utils/progress");
const { parseId, parseOption } = require("../utils/validation");
const { pickQuestions } = require("../utils/quiz");

// A router is a small group of addresses. app.js connects it to the main app
const router = express.Router();
router.use(requireAuth); // every route in this file needs login

// How many times I already finished this quiz (decides WHICH 15 questions I get)
async function countAttempts(req, courseId) {
    const { count, error } = await supabaseAdmin
        .from("quiz_attempts")
        .select("id", { count: "exact", head: true }) // just count
        .eq("user_id", req.user.id)
        .eq("course_id", courseId);
    if (error) throw error;
    return count || 0;
}

// GET /api/quizzes/attempts/me: my past results (the newest 200)
router.get("/attempts/me", async (req, res) => {
    const attempts = unwrap(await req.db
        .from("quiz_attempts")
        .select("id, course_id, score, total_questions, attempted_at, courses(title)")
        .eq("user_id", req.user.id)
        .order("attempted_at", { ascending: false }) // newest first
        .limit(200));
    res.json({ attempts });
});

// GET /api/quizzes/3: the questions, WITHOUT answers
router.get("/:courseId", async (req, res) => {
    const courseId = parseId(req.params.courseId, "course id");

    // Find the course
    const course = unwrap(await req.db
        .from("courses").select("id, title, slug, description").eq("id", courseId).maybeSingle());
    if (!course) throw new HttpError(404, "Course not found.");

    // Only safe columns: NO correct_answer, NO explanation
    const questions = unwrap(await supabaseAdmin
        .from("exercises")
        .select("id, question, option_a, option_b, option_c, option_d")
        .eq("course_id", courseId)
        .order("id"));
    // Pick this student's 15 questions and send them
    const attempts = await countAttempts(req, courseId);
    res.json({ course, questions: pickQuestions(questions, req.user.id, courseId, attempts) });
});

// POST /api/quizzes/3/submit: the SERVER grades the quiz
router.post("/:courseId/submit", async (req, res) => {
    const courseId = parseId(req.params.courseId, "course id");
    const answers = req.body?.answers; // looks like { "12": "A", "13": "C" }

    // answers must be a plain object, not a list or nothing
    if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
        throw new HttpError(400, "Answers must be sent as an object: { questionId: 'A' }.");
    }

    // The real answer key, read with the secret key
    const allQuestions = unwrap(await supabaseAdmin
        .from("exercises")
        .select("id, question, option_a, option_b, option_c, option_d, correct_answer, explanation")
        .eq("course_id", courseId)
        .order("id"));
    if (!allQuestions.length) throw new HttpError(404, "This course has no quiz questions yet.");

    // Work out the SAME 15 questions this student was given. The browser can't choose its own
    const questions = pickQuestions(allQuestions, req.user.id, courseId, await countAttempts(req, courseId));
    const givenIds = new Set(questions.map(q => String(q.id)));
    // If the browser answered a question it was never given, refuse
    if (Object.keys(answers).some(id => !givenIds.has(id))) {
        throw new HttpError(409, "This quiz is out of date. Reload the page to get new questions.");
    }

    // Every question must have an answer
    const unanswered = questions.filter(q => answers[q.id] === undefined || answers[q.id] === "");
    if (unanswered.length) {
        throw new HttpError(400, `Please answer all questions (${unanswered.length} left).`);
    }

    let score = 0; // counts correct answers
    const results = questions.map(q => {
        const selected = parseOption(answers[q.id]);        // must be A, B, C or D
        const isCorrect = selected === q.correct_answer;    // compare with the key
        if (isCorrect) score++;
        return {
            id: q.id, question: q.question,
            options: { A: q.option_a, B: q.option_b, C: q.option_c, D: q.option_d },
            selected, correct_answer: q.correct_answer, is_correct: isCorrect, explanation: q.explanation
        };
    });

    // The SERVER saves the score. Students have no database permission to do it themselves
    const attempt = unwrap(await supabaseAdmin
        .from("quiz_attempts")
        .insert({ user_id: req.user.id, course_id: courseId, score, total_questions: questions.length })
        .select("id, attempted_at")
        .single());

    // 201 means "created". Send the score and the checked answers
    res.status(201).json({
        attempt_id: attempt.id, attempted_at: attempt.attempted_at,
        score, total_questions: questions.length,
        percentage: percent(score, questions.length), results
    });
});

// Share this router so other files can use it
module.exports = router;
