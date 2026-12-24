import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useApi } from "../hooks/useApi.js";
import { usePractice } from "../hooks/usePractice.js";
import { useSaved } from "../hooks/useSaved.js";
import { useTitle } from "../hooks/useTitle.js";
import { courseTone } from "../lib/courses.js";
import { DIFFICULTY, LANGUAGES } from "../lib/challenges.js";
import { buildChallengePage } from "../lib/challengeRunner.js";
import CodeEditor from "../components/CodeEditor.jsx";
import Loading from "../components/Loading.jsx";
import ErrorPage from "../components/ErrorPage.jsx";

// Loads the challenge from the address, like /challenges/4
export default function Challenge() {
    const { id } = useParams();
    const { data, error } = useApi(`/content/challenges/${id}`);
    const { practice, saveStars } = usePractice();
    useTitle(data?.challenge.title || "Challenge");

    if (error) return <ErrorPage message={error}><p><Link className="btn btn-outline" to="/challenges">All challenges</Link></p></ErrorPage>;
    if (!data || !practice) return <Loading />;
    // key: the next challenge gets a fresh ChallengeView, so its state starts again
    return <ChallengeView key={data.challenge.id} challenge={data.challenge} nextId={data.next_id}
        onSolved={() => saveStars(`challenge-${data.challenge.id}`, data.challenge.difficulty)} />;
}

// The task on the left, the editor and the preview on the right
function ChallengeView({ challenge, nextId, onSolved }) {
    const { name, slug } = LANGUAGES[challenge.language];
    const isJs = challenge.language === "js";
    const [code, setCode] = useSaved(`koderz-challenge-${challenge.id}`, challenge.starter); // remembered in this browser
    const [results, setResults] = useState([]);   // one true/false for each check, empty before the first try
    const [status, setStatus] = useState({ text: "", isError: false });
    const frame = useRef(null);         // the preview iframe
    const runId = useRef(0);            // the number of the last run, to ignore old answers
    const previewTimer = useRef(null);
    const giveUpTimer = useRef(null);

    const solved = results.length > 0 && results.every(Boolean); // every check is true

    // Shows the code without checking it
    const preview = text => { frame.current.srcdoc = buildChallengePage(challenge, text, null); };

    // First preview. JavaScript only runs when asked, so there we show the page without the code
    useEffect(() => {
        preview(isJs ? "" : code);
        return () => { clearTimeout(previewTimer.current); clearTimeout(giveUpTimer.current); }; // cleanup
        // Only once, when the challenge opens:
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Runs after every letter that is typed. The preview waits for a pause of 0.4 seconds
    function changeCode(text) {
        setCode(text);
        clearTimeout(previewTimer.current);
        if (!isJs) previewTimer.current = setTimeout(() => preview(text), 400);
    }

    // Loads the page again, now with the checks inside it
    function check() {
        clearTimeout(previewTimer.current);
        clearTimeout(giveUpTimer.current);
        runId.current++;
        setStatus({ text: "Checking...", isError: false });
        frame.current.srcdoc = buildChallengePage(challenge, code, runId.current);
        // No answer after 4 seconds? Then the code is probably stuck
        giveUpTimer.current = setTimeout(() =>
            setStatus({ text: "The checks did not finish. Does your code have a loop that never stops?", isError: true }), 4000);
    }

    function startOver() {
        changeCode(challenge.starter);
        setResults([]);
        setStatus({ text: "", isError: false });
        preview(isJs ? "" : challenge.starter);
    }

    // The iframe sends the results back with postMessage
    useEffect(() => {
        function listen(event) {
            // Only accept the answer of the last run, from OUR iframe
            if (event.source !== frame.current?.contentWindow || event.data?.source !== "koderz-checks" || event.data.runId !== runId.current) return;
            clearTimeout(giveUpTimer.current);
            const newResults = challenge.checks.map((_, index) => event.data.results[index] === true);
            setResults(newResults);

            const passed = newResults.filter(Boolean).length;
            if (passed === newResults.length) {
                setStatus({ text: "Solved! Every check passes.", isError: false });
                onSolved(); // saves the stars
            } else {
                // Also show the error of the student's code, if there was one
                const error = event.data.error ? ` ${String(event.data.error).slice(0, 200)}` : "";
                setStatus({ text: `${passed} of ${newResults.length} checks pass.${error}`, isError: true });
            }
        }
        window.addEventListener("message", listen);
        return () => window.removeEventListener("message", listen); // cleanup
    }, [challenge, onSolved]);

    return (
        <main className="main">
            <p className="breadcrumb"><Link to="/challenges">Challenges</Link> / {challenge.title}</p>
            <div className={`challenge-layout ${courseTone(slug)}`}>
                <section>
                    <div className="card-top"><span className="tag">{name}</span><span className="tag">{DIFFICULTY[challenge.difficulty]}</span></div>
                    <h1>{challenge.title}</h1>
                    <p className="challenge-task">{challenge.task}</p>
                    {/* <details> is a box that opens when you click it */}
                    {challenge.page_html && <details className="disclosure"><summary>See the page's HTML</summary><pre className="example-code">{challenge.page_html}</pre></details>}
                    {challenge.hint && <details className="disclosure"><summary>Show a hint</summary><p>{challenge.hint}</p></details>}

                    <h2 className="section-title">Checks</h2>
                    <ul className="checks">
                        {challenge.checks.map((item, index) => {
                            const tested = results.length > 0; // was the code checked yet?
                            return (
                                <li key={index} className={tested ? (results[index] ? "passed" : "failed") : ""}>
                                    <span className="check-dot">{tested && (results[index] ? "✓" : "✗")}</span><span>{item.text}</span>
                                </li>
                            );
                        })}
                    </ul>
                    <p className={`form-status ${status.isError ? "is-error" : "is-success"}`} role="status">{status.text}</p>
                    {solved && (
                        <div className="card-actions">
                            {nextId && <Link className="btn btn-mint" to={`/challenges/${nextId}`}>Next challenge</Link>}
                            <Link className="btn btn-outline" to="/challenges">All challenges</Link>
                        </div>
                    )}
                </section>

                <section className="challenge-work">
                    <div className={`editor-panel ${courseTone(slug)}`}>
                        <label className="editor-label" htmlFor="challengeCode">Your {name}</label>
                        <CodeEditor id="challengeCode" language={challenge.language} value={code} onChange={changeCode} onRun={check} />
                    </div>
                    <div className="card-actions">
                        <button type="button" className="btn btn-primary" onClick={check}>Check my code</button>
                        <button type="button" className="btn btn-outline" onClick={startOver}>Start over</button>
                    </div>
                    <div className="output-wrap">
                        <div className="output-head">Preview</div>
                        {/* sandbox: the student's code can run, but it can't touch our page */}
                        <iframe id="challengeFrame" title="Preview of your code" sandbox="allow-scripts" ref={frame} />
                    </div>
                </section>
            </div>
        </main>
    );
}
