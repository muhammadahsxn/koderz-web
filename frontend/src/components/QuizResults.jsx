import { Link } from "react-router-dom";
import { scoreClass } from "../lib/courses.js";
import { formatDate } from "../lib/format.js";

// A white panel with quiz results. Used by the dashboard and the quizzes page
export default function QuizResults({ quizzes }) {
    return (
        <section className="panel">
            {/* No results yet */}
            {quizzes.length === 0 && (
                <div className="quiz-result">
                    <span>No quizzes yet. Your scores will show up here.</span>
                    <Link className="btn btn-outline btn-sm" to="/quizzes">Take a quiz</Link>
                </div>
            )}

            {/* One row for each result */}
            {quizzes.map(quiz => (
                <div className="quiz-result" key={quiz.id}>
                    <div>
                        <strong>{quiz.course_title} quiz</strong>
                        <small>{formatDate(quiz.attempted_at)} · {quiz.score} of {quiz.total_questions} correct</small>
                    </div>
                    <span className={`score-pill ${scoreClass(quiz.percentage)}`}>{quiz.percentage}%</span>
                </div>
            ))}
        </section>
    );
}
