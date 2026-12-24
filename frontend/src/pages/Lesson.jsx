import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../lib/api.js";
import { useApi } from "../hooks/useApi.js";
import { useTitle } from "../hooks/useTitle.js";
import { useToast } from "../context/ToastContext.jsx";
import { courseTone } from "../lib/courses.js";
import Loading from "../components/Loading.jsx";
import ErrorPage from "../components/ErrorPage.jsx";
import LessonText from "../components/LessonText.jsx";
import LessonExample from "../components/LessonExample.jsx";
import LessonSidebar from "../components/LessonSidebar.jsx";

// Loads the lesson from the address, like /lessons/12
export default function Lesson() {
    const { id } = useParams();
    const { data, error } = useApi(`/lessons/${id}`);
    useTitle(data?.lesson.title || "Lesson");

    if (error) return <ErrorPage message={error} />;
    if (!data) return <Loading />;
    // key: another lesson gets a fresh LessonView, so its state starts again
    return <LessonView key={data.lesson.id} data={data} />;
}

// Shows the lesson after it has loaded
function LessonView({ data }) {
    const { lesson, course, position, previous, next } = data;
    const showToast = useToast();
    const [completed, setCompleted] = useState(lesson.completed); // is this lesson done?
    const [busy, setBusy] = useState(false);                      // true while we save

    // Use the newest "completed" in the list on the right too
    const lessons = data.lessons.map(item => item.id === lesson.id ? { ...item, completed } : item);

    // POST = mark as done, DELETE = undo
    async function toggleComplete() {
        setBusy(true);
        try {
            await api(`/lessons/${lesson.id}/complete`, { method: completed ? "DELETE" : "POST" });
            setCompleted(!completed);
            showToast(completed ? "Marked as not completed." : "Lesson completed. Nice work!");
        } catch (error) {
            showToast(error.message, true);
        }
        setBusy(false);
    }

    return (
        <main className="main">
            <p className="breadcrumb">
                <Link to="/courses">Courses</Link> / <Link to={`/courses/${course.id}`}>{course.title}</Link> / {lesson.title}
            </p>
            <div className={`lesson-layout ${courseTone(course.slug)}`}>
                <article className="lesson-article">
                    <p className="muted">Lesson {position} of {lessons.length}</p>
                    <h1>{lesson.title}</h1>
                    <LessonText text={lesson.content} />

                    {/* Not every lesson has an example */}
                    {lesson.code_example && <LessonExample title={lesson.title} code={lesson.code_example} />}

                    <div className="lesson-footer">
                        <button type="button" className={`btn ${completed ? "btn-success" : "btn-mint"}`} onClick={toggleComplete} disabled={busy}>
                            {completed ? "✓ Completed (undo)" : "Mark as complete"}
                        </button>
                        <div className="lesson-nav">
                            {previous && <Link className="btn btn-outline" to={`/lessons/${previous.id}`}>Previous</Link>}
                            {/* After the last lesson comes the quiz */}
                            {next
                                ? <Link className="btn btn-primary" to={`/lessons/${next.id}`}>Next lesson</Link>
                                : <Link className="btn btn-primary" to={`/quizzes/${course.id}`}>Take the {course.title} quiz</Link>}
                        </div>
                    </div>
                </article>

                <LessonSidebar course={course} lessons={lessons} currentId={lesson.id} />
            </div>
        </main>
    );
}
