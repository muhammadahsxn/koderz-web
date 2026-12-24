// The special keys of the code editor: Tab, Enter, and brackets that close themselves

// Every opening character with its closing one
const PAIRS = { "(": ")", "[": "]", "{": "}", '"': '"', "'": "'", "`": "`" };

// Types text at the cursor. execCommand is old, but it is the only way that keeps Ctrl + Z working
export function typeText(editor, text) {
    if (!document.execCommand("insertText", false, text)) {
        // Browsers that refuse: put the text in ourselves and tell React about the change
        editor.setRangeText(text, editor.selectionStart, editor.selectionEnd, "end");
        editor.dispatchEvent(new Event("input", { bubbles: true }));
    }
}

// Runs for every key that is pressed in the editor
export function handleEditorKey(event) {
    const editor = event.target; // the textarea
    if (event.ctrlKey || event.metaKey || event.altKey) return; // leave shortcuts like Ctrl + C alone

    const { selectionStart: start, selectionEnd: end, value } = editor; // where the cursor is
    const nextCharacter = value[end] || "";
    const previousCharacter = value[start - 1] || "";

    if (event.key === "Tab" && !event.shiftKey) {
        // Tab: 4 spaces, instead of jumping to the next button
        event.preventDefault();
        typeText(editor, "    ");
    } else if (event.key === "Enter") {
        // Enter: start the new line with the same spaces as this line
        event.preventDefault();
        const line = value.slice(value.lastIndexOf("\n", start - 1) + 1, start); // this line, up to the cursor
        const indent = line.match(/^\s*/)[0];                  // the spaces at its start
        const opensBlock = /[{([]$/.test(line.trimEnd());      // does the line end with { ( or [ ?
        if (opensBlock && /[})\]]/.test(nextCharacter)) {
            // The cursor is between { and }: make an empty line in the middle
            typeText(editor, `\n${indent}    \n${indent}`);
            editor.selectionStart = editor.selectionEnd = start + indent.length + 5;
        } else {
            typeText(editor, `\n${indent}${opensBlock ? "    " : ""}`);
        }
    } else if (start === end && nextCharacter === event.key && Object.values(PAIRS).includes(event.key)) {
        // Typing a ) that is already there: just step over it
        event.preventDefault();
        editor.selectionStart = editor.selectionEnd = start + 1;
    } else if (PAIRS[event.key] && start === end && /^[\s)\]};,]?$/.test(nextCharacter)) {
        // Typing ( also adds ). But not for the ' in a word like don't
        const isQuote = PAIRS[event.key] === event.key;
        if (isQuote && /\w/.test(previousCharacter)) return;
        event.preventDefault();
        typeText(editor, event.key + PAIRS[event.key]);
        editor.selectionStart = editor.selectionEnd = start + 1; // put the cursor between the two
    }
}
