const crypto = require("crypto"); // built into Node; used here to make hashes

// A quiz shows only 15 questions, even if the course has more
const QUIZ_LENGTH = 15;

// Pick 15 questions in a "random-looking" but REPEATABLE way.
// Same student + course + attempt number gives the same 15 (if the questions did not change),
// so the server can work out the same questions again when answers arrive.
function pickQuestions(questions, userId, courseId, attemptCount) {
  // Give each question a scrambled code (a hash) made from the student, course,
  // attempt number and question id
  const rank = q => crypto.createHash("sha256")
    .update(`${userId}:${courseId}:${attemptCount}:${q.id}`)
    .digest("hex");

  return questions
    .map(q => ({ q, rank: rank(q) }))                 // attach each code
    .sort((a, b) => (a.rank < b.rank ? -1 : 1))       // sort by the code = shuffle
    .slice(0, QUIZ_LENGTH)                            // keep the first 15
    .map(item => item.q);                             // back to plain questions
}

// Share the quiz length and the picker
module.exports = { QUIZ_LENGTH, pickQuestions };
