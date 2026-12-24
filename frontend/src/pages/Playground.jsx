import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useApi } from "../hooks/useApi.js";
import { useIsPhone } from "../hooks/useIsPhone.js";
import { useSaved } from "../hooks/useSaved.js";
import { useTitle } from "../hooks/useTitle.js";
import { useToast } from "../context/ToastContext.jsx";
import { buildPage, downloadPage } from "../lib/preview.js";
import AskDialog from "../components/AskDialog.jsx";
import CodeWindow from "../components/playground/CodeWindow.jsx";
import Console from "../components/playground/Console.jsx";
import ProjectsDialog from "../components/playground/ProjectsDialog.jsx";
import Splitter from "../components/playground/Splitter.jsx";

// Keeps only the three code texts of an object, with "" for a missing one
const onlyCode = item => ({ html: item.html || "", css: item.css || "", js: item.js || "" });
const EMPTY = { html: "", css: "", js: "" };

// The playground. We glue the three code boxes into one HTML page and load that page
// into an <iframe>. The code is never sent to the server
export default function Playground() {
    useTitle("Code playground");
    const showToast = useToast();
    const navigate = useNavigate();
    const isPhone = useIsPhone();
    const lesson = useLocation().state;          // { title, html } when "Try it yourself" was clicked in a lesson

    // Things we remember in this browser
    const [savedCode, setSavedCode] = useSaved("koderz-playground", null);       // null = never typed anything
    const [openedCode, setOpenedCode] = useSaved("koderz-playground-base", null); // the code as it was opened
    const [projects, setProjects] = useSaved("koderz-projects", []);
    const [tab, setTab] = useSaved("koderz-playground-tab", "html");
    const [textSize, setTextSize] = useSaved("koderz-playground-size", 15);
    const [split, setSplit] = useSaved("koderz-playground-split", 50);
    const [autoRun, setAutoRun] = useSaved("koderz-playground-autorun", false);

    // Things we only need while the page is open
    const [projectId, setProjectId] = useState(null);         // which saved project is open
    const [logs, setLogs] = useState([]);                     // the messages in the console
    const [showProjects, setShowProjects] = useState(false);  // is the projects pop-up open?
    const [askName, setAskName] = useState(false);            // is the "Name this project" pop-up open?
    const [showOutput, setShowOutput] = useState(false);      // phones: is the Output tab open?
    const [lessonTitle] = useState(lesson?.title);

    // Direct access to real elements of the page, and values that need no redraw
    const frame = useRef(null);
    const body = useRef(null);
    const htmlBox = useRef(null), cssBox = useRef(null), jsBox = useRef(null);
    const boxes = { html: htmlBox, css: cssBox, js: jsBox };
    const jsStartLine = useRef(0);   // where the student's JavaScript starts in the finished page
    const lastRun = useRef("");      // the code in the visible output
    const timer = useRef(null);      // the auto-run timer

    // Templates from the database. A new visitor starts with the first one
    const { data: templateData, error: templateError } = useApi("/content/templates");
    const templates = templateData?.templates || [];
    const code = savedCode || (templates[0] ? onlyCode(templates[0]) : EMPTY);
    const ready = Boolean(lesson || savedCode || templateData || templateError); // do we know which code to show?

    const view = isPhone && showOutput ? "output" : tab; // the tab that is open now

    // ---------- Running ----------

    // Puts the finished page into the iframe
    function run(newCode, visible = !isPhone || showOutput) {
        clearTimeout(timer.current);
        lastRun.current = visible ? JSON.stringify(newCode) : ""; // a run that nobody sees does not count
        setLogs([]);
        const result = buildPage(newCode);
        jsStartLine.current = result.jsStartLine;
        frame.current.srcdoc = result.page;
    }

    // The Run button: a phone also switches to the Output tab
    function runAndShow() {
        setShowOutput(true);
        run(code, true);
    }

    // Runs after every letter that is typed
    function changeCode(language, text) {
        const newCode = { ...code, [language]: text }; // copy the code, replace one of the three
        setSavedCode(newCode);
        clearTimeout(timer.current);
        // Auto-run: wait until the student stops typing for 0.6 seconds
        if (autoRun) timer.current = setTimeout(() => run(newCode), 600);
    }

    // ---------- Opening and saving ----------

    // Adds a project, or replaces the one with the same id
    const storeProject = project => setProjects(old => [project, ...old.filter(item => item.id !== project.id)]);

    // Opens other code. Changed code that was not saved goes to "My projects" first
    function openCode(item, id = null) {
        const changed = savedCode && JSON.stringify(savedCode) !== JSON.stringify(openedCode);
        if (changed && Object.values(savedCode).some(text => text.trim())) {
            storeProject({ id: "unsaved", name: "Unsaved code", ...savedCode, updated: Date.now() });
            showToast("Your last code is in My projects, under Unsaved code.");
        }
        const newCode = onlyCode(item);
        setSavedCode(newCode);
        setOpenedCode(newCode);
        setProjectId(id === "unsaved" ? null : id);
        setShowProjects(false);
        setShowOutput(false);
        if (!newCode[tab].trim()) setTab("html"); // don't leave someone looking at an empty tab
        run(newCode, !isPhone);
    }

    const currentProject = projects.find(item => item.id === projectId);

    // Runs when the "Name this project" pop-up is answered. null = cancelled
    function saveProject(name) {
        setAskName(false);
        if (name === null) return;
        // The same name updates the project, a new name makes a copy
        const id = currentProject?.name === name ? currentProject.id : `p${Date.now()}`;
        storeProject({ id, name, ...code, updated: Date.now() });
        setProjectId(id);
        setSavedCode(code);
        setOpenedCode(code);
        showToast(`Saved "${name}" in this browser.`);
    }

    function deleteProject(id) {
        setProjects(projects.filter(item => item.id !== id));
        if (projectId === id) setProjectId(null);
    }

    // Reset opens the first template again
    function reset() {
        if (templates.length) openCode(templates[0]);
        else showToast(templateError || "The templates are still loading.", true);
    }

    // ---------- Tabs ----------

    function openTab(name) {
        setShowOutput(name === "output");
        if (name === "output") {
            if (lastRun.current !== JSON.stringify(code)) run(code, true); // the output is old: run again
            return;
        }
        setTab(name);
        // Focus after the redraw. Not on a phone, because that opens the keyboard
        if (!isPhone) setTimeout(() => boxes[name].current.focus());
    }

    // Jumps to a line of the JavaScript editor (from an error in the console)
    function goToLine(number) {
        setShowOutput(false);
        setTab("js");
        setTimeout(() => { // wait until the tab is visible
            const editor = jsBox.current;
            const lines = editor.value.split("\n");
            // Where the line starts = all letters of the lines before it (+1 for each new-line sign)
            const start = lines.slice(0, number - 1).reduce((total, line) => total + line.length + 1, 0);
            editor.focus();
            editor.setSelectionRange(start, start + lines[number - 1].length); // select the whole line
            editor.scrollTop = (number - 1) * parseFloat(getComputedStyle(editor).lineHeight) - editor.clientHeight / 2;
        });
    }

    // ---------- Effects ----------

    // When we know which code to show, run it once
    useEffect(() => {
        if (!ready) return;
        if (lesson) {
            // code from a lesson goes first
            // eslint-disable-next-line react-hooks/set-state-in-effect
            openCode(lesson);
            navigate("/playground", { replace: true, state: null }); // forget it, so a refresh keeps your changes
        } else {
            run(code);
        }
        // Only when "ready" changes, not after every letter that is typed:
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ready]);

    // Listen to the messages that the page in the iframe sends (see lib/preview.js)
    useEffect(() => {
        function listen(event) {
            // Only accept messages from OUR iframe
            if (event.source !== frame.current?.contentWindow || event.data?.source !== "koderz-preview") return;
            const { level, text, line } = event.data;
            const log = {
                level: ["info", "warn", "error"].includes(level) ? level : "log",
                text: String(text).slice(0, 2000),                          // never more than 2000 letters
                line: line ? line - jsStartLine.current + 1 : 0             // line in the page -> line in the editor
            };
            setLogs(old => [...old, log].slice(-500)); // keep the newest 500
        }
        window.addEventListener("message", listen);
        return () => window.removeEventListener("message", listen); // cleanup when the page is closed
    }, []);

    // Ctrl + S saves the project instead of the web page
    useEffect(() => {
        function handleKey(event) {
            if (event.key.toLowerCase() !== "s" || !(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey) return;
            event.preventDefault();
            if (!document.querySelector("dialog[open]")) setAskName(true); // not when a pop-up is already open
        }
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, []);

    return (
        <main className="main playground-main">
            <div className="playground-toolbar">
                <div className="playground-title">
                    <h1>Playground</h1>
                    <p>{lessonTitle
                        ? `Experimenting with: ${lessonTitle}. Change anything and press Run.`
                        : "Write HTML, CSS and JavaScript, then press Run (Ctrl + Enter)."}</p>
                </div>
                <div className="actions">
                    <button type="button" className="btn btn-mint btn-sm" onClick={() => setShowProjects(true)}>Templates and projects</button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setAskName(true)}>Save</button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => downloadPage(currentProject?.name || "koderz-project", code)}>Download</button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={reset}>Reset</button>
                    <label className="autorun">
                        <input type="checkbox" checked={autoRun} onChange={event => {
                            setAutoRun(event.target.checked);
                            if (event.target.checked) run(code);
                        }} /> Auto-run
                    </label>
                </div>
                <button type="button" id="runButton" className="btn btn-primary" onClick={runAndShow}>Run</button>
            </div>

            {/* The two CSS variables set the width of the code side and the text size */}
            <div className="playground-body" ref={body} data-view={view === "output" ? "output" : "code"}
                style={{ "--split": `${split}%`, "--code-size": `${textSize}px` }}>

                <CodeWindow code={code} onChange={changeCode} onRun={runAndShow} view={view} onOpenTab={openTab}
                    textSize={textSize} setTextSize={setTextSize} boxes={boxes} />

                <Splitter split={split} setSplit={setSplit} bodyRef={body} />

                <section className="output-side" aria-label="Output">
                    <div className="output-wrap">
                        <div className="output-head">
                            <span>Output</span>
                            <button type="button" onClick={() => frame.current.requestFullscreen()
                                .catch(() => showToast("Full screen is not available here.", true))}>Full screen</button>
                        </div>
                        {/* sandbox="allow-scripts" WITHOUT allow-same-origin: the student's code can run,
                            but it can't reach our cookies, our localStorage or our pages */}
                        <iframe id="previewFrame" title="Code output" sandbox="allow-scripts allow-modals" ref={frame} />
                    </div>
                    <Console logs={logs} onClear={() => setLogs([])} lineCount={code.js.split("\n").length} onGoToLine={goToLine} />
                </section>
            </div>

            {/* The two pop-ups exist only while they are open */}
            {showProjects && <ProjectsDialog templates={templates} templateError={templateError} projects={projects}
                onOpen={openCode} onDelete={deleteProject} onClose={() => setShowProjects(false)} />}
            {askName && <AskDialog title="Name this project" confirmLabel="Save"
                startValue={currentProject?.name || "My project"} onAnswer={saveProject} />}
        </main>
    );
}
