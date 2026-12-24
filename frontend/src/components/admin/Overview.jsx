import { useApi } from "../../hooks/useApi.js";

// The number tiles of the admin page
export default function Overview() {
    const { data, error } = useApi("/admin/stats");
    if (error) return <div className="alert alert-error">{error}</div>;
    if (!data) return <p className="muted">Loading...</p>;

    const { stats } = data;
    // [text, number]. ?? "–" shows a dash when a table does not exist (null)
    const cards = [
        ["Registered users", stats.users],
        ["Lessons", stats.lessons],
        ["Quiz questions", stats.exercises],
        ["Courses", stats.courses],
        ["Challenges", stats.challenges ?? "–"],
        ["Game levels", stats.game_levels ?? "–"],
        ["Templates", stats.templates ?? "–"],
        ["Lesson completions", stats.lesson_completions],
        ["Quiz attempts", stats.quiz_attempts]
    ];

    return (
        <div className="stats stats-3">
            {cards.map(([label, value]) => (
                <article className="stat" key={label}><strong>{value}</strong><span>{label}</span></article>
            ))}
        </div>
    );
}
