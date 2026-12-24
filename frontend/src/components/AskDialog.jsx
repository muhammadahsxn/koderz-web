import { useEffect, useRef, useState } from "react";

// A pop-up that asks something. The page shows it only while it needs an answer:
//   {asking && <AskDialog title="Delete this?" confirmLabel="Delete" danger onAnswer={answer => ...} />}
// onAnswer gets null when the person cancelled. With startValue there is a text box,
// and onAnswer gets the typed text
export default function AskDialog({ title, text, confirmLabel, danger = false, startValue, onAnswer }) {
    const box = useRef(null);                                // the real <dialog>
    const [value, setValue] = useState(startValue || "");    // what is typed
    const [error, setError] = useState("");
    const hasInput = startValue !== undefined;               // ask for a text, or only yes / no?

    // showModal() opens the dialog on top of the page and makes the rest dark
    useEffect(() => {
        const dialog = box.current;
        dialog.showModal();
        dialog.querySelector("input")?.select(); // select the text, so you can type over it
        return () => dialog.close();
    }, []);

    function handleSubmit(event) {
        event.preventDefault(); // stop the browser's own form reload
        if (hasInput && !value.trim()) return setError("Type a name first.");
        onAnswer(value.trim()); // "" for a yes / no question, which is still not null
    }

    return (
        // onCancel = the Esc key. A click on the dark area hits the dialog itself, not something inside it
        <dialog className="ask-dialog" aria-labelledby="askTitle" ref={box} onCancel={() => onAnswer(null)}
            onMouseDown={event => { if (event.target === box.current) onAnswer(null); }}>
            <form onSubmit={handleSubmit} noValidate>
                <h2 id="askTitle">{title}</h2>
                {text && <p>{text}</p>}
                {hasInput && (
                    <>
                        <input type="text" aria-labelledby="askTitle" autoComplete="off" maxLength="60"
                            value={value} onChange={event => setValue(event.target.value)} />
                        <p className="form-status is-error" role="status">{error}</p>
                    </>
                )}
                <div className="card-actions">
                    <button type="button" className="btn btn-outline" onClick={() => onAnswer(null)}>Cancel</button>
                    <button type="submit" className={`btn ${danger ? "btn-danger" : "btn-primary"}`}>{confirmLabel}</button>
                </div>
            </form>
        </dialog>
    );
}
