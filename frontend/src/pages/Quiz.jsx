import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { api } from "../lib/api.js";
import { useApi } from "../hooks/useApi.js";
import { useTitle } from "../hooks/useTitle.js";
import { courseTone } from "../lib/courses.js";
import { percentOf } from "../lib/format.js";
import ProgressBar from "../components/ProgressBar.jsx";
import QuizReview from "../components/QuizReview.jsx";
import Loading from "../components/Loading.jsx";
import ErrorPage from "../components/ErrorPage.jsx";

const LETTERS = ["A", "B", "C", "D"];

// location.key is new after every click on a link. As the "key" of QuizRun it makes
// "Try again" start from zero: new questions and no answers
export default function Quiz() {
    const location = useLocation();
    return <QuizRun key={location.key} />;
}

// One try of a quiz: load the questions, answer them, see the result
function QuizRun() {
    const { id } = useParams(); // the course number from the address
    const { data, error } = useApi(`/quizzes/${id}`); // the questions, WITHOUT the answers
    const [answers, setAnswers] = useState({});  // what is chosen, like { 12: "A", 15: "C" }
    const [status, setStatus] = useState("");    // the error text next to the button
    const [busy, setBusy] = useState(false);     // true while the server checks
    const [result, setResult] = useState(null);  // the score, after submitting
    useTitle(data ? `${data.course.title} quiz` : "Quiz");

    if (error) return <ErrorPage message={error} />;
    if (!data) return <Loading />;

    const { course, questions } = data;
    if (result) return <QuizReview course={course} result={result} />; // done: show the result page

    if (!questions.length) {
        return (
            <main className="main">
                <section className="panel empty-state">
                    <h1>No questions yet</h1>
                    <p>The {course.title} quiz has no questions yet.</p>
                    <Link className="btn btn-primary" to="/quizzes">Back to quizzes</Link>
                </section>
            </main>
        );
    }

    const answered = Object.keys(answers).length; // how many questions have an answer

    async function handleSubmit(event) {
        event.preventDefault(); // stop the browser's own form reload
        const missing = questions.length - answered;
        if (missing > 0) return setStatus(`Please answer all questions (${missing} left).`);

        setStatus("");
        setBusy(true);
        try {
            // The SERVER checks the answers and saves the score, so nobody can cheat in the browser
            setResult(await api(`/quizzes/${course.id}/submit`, { method: "POST", body: { answers } }));
            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (error) {
            setStatus(error.message);
        }
        setBusy(false);
    }

    return (
        <main className="main">
            <p className="breadcrumb"><Link to="/quizzes">Quizzes</Link> / {course.title}</p>
            <div className="page-head">
                <div>
                    <h1>{course.title} quiz</h1>
                    <p>Choose one answer for each question.</p>
                </div>
            </div>

            <div className={`quiz-progress ${courseTone(course.slug)}`}>
                <span>{answered} of {questions.length} answered</span>
                <div><ProgressBar percent={percentOf(answered, questions.length)} /></div>
            </div>

            <form className={courseTone(course.slug)} onSubmit={handleSubmit} noValidate>
                {questions.map((question, index) => (
                    <div className="question-card" key={question.id}>
                        <fieldset>
                            <legend>
                                <span className="question-number">Question {index + 1}</span> {question.question}
                            </legend>
                            <div className="options">
                                {LETTERS.map(letter => (
                                    <label className="option" key={letter}>
                                        {/* Radio buttons with the same name: only one can be chosen */}
                                        <input type="radio" name={`q-${question.id}`} value={letter}
                                            checked={answers[question.id] === letter}
                                            onChange={() => setAnswers({ ...answers, [question.id]: letter })} />
                                        <span className="option-letter">{letter}</span>
                                        {/* "A" -> question.option_a */}
                                        <span className="option-text">{question[`option_${letter.toLowerCase()}`]}</span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                    </div>
                ))}

                <div className="quiz-actions">
                    <p className="form-status is-error" role="status">{status}</p>
                    <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Checking..." : "Submit answers"}</button>
                </div>
            </form>
        </main>
    );
}
