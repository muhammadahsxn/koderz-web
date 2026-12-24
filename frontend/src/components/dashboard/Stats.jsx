// The four number tiles of the dashboard
export default function Stats({ stats }) {
    // [the big number, the small text under it]
    const items = [
        [`${stats.completed_lessons}/${stats.total_lessons}`, "lessons done"],
        [`${stats.overall_progress}%`, "of all courses"],
        [stats.quiz_attempts, "quizzes taken"],
        [stats.quiz_attempts ? `${stats.average_score}%` : "–", "average score"] // a dash when there is no quiz yet
    ];

    return (
        <div className="stats">
            {items.map(([value, label]) => (
                <div className="stat" key={label}><strong>{value}</strong><span>{label}</span></div>
            ))}
        </div>
    );
}
