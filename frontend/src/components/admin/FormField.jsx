// Draws one field of an admin form. The description of the field decides which kind of box it is
export default function FormField({ field, value, onChange, courses }) {
    const id = `field-${field.name}`; // connects the label to its box
    // The same three props for every kind of box
    const box = { id, value, onChange: event => onChange(event.target.value) };

    if (field.checks) return <CheckRows field={field} checks={value} onChange={onChange} />;

    // The choices of a dropdown as [value, text] pairs
    let options = field.options && Object.entries(field.options);
    if (field.courses) options = courses.map(course => [course.id, course.title]);

    let control = <input type={field.number ? "number" : "text"} {...box} />; // {...box} passes on all three props
    if (options) control = <select {...box}>{options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select>;
    else if (field.code) control = <textarea className="code-input" rows="6" spellCheck="false" {...box} />;
    else if (field.rows) control = <textarea rows={field.rows} {...box} />;

    return (
        <>
            <label htmlFor={id}>{field.label}</label>
            {control}
            {field.hint && <small className="muted">{field.hint}</small>}
        </>
    );
}

// The list of checks of a challenge: each one has a text for the student and a test
function CheckRows({ field, checks, onChange }) {
    // Makes a new list in which only one part of one check is different
    const change = (index, name, text) =>
        onChange(checks.map((check, i) => i === index ? { ...check, [name]: text } : check));

    return (
        <>
            <span className="field-label">{field.label}</span>
            <small className="muted">{field.hint}</small>
            <div className="check-rows">
                {checks.map((check, index) => (
                    <div className="check-row" key={index}>
                        <input type="text" aria-label="What the student reads" placeholder="What the student reads" maxLength="200"
                            value={check.text} onChange={event => change(index, "text", event.target.value)} />
                        <textarea className="code-input" aria-label="Test" placeholder="Test" rows="2" spellCheck="false"
                            value={check.test} onChange={event => change(index, "test", event.target.value)} />
                        {/* filter() keeps every check except this one */}
                        <button type="button" className="btn btn-outline btn-sm"
                            onClick={() => onChange(checks.filter((_, i) => i !== index))}>Remove</button>
                    </div>
                ))}
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onChange([...checks, { text: "", test: "" }])}>Add a check</button>
        </>
    );
}
