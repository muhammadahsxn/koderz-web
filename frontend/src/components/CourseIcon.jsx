import Icon from "./Icon.jsx";
import { COURSE_SLUGS } from "../lib/courses.js";

// The white round icon of a course. A course without its own icon gets the book
export default function CourseIcon({ slug }) {
    return (
        <span className="round-icon">
            <Icon name={COURSE_SLUGS.includes(slug) ? slug : "courses"} />
        </span>
    );
}
