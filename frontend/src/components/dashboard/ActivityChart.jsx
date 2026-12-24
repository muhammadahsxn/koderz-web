import { plural } from "../../lib/format.js";

// Makes a list of the last 7 days with the number of lessons, quizzes and practice items.
// The three inputs are lists of dates
function countPerDay(lessons, quizzes, practice) {
    return Array.from({ length: 7 }, (_, index) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - index)); // index 0 = six days ago, index 6 = today
        // Counts how many dates of a list are on this day (toDateString drops the time)
        const count = list => list.filter(value => new Date(value).toDateString() === date.toDateString()).length;

        const day = { date, lessons: count(lessons), quizzes: count(quizzes), practice: count(practice) };
        return { ...day, total: day.lessons + day.quizzes + day.practice };
    });
}

// A small bar chart, made with plain <div>s: every bar piece is a div with a height
export default function ActivityChart({ lessons, quizzes, practice }) {
    const days = countPerDay(lessons, quizzes, practice);
    const total = days.reduce((sum, day) => sum + day.total, 0);  // everything of the 7 days together
    const max = Math.max(4, ...days.map(day => day.total));       // the highest bar (at least 4, so 1 is not huge)
    const height = count => Math.round((count / max) * 90);       // the highest bar is 90 pixels

    return (
        <section className="panel" aria-label="Activity in the last 7 days">
            <p className="activity-head">Last 7 days</p>
            <p className="activity-total">{total} <small>{total === 1 ? "activity" : "activities"}</small></p>

            <div className="bars">
                {days.map((day, index) => {
                    // The text that appears when you point at a bar
                    const label = `${plural(day.lessons, "lesson")}, ${plural(day.quizzes, "quiz", "quizzes")}, ${day.practice} practice`;
                    return (
                        <div key={index} className={`bar-day ${index === 6 ? "today" : ""}`} tabIndex="0" role="img"
                            aria-label={`${day.date.toLocaleDateString(undefined, { weekday: "long" })}: ${label}`}>
                            {/* The pieces of one bar, on top of each other. A 0 draws nothing */}
                            <div className="bar-stack">
                                {day.practice > 0 && <div className="bar-seg seg-practice" style={{ height: height(day.practice) }} />}
                                {day.quizzes > 0 && <div className="bar-seg seg-quizzes" style={{ height: height(day.quizzes) }} />}
                                {day.lessons > 0 && <div className="bar-seg seg-lessons" style={{ height: height(day.lessons) }} />}
                            </div>
                            {/* The short name of the day, like "Mon" */}
                            {day.date.toLocaleDateString(undefined, { weekday: "short" })}
                            <span className="bar-tip">{label}</span>
                        </div>
                    );
                })}
            </div>

            {/* What the colours mean */}
            <div className="legend">
                <span><i className="seg-lessons" />Lessons</span>
                <span><i className="seg-quizzes" />Quizzes</span>
                <span><i className="seg-practice" />Practice</span>
            </div>
        </section>
    );
}
