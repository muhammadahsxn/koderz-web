// Runs a Beeline program safely. The student's code runs in a Web Worker (a second "thread"),
// inside a sandboxed iframe. So it can't touch Koderz, and a loop that never stops
// can't freeze the page: after 2 seconds we simply end the worker
import { simulateGarden } from "./gameEngine.js";

// The code of the worker: a copy of simulateGarden as text, used on every garden it receives
const WORKER_CODE = `const simulateGarden = ${simulateGarden.toString()};
onmessage = event => {
    const { code, maps, start } = event.data;
    postMessage(maps.map(map => simulateGarden(code, map, start)));
};`;

// The page inside the iframe. It starts a worker for every message we send,
// and sends the results (or an error) back
const RUNNER_PAGE = `<script>
const source = ${JSON.stringify(WORKER_CODE).replace(/</g, "\\u003c")};
let worker;
addEventListener("message", event => {
    if (event.source !== parent) return;
    worker?.terminate();
    worker = new Worker(URL.createObjectURL(new Blob([source], { type: "text/javascript" })));
    const { id } = event.data;
    const reply = data => { clearTimeout(timer); worker.terminate(); parent.postMessage({ source: "koderz-game", id, ...data }, "*"); };
    const timer = setTimeout(() => reply({ error: "Your loop never stops, so the bee never took off." }), 2000);
    worker.onmessage = message => reply({ results: message.data });
    worker.onerror = () => reply({ error: "The program could not start. Check it for typos." });
    worker.postMessage(event.data);
});
parent.postMessage({ source: "koderz-game", ready: true }, "*");
</script>`;

let runner = null; // the iframe and a Promise that is done when it is ready. Made only once

// Makes the hidden iframe the first time it is needed
function getRunner() {
    if (runner) return runner;
    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts");
    frame.hidden = true;
    frame.title = "Program runner";
    const ready = new Promise(resolve => {
        window.addEventListener("message", event => {
            if (event.source === frame.contentWindow && event.data?.ready) resolve();
        });
    });
    frame.srcdoc = RUNNER_PAGE;
    document.body.append(frame);
    runner = { frame, ready };
    return runner;
}

let runCounter = 0; // gives every run its own number

// Runs the code on all gardens (maps) of a level. Gives back { results } or { error }
export async function runProgram(code, maps, start) {
    const { frame, ready } = getRunner();
    await ready;
    const id = ++runCounter;
    return new Promise(resolve => {
        // Wait for the answer with OUR number
        const listen = event => {
            if (event.source !== frame.contentWindow || event.data?.id !== id) return;
            window.removeEventListener("message", listen);
            resolve(event.data);
        };
        window.addEventListener("message", listen);
        frame.contentWindow.postMessage({ id, code, maps, start }, "*");
    });
}
