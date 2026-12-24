// Finds the words in code that need a colour (tag names, texts, numbers, comments...)

// The words that belong to the JavaScript language
const JS_WORDS = "const|let|var|function|return|if|else|for|while|do|break|continue|switch|case|default|new|class|extends|this|typeof|instanceof|of|in|try|catch|finally|throw|async|await|true|false|null|undefined";

// For each language a list of [colour name, pattern]. The first pattern that fits wins.
// A pattern between / / is a "regular expression": a description of how a piece of text looks.
//   com = comment, str = text in quotes, key = language word, num = number, tag / attr = names
const CODE_RULES = {
    js: [
        ["com", /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/],
        ["str", /"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\[\s\S]|[^`\\])*`?/],
        ["key", new RegExp(`\\b(?:${JS_WORDS})\\b`)],
        ["num", /\b\d+(?:\.\d+)?\b/],
        ["tag", /\b[A-Za-z_$][\w$]*(?=\s*\()/]
    ],
    css: [
        ["com", /\/\*[\s\S]*?(?:\*\/|$)/],
        ["str", /"[^"\n]*"?|'[^'\n]*'?/],
        ["key", /@[\w-]+/],
        ["attr", /[\w-]+(?=\s*:[^:{}]*[;}])/],
        ["num", /#[\da-fA-F]{3,8}\b|-?\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|fr|s|ms|deg)?/],
        ["tag", /[.#]?[A-Za-z][\w-]*(?=[^{};]*\{)/]
    ],
    html: [
        ["com", /<!--[\s\S]*?(?:-->|$)/],
        ["tag", /<\/?[A-Za-z][\w-]*|<!DOCTYPE|\/?>/],
        ["str", /"[^"<>]*"/],
        ["attr", /\b[\w-]+(?==")/]
    ]
};

// Cuts code into pieces: [{ text: "const", colour: "key" }, { text: " x = ", colour: "" }, ...]
export function highlight(code, language) {
    const rules = CODE_RULES[language];
    // Join all patterns into one big "this OR that OR that" pattern. "g" = find all of them
    const pattern = new RegExp(rules.map(([, rule]) => `(${rule.source})`).join("|"), "g");

    const pieces = [];
    let last = 0; // where the previous match ended
    for (const match of code.matchAll(pattern)) {
        if (!match[0]) continue; // an empty match has nothing to colour
        // Which group matched? Its place in the list tells us the colour
        const rule = rules[match.slice(1).findIndex(group => group !== undefined)];
        pieces.push({ text: code.slice(last, match.index), colour: "" }); // the plain text before it
        pieces.push({ text: match[0], colour: rule[0] });
        last = match.index + match[0].length;
    }
    pieces.push({ text: code.slice(last), colour: "" }); // the plain text after the last match
    return pieces;
}
