import { Link } from "react-router-dom";
import { courseTone } from "../lib/courses.js";
import CourseIcon from "./CourseIcon.jsx";

const LETTERS = ["A", "B", "C", "D"];

// The result of a quiz: the score, and every question with the right answer
export default function QuizReview({ course, result }) {
    // A message that fits the score
    let message = "Review the lessons and try again.";
    if (result.percentage >= 50) message = "Good effort, keep practising.";
    if (result.percentage >= 80) message = "Excellent work!";

    return (
        <main className="main">
            <p className="breadcrumb"><Link to="/quizzes">Quizzes</Link> / {course.title} / Results</p>

            {/* --pct is a CSS variable: the darker part of the banner is that wide */}
            <section className={`card card-progress course-banner ${courseTone(course.slug)}`} style={{ "--pct": `${result.percentage}%` }}>
                <div className="card-top">
                    <CourseIcon slug={course.slug} />
                    <span>{course.title} quiz result</span>
                    <span className="badge">{result.percentage}%</span>
                </div>
                <h1>{result.score} of {result.total_questions} correct</h1>
                <p>{message} Your score is saved to your dashboard.</p>
                <div className="card-actions">
                    <Link className="btn btn-primary" to={`/quizzes/${course.id}`}>Try again</Link>
                    <Link className="btn btn-outline" to={`/courses/${course.id}`}>Review lessons</Link>
                </div>
            </section>

            {result.results.map((question, index) => (
                <div className="question-card" key={question.id}>
                    <span className="question-number">Question {index + 1}</span>
                    <p className={`verdict ${question.is_correct ? "ok" : "bad"}`}>{question.is_correct ? "✓ Correct" : "✗ Incorrect"}</p>
                    <h3>{question.question}</h3>
                    <div className="options">
                        {LETTERS.map(letter => {
                            // Green for the right answer, red for a wrong choice, nothing for the others
                            let state = "";
                            if (letter === question.correct_answer) state = "is-correct";
                            else if (letter === question.selected) state = "is-wrong";
                            return (
                                <div className={`option is-locked ${state}`} key={letter}>
                                    <span className="option-letter">{letter}</span>
                                    <span className="option-text">{question.options[letter]}</span>
                                    {letter === question.selected && <span className="tag">Your answer</span>}
                                </div>
                            );
                        })}
                    </div>
                    {question.explanation && <div className="explanation"><strong>Why:</strong> {question.explanation}</div>}
                </div>
            ))}
        </main>
    );
}
