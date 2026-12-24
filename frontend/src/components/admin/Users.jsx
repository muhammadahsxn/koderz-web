import { useApi } from "../../hooks/useApi.js";
import { formatDate } from "../../lib/format.js";

// The table with everyone who signed up
export default function Users() {
    const { data, error } = useApi("/admin/users");
    if (error) return <div className="alert alert-error">{error}</div>;
    if (!data) return <p className="muted">Loading...</p>;

    return (
        <div className="panel">
            <div className="panel-title"><h2>Registered users</h2><span className="muted">{data.users.length} total</span></div>
            <div className="table-wrap">
                <table className="data-table">
                    <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Lessons done</th><th>Quizzes</th><th>Avg score</th><th>Joined</th></tr></thead>
                    <tbody>
                        {/* One table row for each user */}
                        {data.users.map(user => (
                            <tr key={user.id}>
                                <td><strong>{user.full_name || "–"}</strong></td>
                                <td>{user.email}</td>
                                <td><span className={`tag ${user.role === "admin" ? "tag-admin" : ""}`}>{user.role}</span></td>
                                <td>{user.lessons_completed}</td>
                                <td>{user.quiz_attempts}</td>
                                {/* null = no quiz taken yet */}
                                <td>{user.average_score === null ? "–" : `${user.average_score}%`}</td>
                                <td>{formatDate(user.created_at)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
