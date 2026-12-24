import { useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext.jsx";

// The code example of a lesson, with its live result
export default function LessonExample({ title, code }) {
    const navigate = useNavigate();
    const showToast = useToast();

    // Copies the code, like Ctrl + C
    async function copyCode() {
        try {
            await navigator.clipboard.writeText(code);
            showToast("Code copied to clipboard.");
        } catch {
            showToast("Could not copy. Select the code and copy it manually.", true);
        }
    }

    return (
        <div className="example-block">
            <div className="example-head">
                <span>Example</span>
                <div className="actions">
                    <button type="button" className="btn btn-ghost-dark btn-sm" onClick={copyCode}>Copy</button>
                    {/* state carries the code to the playground page */}
                    <button type="button" className="btn btn-mint btn-sm"
                        onClick={() => navigate("/playground", { state: { title, html: code } })}>Try it yourself</button>
                </div>
            </div>
            <pre className="example-code"><code>{code}</code></pre>
            <div className="example-output-label">Output</div>
            {/* An iframe is a page inside our page. srcDoc is its HTML.
                sandbox lets its scripts run, but keeps them away from Koderz */}
            <iframe className="example-output" title="Example output" sandbox="allow-scripts allow-modals" srcDoc={code} />
        </div>
    );
}
