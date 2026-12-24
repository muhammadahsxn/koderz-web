import { Link } from "react-router-dom";
import { useApi } from "../hooks/useApi.js";
import { useTitle } from "../hooks/useTitle.js";
import { courseTone } from "../lib/courses.js";
import { percentOf, plural } from "../lib/format.js";
import CourseIcon from "../components/CourseIcon.jsx";
import QuizResults from "../components/QuizResults.jsx";
import Loading from "../components/Loading.jsx";
import ErrorPage from "../components/ErrorPage.jsx";

// All quizzes, and the student's latest results
export default function Quizzes() {
    useTitle("Quizzes");
    const courseList = useApi("/courses");             // every course has one quiz
    const history = useApi("/quizzes/attempts/me");    // my old results

    const error = courseList.error || history.error;
    if (error) return <ErrorPage message={error} />;
    if (!courseList.data || !history.data) return <Loading cards={3} />;

    // Add the percentage and the course name to every old result
    const attempts = history.data.attempts.map(attempt => ({
        ...attempt,
        percentage: percentOf(attempt.score, attempt.total_questions),
        course_title: attempt.courses?.title || "Course"
    }));

    return (
        <main className="main">
            <div className="page-head">
                <div>
                    <h1>Test your knowledge</h1>
                    <p>Every quiz is multiple choice, and each try brings other questions. You'll see the correct answers and why after you submit.</p>
                </div>
            </div>

            <div className="card-grid courses quiz-cards">
                {courseList.data.courses.map(course => (
                    <QuizCard key={course.id} course={course}
                        scores={attempts.filter(a => a.course_id === course.id).map(a => a.percentage)} />
                ))}
            </div>

            {/* Only the 10 newest results */}
            {attempts.length > 0 && (
                <>
                    <h2 className="section-title">Your latest attempts</h2>
                    <QuizResults quizzes={attempts.slice(0, 10)} />
                </>
            )}
        </main>
    );
}

// One quiz card. scores = all my percentages for this quiz
function QuizCard({ course, scores }) {
    const tried = scores.length > 0;
    return (
        <article className={`card ${courseTone(course.slug)}`}>
            <div className="card-top">
                <CourseIcon slug={course.slug} />
                <span>{course.question_count} questions</span>
                {/* Math.max(...scores) = the highest number of the list */}
                {tried && <span className="badge">Best {Math.max(...scores)}%</span>}
            </div>
            <h2>{course.title} quiz</h2>
            <div className="card-foot">
                <span>{tried ? plural(scores.length, "attempt") : "Not tried yet"}</span>
                {course.question_count > 0
                    ? <Link className="btn btn-primary btn-sm" to={`/quizzes/${course.id}`}>{tried ? "Try again" : "Start quiz"}</Link>
                    : <span className="badge">No questions yet</span>}
            </div>
        </article>
    );
}
