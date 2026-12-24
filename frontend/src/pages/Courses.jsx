import { Link } from "react-router-dom";
import { useApi } from "../hooks/useApi.js";
import { useTitle } from "../hooks/useTitle.js";
import { courseTone } from "../lib/courses.js";
import CourseIcon from "../components/CourseIcon.jsx";
import Loading from "../components/Loading.jsx";
import ErrorPage from "../components/ErrorPage.jsx";

// The list of all courses
export default function Courses() {
    useTitle("Courses");
    const { data, error } = useApi("/courses"); // GET /api/courses

    // Three possible situations: an error, still loading, or we have the data
    if (error) return <ErrorPage message={error} />;
    if (!data) return <Loading cards={3} />;

    // Nothing in the database yet
    if (!data.courses.length) {
        return <main className="main"><section className="panel empty-state"><h1>No courses yet</h1><p>Check back soon.</p></section></main>;
    }

    return (
        <main className="main">
            <div className="page-head">
                <div>
                    <h1>Choose what to learn</h1>
                    <p>Work through the lessons in order, then test yourself with the quiz.</p>
                </div>
            </div>
            <div className="card-grid courses">
                {data.courses.map(course => <CourseCard key={course.id} course={course} />)}
            </div>
        </main>
    );
}

// One course card
function CourseCard({ course }) {
    // The text on the button depends on how far the student is
    let buttonText = "Start course";
    if (course.completed_count) buttonText = "Continue";
    if (course.progress === 100) buttonText = "Review";

    return (
        // --pct is a CSS variable: the darker part of the card is that wide
        <article className={`card card-progress ${courseTone(course.slug)}`} style={{ "--pct": `${course.progress}%` }}>
            <div className="card-top">
                <CourseIcon slug={course.slug} />
                <span>{course.completed_count} of {course.lesson_count} lessons</span>
                <span className="badge">{course.progress}%</span>
            </div>
            <h2>{course.title}</h2>
            <p>{course.description}</p>
            <div className="card-actions">
                <Link className="btn btn-primary btn-sm" to={`/courses/${course.id}`}>{buttonText}</Link>
                {/* Only show the quiz button when the course has questions */}
                {course.question_count > 0 && <Link className="btn btn-outline btn-sm" to={`/quizzes/${course.id}`}>Take quiz</Link>}
            </div>
        </article>
    );
}
