import { useLayoutEffect, useRef } from "react";
import { highlight } from "../lib/highlight.js";
import { handleEditorKey } from "../lib/editorKeys.js";

// A small code editor. A textarea can't show colours, so we use two layers:
//   behind:   a <pre> with the coloured code
//   in front: a real <textarea> with see-through text, where you type
// Props: language = "html", "css" or "js"; onChange gets the new text; onRun = Ctrl + Enter;
//        inputRef gives the page access to the textarea
export default function CodeEditor({ id, label, language, value, onChange, onRun, inputRef, lineNumbers = false }) {
    const box = useRef(null);    // the textarea
    const layer = useRef(null);  // the coloured layer
    const gutter = useRef(null); // the line numbers

    // Keeps the layers at the same scroll place as the textarea
    function syncScroll() {
        layer.current.scrollTop = box.current.scrollTop;
        layer.current.scrollLeft = box.current.scrollLeft;
        if (gutter.current) gutter.current.scrollTop = box.current.scrollTop;
    }

    // After every change of the text, line the layers up again before the screen is drawn
    useLayoutEffect(syncScroll, [value]);

    function handleKeyDown(event) {
        // Ctrl + Enter (Cmd + Enter on a Mac) runs the code
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            onRun();
        } else {
            handleEditorKey(event); // Tab, Enter and brackets
        }
    }

    // "1\n2\n3": one number for each line
    const numbers = value.split("\n").map((_, index) => index + 1).join("\n");

    return (
        <div className={`code-wrap ${lineNumbers ? "has-lines" : ""}`}>
            {/* The coloured layer. The two extra lines keep both layers equally high at the end */}
            <pre className="code-layer" aria-hidden="true" ref={layer}>
                {highlight(value, language).map((piece, index) =>
                    piece.colour ? <span key={index} className={`tok-${piece.colour}`}>{piece.text}</span> : piece.text)}
                {"\n\n"}
            </pre>

            {/* ref: keep the textarea for ourselves, and hand it to the page if it asked for it */}
            <textarea id={id} aria-label={label} className="code-editor" spellCheck="false" autoComplete="off" autoCapitalize="off"
                ref={element => { box.current = element; if (inputRef) inputRef.current = element; }}
                value={value} onChange={event => onChange(event.target.value)}
                onKeyDown={handleKeyDown} onScroll={syncScroll} />

            {lineNumbers && <pre className="code-gutter" aria-hidden="true" ref={gutter}>{numbers + "\n\n"}</pre>}
        </div>
    );
}
