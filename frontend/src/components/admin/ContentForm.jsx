import { useState } from "react";
import { api } from "../../lib/api.js";
import { itemToForm, formToItem } from "../../lib/adminContent.js";
import AskDialog from "../AskDialog.jsx";
import FormField from "./FormField.jsx";

// The form to add or edit one item. item = null means: add a new one
export default function ContentForm({ kind, item, courses, nextOrder, onSaved, onCancel }) {
    const [values, setValues] = useState(() => itemToForm(kind, item || {}, courses, nextOrder)); // all boxes in one object
    const [status, setStatus] = useState({ text: "", isError: false });
    const [busy, setBusy] = useState(false);
    const [problem, setProblem] = useState(""); // what the test found; shows the "Save it anyway?" pop-up

    // Sends the item to the backend. PUT = change an old one, POST = add a new one
    async function save() {
        setBusy(true);
        setStatus({ text: "Saving...", isError: false });
        try {
            const result = await api(item ? `${kind.path}/${item.id}` : kind.path, {
                method: item ? "PUT" : "POST",
                body: formToItem(kind, values)
            });
            onSaved(result.message);
        } catch (error) {
            // The backend checks every field and says what is wrong
            setStatus({ text: error.message, isError: true });
            setBusy(false);
        }
    }

    // Runs the solution of a challenge or level. Gives back what is wrong, or ""
    async function findProblem() {
        const newItem = formToItem(kind, values);
        if (!kind.test || !newItem.solution.trim()) return ""; // nothing to test
        return kind.test(newItem);
    }

    async function handleSubmit(event) {
        event.preventDefault(); // stop the browser's own form reload
        setBusy(true);
        const found = await findProblem();
        setBusy(false);
        if (found) setProblem(found); // ask first
        else save();
    }

    // The Test button: only test, don't save
    async function handleTest() {
        if (!values.solution.trim()) return setStatus({ text: "Write a solution first. The test runs it.", isError: true });
        setStatus({ text: "Testing...", isError: false });
        const found = await findProblem();
        setStatus({ text: found || "The solution works, and the starter code does not solve it yet.", isError: Boolean(found) });
    }

    return (
        <>
            <div className="panel-title">
                <h2>{item ? "Edit" : "Add"} {kind.one}</h2>
                {item && <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>Cancel edit</button>}
            </div>

            <form className="form-grid" onSubmit={handleSubmit} noValidate>
                {/* One FormField for every field in the description */}
                {kind.fields.map(field => (
                    <FormField key={field.name} field={field} courses={courses} value={values[field.name]}
                        onChange={value => setValues({ ...values, [field.name]: value })} />
                ))}
                <div className="card-actions">
                    <button type="submit" className="btn btn-primary" disabled={busy}>{item ? "Save changes" : `Add ${kind.one}`}</button>
                    {kind.test && <button type="button" className="btn btn-outline" onClick={handleTest}>Test</button>}
                </div>
            </form>
            <p className={`form-status ${status.isError ? "is-error" : "is-success"}`} role="status">{status.text}</p>

            {problem && <AskDialog title="Save it anyway?" text={problem} confirmLabel="Save anyway" onAnswer={answer => {
                setProblem("");
                if (answer === null) setStatus({ text: problem, isError: true }); // cancelled
                else save();
            }} />}
        </>
    );
}
