import { useState } from "react";
import { Link } from "react-router-dom";
import { courseTone } from "../../lib/courses.js";
import CourseIcon from "../CourseIcon.jsx";
import Icon from "../Icon.jsx";

// Chooses at most four lessons to show.
//   one course:  its next four lessons
//   all courses: the lesson to continue with, then one from each other course
function pickLessons(data, courseId) {
    // Every upcoming lesson, together with its course
    const lessonsOf = course => course.upcoming.map(lesson => ({ ...lesson, course }));
    if (courseId) return lessonsOf(data.courses.find(c => c.id === courseId));

    // Put the course the student is busy with first
    const currentId = data.continue_learning?.course_id;
    const lists = [
        ...data.courses.filter(c => c.id === currentId),
        ...data.courses.filter(c => c.id !== currentId)
    ].map(lessonsOf);

    // Take the first lesson of every course, then the second of every course, and so on
    const picked = [];
    for (let round = 0; round < 4; round++) {
        for (const list of lists) if (list[round]) picked.push(list[round]);
    }
    return picked.slice(0, 4);
}

// The filter buttons and the "Up next" cards
export default function UpNext({ data }) {
    const [courseId, setCourseId] = useState(null); // null = all courses
    const lessons = pickLessons(data, courseId);
    const hasLessons = data.stats.total_lessons > 0;

    return (
        <>
            {/* Clicking a pill changes the state, and React draws the cards again */}
            <div className="pills" role="group" aria-label="Filter lessons by course">
                <button type="button" className={`pill ${courseId === null ? "active" : ""}`} aria-pressed={courseId === null}
                    onClick={() => setCourseId(null)}>
                    <span className="round-icon"><Icon name="all" /></span>All
                </button>
                {data.courses.map(course => (
                    <button type="button" key={course.id} className={`pill ${courseId === course.id ? "active" : ""}`}
                        aria-pressed={courseId === course.id} onClick={() => setCourseId(course.id)}>
                        <CourseIcon slug={course.slug} />{course.title}
                    </button>
                ))}
            </div>

            <h2 className="section-title">Up next</h2>
            <div className="card-grid">
                {lessons.map(({ course, ...lesson }) => (
                    <Link key={lesson.id} className={`card ${courseTone(course.slug)}`} to={`/lessons/${lesson.id}`}>
                        <div className="card-top">
                            <CourseIcon slug={course.slug} />
                            <span>{course.title}</span>
                            {/* A badge on the one lesson to go on with */}
                            {lesson.id === data.continue_learning?.lesson.id &&
                                <span className="badge">{data.stats.completed_lessons ? "Continue" : "Start here"}</span>}
                        </div>
                        <h3>{lesson.title}</h3>
                        <div className="card-foot">Lesson {lesson.number} of {course.lesson_count}</div>
                    </Link>
                ))}

                {/* Nothing left to learn: point to something else */}
                {lessons.length === 0 && (
                    <Link className="card tone-other" to={hasLessons ? "/quizzes" : "/playground"}>
                        <div className="card-top"><span className="round-icon"><Icon name="check" /></span></div>
                        <h3>{hasLessons ? "All lessons done. Try a quiz next" : "No lessons yet. Try the playground"}</h3>
                    </Link>
                )}
            </div>
        </>
    );
}
