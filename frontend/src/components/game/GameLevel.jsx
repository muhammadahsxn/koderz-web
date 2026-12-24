import { useEffect, useRef, useState } from "react";
import { useSaved } from "../../hooks/useSaved.js";
import { plural } from "../../lib/format.js";
import { typeText } from "../../lib/editorKeys.js";
import { countBlocks, starsFor } from "../../lib/gameEngine.js";
import { runProgram } from "../../lib/gameRunner.js";
import { createGarden, startOf } from "../../lib/garden.js";
import { beep } from "../../lib/sound.js";
import CodeEditor from "../CodeEditor.jsx";
import CommandList from "./CommandList.jsx";
import WinPanel from "./WinPanel.jsx";

// One level of the game: the garden on the left, the program on the right
export default function GameLevel({ level, number, isLast, onNext, onWin }) {
    const [code, setCode] = useSaved(`koderz-game-code-${level.id}`, level.starter); // remembered in this browser
    const [soundOn, setSoundOn] = useSaved("koderz-sound", true);
    const [status, setStatus] = useState({ text: "", type: "" }); // the message under the garden
    const [running, setRunning] = useState(false);                // is the bee flying?
    const [gardenIndex, setGardenIndex] = useState(0);            // which garden is shown
    const [win, setWin] = useState(null);                         // { blocks, stars } after solving

    const canvas = useRef(null);  // the drawing board on the page
    const garden = useRef(null);  // the functions from lib/garden.js
    const editor = useRef(null);  // the textarea

    // When the level opens: make the garden. When it closes: stop drawing
    useEffect(() => {
        garden.current = createGarden(canvas.current, level);
        return () => garden.current.destroy();
    }, [level]);

    // Shows garden number "index" with the bee at its start
    function showGarden(index) {
        garden.current.setGarden(index);
        setGardenIndex(index);
    }

    async function play() {
        const id = garden.current.newRun(); // also cancels a run that is still busy
        setWin(null);

        // Is there anything besides comments and spaces?
        const withoutComments = code.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "");
        if (!withoutComments.trim()) return setStatus({ text: "Write a command first, like forward(2);", type: "is-bad" });

        setRunning(true);
        setStatus({ text: "Flying...", type: "" });
        showGarden(0);

        // 1. Run the program safely. We get a list of steps for every garden
        const { results, error } = await runProgram(code, level.maps, startOf(level));
        if (!garden.current.isCurrentRun(id)) return; // stopped in the meantime

        // 2. Show the steps, garden after garden
        const problem = error || await showResults(results, id);
        if (!garden.current.isCurrentRun(id)) return;
        setRunning(false);
        if (problem) return setStatus({ text: problem, type: "is-bad" });

        // 3. No problem: solved!
        const blocks = countBlocks(code);
        const stars = starsFor(blocks, level.par);
        [523, 659, 784, 1047].forEach((note, index) => beep(note, 0.2, index * 0.1)); // a happy tune
        garden.current.celebrate();
        setStatus({ text: "Every flower is pollinated.", type: "is-good" });
        setWin({ blocks, stars });
        onWin(stars); // the page saves the stars
    }

    // Plays the steps of all gardens. Gives back what went wrong, or ""
    async function showResults(results, id) {
        for (let index = 0; index < results.length; index++) {
            showGarden(index);
            const { steps, endless, won, message } = results[index];
            // A loop that never ends: the first 40 steps are enough to see what happens
            const finished = await garden.current.playSteps(endless ? steps.slice(0, 40) : steps, id);
            if (!finished) return "";         // cancelled
            if (!won) return message;
            await garden.current.animate(400, id, () => {}); // a short pause before the next garden
        }
        return "";
    }

    function stop() {
        garden.current.newRun(); // cancels the flight
        setRunning(false);
        setStatus({ text: "", type: "" });
        showGarden(0);
    }

    function startOver() {
        stop();
        setWin(null);
        setCode(level.starter);
    }

    return (
        <div className="game-layout">
            <section aria-label="Garden">
                <div className="garden">
                    <canvas ref={canvas} role="img" aria-label={`Garden for level ${number}, ${level.title}. ${level.goal}`} />
                    {win && <WinPanel win={win} par={level.par} isLast={isLast} onNext={onNext}
                        onStay={() => { setWin(null); editor.current.focus(); }} />}
                </div>
                <div className="game-foot">
                    <p className={`game-status ${status.type}`} role="status">{status.text}</p>
                    {/* Some levels have more than one garden */}
                    {level.maps.length > 1 && <span className="tag">Garden {gardenIndex + 1} of {level.maps.length}</span>}
                </div>
            </section>

            <section className="game-side" aria-label="Your program">
                <div className="card-top"><span className="tag">{level.teaches}</span><span className="muted">Three stars: {level.par} blocks or fewer</span></div>
                <h2>{number}. {level.title}</h2>
                <p>{level.goal}</p>

                <div className="editor-panel tone-javascript">
                    <div className="editor-label"><label htmlFor="gameCode">Your program</label><span>{plural(countBlocks(code), "block")}</span></div>
                    <CodeEditor id="gameCode" language="js" value={code} onChange={setCode} onRun={play} inputRef={editor} />
                </div>

                <div className="card-actions">
                    <button type="button" className="btn btn-primary" onClick={running ? stop : play}>{running ? "Stop" : "Run"}</button>
                    <button type="button" className="btn btn-outline" onClick={startOver}>Start over</button>
                    <button type="button" className="btn btn-outline" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}>
                        {soundOn ? "Sound off" : "Sound on"}
                    </button>
                </div>

                {/* Clicking a command writes it at the cursor */}
                <CommandList onInsert={text => { editor.current.focus(); typeText(editor.current, text); }} />
            </section>
        </div>
    );
}
