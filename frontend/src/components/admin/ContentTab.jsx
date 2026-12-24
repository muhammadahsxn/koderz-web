import { useState } from "react";
import { api } from "../../lib/api.js";
import { useApi } from "../../hooks/useApi.js";
import { useToast } from "../../context/ToastContext.jsx";
import AskDialog from "../AskDialog.jsx";
import ContentForm from "./ContentForm.jsx";
import ContentTable from "./ContentTable.jsx";

// One admin tab: the table on the left, the form on the right.
// "kind" is a description from lib/adminContent.js (lessons, quiz questions, ...)
export default function ContentTab({ kind }) {
    const showToast = useToast();
    const [courseId, setCourseId] = useState("");       // the course filter, "" = all
    const [editing, setEditing] = useState(null);       // the item in the form, null = a new one
    const [formNumber, setFormNumber] = useState(0);    // goes up when we want an empty form
    const [toDelete, setToDelete] = useState(null);     // the item we ask "Delete?" about
    const [message, setMessage] = useState("");         // the answer of the server after saving

    // The list of this kind, and the courses for the dropdowns
    const { data, error, reload } = useApi(`${kind.path}${courseId ? `?course_id=${courseId}` : ""}`);
    const { data: courseData } = useApi("/courses");
    const items = data?.[kind.list]; // for example data.lessons
    const courses = courseData?.courses;

    // Opens an item in the form, or an empty form (null)
    function openForm(item) {
        setEditing(item);
        setFormNumber(formNumber + 1);
        setMessage("");
    }

    // After saving: empty form, new table, and the message of the server
    function handleSaved(text) {
        openForm(null);
        setMessage(text);
        reload();
    }

    // Runs when the "Delete?" pop-up is answered. null = cancelled
    async function handleDelete(answer) {
        const item = toDelete;
        setToDelete(null);
        if (answer === null) return;
        try {
            const result = await api(`${kind.path}/${item.id}`, { method: "DELETE" });
            showToast(result.message);
            if (editing?.id === item.id) openForm(null); // it was open in the form
            reload();
        } catch (error) {
            showToast(error.message, true);
        }
    }

    // The next free place in the list: the highest number + 10
    const nextOrder = Math.max(0, ...(items || []).map(item => item.sort_order || 0)) + 10;

    return (
        <div className="admin-grid">
            <div className="panel">
                <div className="panel-title">
                    <h2>{kind.title}</h2>
                    {/* Lessons and questions belong to a course, so they can be filtered */}
                    {kind.filterByCourse ? (
                        <div className="filter-bar">
                            <label htmlFor="courseFilter" className="muted">Course</label>
                            <select id="courseFilter" value={courseId} onChange={event => setCourseId(event.target.value)}>
                                <option value="">All courses</option>
                                {courses?.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}
                            </select>
                        </div>
                    ) : <span className="muted">{items && `${items.length} total`}</span>}
                </div>
                {error && <div className="alert alert-error">{error}</div>}
                {!items && !error && <p className="muted">Loading...</p>}
                {items && <ContentTable kind={kind} items={items} onEdit={openForm} onDelete={setToDelete} />}
            </div>

            {/* Wait for both lists, because the form needs them for its start values.
                A new key makes a new form, filled with the right item */}
            <div className="panel admin-form">
                {items && courses && <ContentForm key={formNumber} kind={kind} item={editing} courses={courses}
                    nextOrder={nextOrder} onSaved={handleSaved} onCancel={() => openForm(null)} />}
                <p className="form-status is-success" role="status">{message}</p>
            </div>

            {toDelete && <AskDialog title={`Delete this ${kind.one}?`} confirmLabel="Delete" danger onAnswer={handleDelete}
                text={`"${toDelete.title || toDelete.name || toDelete.question}" ${kind.deleteText || ""}`} />}
        </div>
    );
}
