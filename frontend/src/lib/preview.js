// Glues the HTML, CSS and JavaScript of the playground into one page

// A small script that we put in front of the student's code. It sends every console.log()
// and every error from the iframe to our page with postMessage
const CONSOLE_BRIDGE = `<script>
(function () {
    function send(level, args) {
        var text = Array.prototype.map.call(args, function (value) {
            if (typeof value === "string") return value;
            try { return JSON.stringify(value); } catch (e) { return String(value); }
        }).join(" ");
        parent.postMessage({ source: "koderz-preview", level: level, text: text }, "*");
    }
    ["log", "info", "warn", "error"].forEach(function (level) {
        var original = console[level];
        console[level] = function () { send(level, arguments); original.apply(console, arguments); };
    });
    window.addEventListener("error", function (e) {
        parent.postMessage({ source: "koderz-preview", level: "error", text: e.message, line: e.lineno }, "*");
    });
})();
</script>`;

// The text "</script>" inside the student's code would end our script too early, so we break it up
const safeScript = js => js.replace(/<\/script/gi, "<\\/script");

// Builds the page for the output iframe. Gives back the page, and the line where the
// student's JavaScript starts (so an error can point to the right line in the editor)
export function buildPage({ html, css, js }) {
    const beforeJs = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
${CONSOLE_BRIDGE}
<style>${css}</style>
</head>
<body>
${html}
<script>`;
    return {
        page: `${beforeJs}${safeScript(js)}</script>\n</body>\n</html>`,
        jsStartLine: beforeJs.split("\n").length
    };
}

// Saves the code as one HTML file on the student's computer
export function downloadPage(name, { html, css, js }) {
    const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${name.replace(/[<&]/g, "")}</title>
<style>
${css}
</style>
</head>
<body>
${html}
<script>
${safeScript(js)}
</script>
</body>
</html>`;
    // Make a file in memory, make a link to it, and click that link with code
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([page], { type: "text/html" }));
    link.download = `${name.replace(/[^\w-]+/g, "-").toLowerCase()}.html`; // spaces become -
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000); // free the memory a second later
}
