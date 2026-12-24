import { Link } from "react-router-dom";
import { courseTone } from "../../lib/courses.js";
import Avatar from "../Avatar.jsx";
import CourseIcon from "../CourseIcon.jsx";
import Icon from "../Icon.jsx";
import ProgressBar from "../ProgressBar.jsx";
import ActivityChart from "./ActivityChart.jsx";

// The panel on the right of the dashboard: who you are, level, streak, chart and courses
export default function Rail({ data, profile, rewards, practiceTimes }) {
    const { stats, courses, activity } = data;

    return (
        <aside className="rail" aria-label="Your activity and courses">
            <div className="rail-person">
                <Avatar profile={profile} />
                <strong>{profile.full_name || profile.email}</strong>
            </div>

            {/* Level and XP */}
            <section className="panel level-panel" aria-label="Your level">
                <div><strong>Level {rewards.level}</strong><span>{rewards.xp} XP</span></div>
                <ProgressBar percent={rewards.levelProgress} />
                <small>{rewards.xpToNext} XP to level {rewards.level + 1}</small>
            </section>

            {/* Days in a row */}
            <div className="rail-row">
                <span className="round-icon"><Icon name="flame" /></span>
                <span>
                    {rewards.streak
                        ? <><strong>{rewards.streak}</strong> day{rewards.streak === 1 ? "" : "s"} in a row</>
                        : "Learn today to start a streak"}
                </span>
            </div>

            <Link className="rail-row" to="/courses">
                <span className="round-icon"><Icon name="courses" /></span>
                <span><strong>{stats.total_lessons - stats.completed_lessons}</strong> lessons to go</span>
                <Icon name="next" />
            </Link>

            <ActivityChart lessons={activity.lessons} quizzes={activity.quizzes} practice={practiceTimes} />

            <h2 className="section-title">My courses</h2>
            <div className="rail-courses">
                {courses.map(course => (
                    // --pct is a CSS variable: the darker part of the card is that wide
                    <Link key={course.id} className={`card card-progress ${courseTone(course.slug)}`}
                        style={{ "--pct": `${course.progress}%` }} to={`/courses/${course.id}`}>
                        <div className="card-top">
                            <CourseIcon slug={course.slug} />
                            <span>{course.completed_count} of {course.lesson_count} lessons</span>
                            <span className="badge">{course.progress}%</span>
                        </div>
                        <h3>{course.title}</h3>
                    </Link>
                ))}
            </div>
        </aside>
    );
}
