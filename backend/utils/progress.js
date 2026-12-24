// unwrap gives us the data, or throws the error
const { unwrap } = require("./database");

// part / total as a whole percent; 0 if total is 0 (avoids dividing by zero)
function percent(part, total) {
    return total ? Math.round((part / total) * 100) : 0;
}

// Average quiz score in percent; returns `empty` if there are no attempts
function averageScore(attempts, empty) {
    if (!attempts.length) return empty;
    // add up each attempt's percent, then divide by how many attempts
    const sum = attempts.reduce((t, a) => t + (a.score / a.total_questions) * 100, 0);
    return Math.round(sum / attempts.length);
}

// The ids of every lesson this student finished, inside a Set (a fast lookup box)
async function getCompletedLessonIds(req) {
    const rows = unwrap(await req.db
        .from("lesson_progress")
        .select("lesson_id")
        .eq("user_id", req.user.id)
        .eq("completed", true));
    return new Set(rows.map(row => row.lesson_id));
}

// Share the three helpers
module.exports = { percent, averageScore, getCompletedLessonIds };
