import { Link, useParams } from "react-router-dom";
import { useApi } from "../hooks/useApi.js";
import { useTitle } from "../hooks/useTitle.js";
import { courseTone } from "../lib/courses.js";
import { formatDate } from "../lib/format.js";
import Loading from "../components/Loading.jsx";
import ErrorPage from "../components/ErrorPage.jsx";

// The certificate of one course. The SERVER decides if it is earned
// (every lesson done and at least 70% on the quiz). This page only shows and prints it
export default function Certificate() {
    const { id } = useParams();
    const { data, error } = useApi("/dashboard"); // the dashboard answer has everything we need
    const course = data?.courses.find(item => String(item.id) === id); // the address is text, so compare text
    useTitle(course ? `${course.title} certificate` : "Certificate");

    if (error) return <ErrorPage message={error} />;
    if (!data) return <Loading cards={1} />;
    if (!course) return <ErrorPage message="Course not found." />;

    // Not earned: say what is still missing
    if (!course.certificate_date) {
        return (
            <main className="main">
                <section className="panel empty-state">
                    <h1>Not earned yet</h1>
                    <p>You need every {course.title} lesson and at least 70% on the quiz.
                        So far: {course.completed_count} of {course.lesson_count} lessons, best quiz {course.best_quiz_score ?? 0}%.</p>
                    <Link className="btn btn-primary" to={`/courses/${course.id}`}>Go to the course</Link>
                </section>
            </main>
        );
    }

    const name = data.profile?.full_name?.trim();
    return (
        <main className="main">
            {/* no-print: the CSS hides these parts on paper */}
            <div className="card-actions no-print certificate-actions">
                <button type="button" className="btn btn-primary" onClick={() => window.print()}>Print or save as PDF</button>
                <Link className="btn btn-outline" to="/dashboard">Back to dashboard</Link>
            </div>
            {!name && <p className="alert alert-error no-print">Add your name on <Link to="/profile">your profile</Link> first, so it appears here.</p>}

            <section className={`certificate ${courseTone(course.slug)}`}>
                <p className="logo">Koderz</p>
                <p>This certifies that</p>
                <h1>{name || "Your name"}</h1>
                <p>finished all {course.lesson_count} lessons of the</p>
                <h2>{course.title} course</h2>
                <p>with a best quiz score of {course.best_quiz_score}%.</p>
                <p className="certificate-date">{formatDate(course.certificate_date)}</p>
            </section>
        </main>
    );
}
