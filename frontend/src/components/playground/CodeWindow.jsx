import CodeEditor from "../CodeEditor.jsx";

// The tabs: [name in the code, colour, text on the button]
const TABS = [["html", "html", "HTML"], ["css", "css", "CSS"], ["js", "javascript", "JS"]];

// The left side of the playground: tabs, text size and the three editors.
// view = the open tab: "html", "css", "js", or "output" (phones only)
export default function CodeWindow({ code, onChange, onRun, view, onOpenTab, textSize, setTextSize, boxes }) {
    return (
        <section className="code-window" aria-label="Code editors">
            <div className="code-bar">
                <div className="editor-tabs" role="tablist" aria-label="Choose what to edit">
                    {/* has-code shows a small dot on a tab that is not empty */}
                    {TABS.map(([tab, tone, text]) => (
                        <button type="button" role="tab" key={tab} aria-selected={view === tab} onClick={() => onOpenTab(tab)}
                            className={`tone-${tone} ${view === tab ? "active" : ""} ${code[tab].trim() ? "has-code" : ""}`}>
                            {text}<span className="tab-dot" aria-hidden="true" />
                        </button>
                    ))}
                    {/* The CSS shows this fourth tab only on phones */}
                    <button type="button" role="tab" aria-selected={view === "output"} onClick={() => onOpenTab("output")}
                        className={`output-tab tone-other ${view === "output" ? "active" : ""}`}>Output</button>
                </div>
                {/* Text size from 12 to 24 pixels */}
                <div className="text-size" role="group" aria-label="Text size">
                    <button type="button" aria-label="Smaller text" disabled={textSize <= 12} onClick={() => setTextSize(textSize - 1)}>A−</button>
                    <button type="button" aria-label="Larger text" disabled={textSize >= 24} onClick={() => setTextSize(textSize + 1)}>A+</button>
                </div>
            </div>

            {/* All three editors exist; the class "active" shows only one */}
            {TABS.map(([tab, tone, text]) => (
                <div key={tab} role="tabpanel" className={`editor-panel tone-${tone} ${view === tab ? "active" : ""}`}>
                    <CodeEditor language={tab} label={`${text} code`} lineNumbers inputRef={boxes[tab]}
                        value={code[tab]} onChange={text => onChange(tab, text)} onRun={onRun} />
                </div>
            ))}
        </section>
    );
}
