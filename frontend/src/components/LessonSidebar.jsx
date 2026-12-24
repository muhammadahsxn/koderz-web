import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { groupByLevel } from "../lib/courses.js";
import CourseIcon from "./CourseIcon.jsx";

// The list of all lessons of the course, next to the open lesson
export default function LessonSidebar({ course, lessons, currentId }) {
    const box = useRef(null); // gives us the real <aside> element of the page

    // In a long course the open lesson can be far down the list, so scroll the list to it
    useEffect(() => {
        const list = box.current;
        const link = list.querySelector(".current");
        if (link && list.scrollHeight > list.clientHeight) {
            list.scrollTop = link.getBoundingClientRect().top - list.getBoundingClientRect().top - list.clientHeight / 2;
        }
    }, []); // [] = only once, when the lesson opens

    return (
        <aside className="lesson-sidebar" aria-label="Lessons in this course" ref={box}>
            <h2><CourseIcon slug={course.slug} /> {course.title}</h2>

            {groupByLevel(lessons).map(level => (
                // <details> can be opened and closed. The level of the open lesson starts open
                <details key={level.name} className="level-group" open={level.lessons.some(item => item.id === currentId)}>
                    <summary>{level.name} <span className="level-count">{level.done}/{level.lessons.length}</span></summary>
                    <ol>
                        {level.lessons.map(item => (
                            <li key={item.id}>
                                <Link to={`/lessons/${item.id}`} className={item.id === currentId ? "current" : ""}
                                    aria-current={item.id === currentId ? "page" : undefined}>
                                    <span className={`lesson-number ${item.completed ? "done" : ""}`}>{item.completed ? "✓" : item.number}</span>
                                    <span>{item.title}</span>
                                </Link>
                            </li>
                        ))}
                    </ol>
                </details>
            ))}
        </aside>
    );
}
