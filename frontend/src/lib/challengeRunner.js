// Builds the page that shows a challenge and runs its checks.
// A check looks like { text, test }. "test" is JavaScript from our database, for example
//   document.querySelectorAll("h1").length === 1
// and the check passes when the answer is true. Everything runs inside a sandboxed iframe.

// One HTML page with the fixed parts, the student's code and (when runId is not null) the checks
export function buildChallengePage(challenge, code, runId) {
    // The student writes only ONE language; the other parts come from the challenge
    const html = challenge.language === "html" ? code : challenge.page_html;
    const css = challenge.language === "css" ? code.replace(/<\/style/gi, "<\\/style") : "";
    const js = challenge.language === "js" ? code.replace(/<\/script/gi, "<\\/script") : "";
    // The tests as a text that is safe inside a <script> (\u003c is another way to write <)
    const tests = JSON.stringify(challenge.checks.map(check => check.test)).replace(/</g, "\\u003c");

    // This script goes into the page. After loading it runs every test and
    // sends a list like [true, false, true] to our own page with postMessage
    const checks = runId === null ? "" : `<script>
addEventListener("error", event => { window.koderzError ??= event.message; });
addEventListener("load", function run(event, tries = 40) {
    // A new frame can be loaded before it has a size, and then every element measures 0
    if (!document.documentElement.offsetWidth && tries) return setTimeout(run, 25, event, tries - 1);
    // A test is one expression, or several lines that end in "return"
    const prepare = test => {
        try { return new Function("return (" + test + "\\n);"); } catch { return new Function(test); }
    };
    const results = ${tests}.map(test => {
        try { return Boolean(prepare(test)()); } catch (error) { return false; }
    });
    parent.postMessage({ source: "koderz-checks", runId: ${runId}, results, error: window.koderzError }, "*");
});
</script>`;

    // The checks stand first, so broken student HTML can't swallow them
    return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">${checks}
<style>body { font-family: Arial, sans-serif; padding: 16px; color: #14121a; }</style>
</head><body>${html}<style>${css}</style>${js ? `<script>${js}</script>` : ""}</body></html>`;
}

// Runs the checks out of sight, for the "Test" button of the admin page.
// Gives back one true or false for each check
export function runChallengeChecks(challenge, code) {
    return new Promise(resolve => {
        const frame = document.createElement("iframe");
        frame.setAttribute("sandbox", "allow-scripts");
        frame.title = "Check runner";
        // Off the screen, not hidden: the CSS checks need real sizes
        frame.style.cssText = "position:fixed;left:-9999px;top:0;width:800px;height:600px;border:0";

        // Clean everything up and hand over the results. A missing result counts as false
        const finish = results => {
            clearTimeout(timer);
            window.removeEventListener("message", listen);
            frame.remove();
            resolve(challenge.checks.map((_, index) => results[index] === true));
        };
        // Wait for the message of our own iframe
        const listen = event => {
            if (event.source === frame.contentWindow && event.data?.source === "koderz-checks") finish(event.data.results);
        };
        // No answer after 4 seconds (a loop that never stops): everything failed
        const timer = setTimeout(() => finish([]), 4000);

        window.addEventListener("message", listen);
        frame.srcdoc = buildChallengePage(challenge, code, 1);
        document.body.append(frame);
    });
}
