import { Link, useParams } from "react-router-dom";
import { useApi } from "../hooks/useApi.js";
import { useTitle } from "../hooks/useTitle.js";
import { courseTone, groupByLevel } from "../lib/courses.js";
import { percentOf } from "../lib/format.js";
import CourseIcon from "../components/CourseIcon.jsx";
import Loading from "../components/Loading.jsx";
import ErrorPage from "../components/ErrorPage.jsx";

// One course with its lessons
export default function CourseDetail() {
    const { id } = useParams(); // the ":id" part of the address, like 3 in /courses/3
    const { data, error } = useApi(`/courses/${id}`);
    useTitle(data?.course.title || "Course");

    if (error) return <ErrorPage message={error} />;
    if (!data) return <Loading />;

    const { course, lessons, question_count: questionCount } = data;
    const done = lessons.filter(lesson => lesson.completed).length;      // how many are finished
    const percent = percentOf(done, lessons.length);
    const nextLesson = lessons.find(l => !l.completed) || lessons[0];    // the first unfinished lesson

    // The text on the big button
    let buttonText = "Start first lesson";
    if (done) buttonText = "Continue";
    if (percent === 100) buttonText = "Review lessons";

    return (
        <main className="main">
            <p className="breadcrumb"><Link to="/courses">Courses</Link> / {course.title}</p>

            {/* The big banner. --pct is a CSS variable: the darker part is that wide */}
            <section className={`card card-progress course-banner ${courseTone(course.slug)}`} style={{ "--pct": `${percent}%` }}>
                <div className="card-top">
                    <CourseIcon slug={course.slug} />
                    <span>{done} of {lessons.length} lessons done</span>
                    <span className="badge">{percent}%</span>
                </div>
                <h1>{course.title}</h1>
                <p>{course.description}</p>
                <div className="card-actions">
                    {nextLesson && <Link className="btn btn-primary" to={`/lessons/${nextLesson.id}`}>{buttonText}</Link>}
                    {questionCount > 0 && <Link className="btn btn-outline" to={`/quizzes/${course.id}`}>Take quiz</Link>}
                </div>
            </section>

            {lessons.length === 0 && <section className="panel"><p className="muted">No lessons in this course yet.</p></section>}

            {/* One white panel for each level: Beginner, Intermediate, Advanced */}
            {groupByLevel(lessons).map(level => (
                <div key={level.name}>
                    <div className="level-head">
                        <h2>{level.name}</h2>
                        <span className="muted">{level.done} of {level.lessons.length} done</span>
                    </div>
                    <section className={`panel ${courseTone(course.slug)}`}>
                        <ol className="lesson-list">
                            {level.lessons.map(lesson => (
                                <li key={lesson.id}>
                                    <Link to={`/lessons/${lesson.id}`}>
                                        {/* A tick for a finished lesson, otherwise its number */}
                                        <span className={`lesson-number ${lesson.completed ? "done" : ""}`}>{lesson.completed ? "✓" : lesson.number}</span>
                                        <span className="lesson-title">{lesson.title}</span>
                                        {lesson.completed && <span className="tag tag-success">Done</span>}
                                    </Link>
                                </li>
                            ))}
                        </ol>
                    </section>
                </div>
            ))}
        </main>
    );
}
