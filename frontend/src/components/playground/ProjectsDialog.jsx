import { useEffect, useRef, useState } from "react";
import { formatDate } from "../../lib/format.js";
import AskDialog from "../AskDialog.jsx";

// The pop-up with the templates and the saved projects
export default function ProjectsDialog({ templates, templateError, projects, onOpen, onDelete, onClose }) {
    const box = useRef(null);
    const [toDelete, setToDelete] = useState(null); // the project we ask "Delete?" about

    // showModal() opens the dialog on top of the page
    useEffect(() => {
        const dialog = box.current;
        dialog.showModal();
        return () => dialog.close();
    }, []);

    return (
        <>
            {/* Esc and a click on the dark area close it */}
            <dialog className="projects-dialog" aria-labelledby="projectsTitle" ref={box} onCancel={onClose}
                onClick={event => { if (event.target === box.current) onClose(); }}>
                <div className="panel-title">
                    <h2 id="projectsTitle">Start from a template</h2>
                    <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>Close</button>
                </div>

                {/* The templates come from the database (table playground_templates) */}
                {templateError && <div className="alert alert-error">{templateError}</div>}
                <div className="template-grid">
                    {templates.map(template => (
                        <button type="button" key={template.id} className={`card tone-${template.tone}`} onClick={() => onOpen(template)}>
                            <strong>{template.name}</strong><span>{template.about}</span>
                        </button>
                    ))}
                </div>

                {/* The projects are saved in this browser only */}
                <h2 className="section-title">My projects</h2>
                {projects.length === 0 && <p className="muted">Nothing saved yet. Press Save to keep your code here, in this browser.</p>}
                {projects.map(project => (
                    <div className="quiz-result" key={project.id}>
                        <div><strong>{project.name}</strong><small>{formatDate(project.updated)}</small></div>
                        <div className="card-actions">
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpen(project, project.id)}>Open</button>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => setToDelete(project)}>Delete</button>
                        </div>
                    </div>
                ))}
            </dialog>

            {toDelete && (
                <AskDialog title={`Delete "${toDelete.name}"?`} text="You can't get it back." confirmLabel="Delete" danger
                    onAnswer={answer => {
                        if (answer !== null) onDelete(toDelete.id); // null = cancelled
                        setToDelete(null);
                    }} />
            )}
        </>
    );
}
