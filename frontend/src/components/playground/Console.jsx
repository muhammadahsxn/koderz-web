import { useEffect, useRef } from "react";
import { useSaved } from "../../hooks/useSaved.js";

// The sign in front of a message
const SIGNS = { error: "✖ ", warn: "⚠ " };

// The console under the output: messages from console.log() and errors.
// logs = list of { level, text, line }
export default function Console({ logs, onClear, lineCount, onGoToLine }) {
    const [open, setOpen] = useSaved("koderz-playground-console", false); // remembered for next time
    const box = useRef(null);

    // The closed bar shows the last error, or else the newest message
    const lastError = logs.findLast(log => log.level === "error");
    const last = lastError || logs.at(-1); // at(-1) = the last item

    // Scroll to the newest message
    useEffect(() => {
        box.current.scrollTop = box.current.scrollHeight;
    }, [logs, open]);

    return (
        <div className={`console-panel ${open ? "open" : ""} ${lastError ? "has-error" : ""}`}>
            <div className="console-head">
                <button type="button" className="console-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
                    <span className="console-arrow" aria-hidden="true" />Console
                    {logs.length > 0 && <span className="console-count">{logs.length > 99 ? "99+" : logs.length}</span>}
                    <span className="console-last">{last?.text}</span>
                </button>
                <button type="button" onClick={onClear}>Clear</button>
            </div>
            <div id="consoleOutput" role="log" ref={box}>
                {logs.length === 0 && <div className="log-line log-empty">Messages from console.log() and errors appear here.</div>}
                {logs.map((log, index) => (
                    <div key={index} className={`log-line log-${log.level}`}>
                        {SIGNS[log.level] || "› "}{log.text}{" "}
                        {/* An error in the JS editor gets a button that jumps to its line */}
                        {log.line >= 1 && log.line <= lineCount &&
                            <button type="button" onClick={() => onGoToLine(log.line)}>JS line {log.line}</button>}
                    </div>
                ))}
            </div>
        </div>
    );
}
