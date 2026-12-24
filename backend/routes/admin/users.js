// Admin: the list of all users
// The lines below bring in the tools and files we need here
const express = require("express");
const { supabaseAdmin } = require("../../config/supabase");
const { unwrap } = require("../../utils/database");
const { averageScore } = require("../../utils/progress");

// A router is a small group of addresses. admin/index.js connects this one
const router = express.Router();

// GET /api/admin/users: everyone, with their activity
router.get("/", async (req, res) => {
    // Ask 3 things at once. map(unwrap) takes the data out of each answer, or throws its error
    const [profiles, progress, attempts] = (await Promise.all([
        req.db.from("profiles").select("id, full_name, email, role, created_at").order("created_at", { ascending: false }),
        supabaseAdmin.from("lesson_progress").select("user_id"),
        supabaseAdmin.from("quiz_attempts").select("user_id, score, total_questions")
    ])).map(unwrap);

    // For every user, count their lessons and average their quizzes
    const users = profiles.map(user => {
        const userAttempts = attempts.filter(a => a.user_id === user.id);
        return {
            ...user, // copy id, name, email, role and date
            lessons_completed: progress.filter(row => row.user_id === user.id).length,
            quiz_attempts: userAttempts.length,
            average_score: averageScore(userAttempts, null)  // null = no quiz taken yet
        };
    });

    res.json({ users });
});

// Share this router so other files can use it
module.exports = router;
