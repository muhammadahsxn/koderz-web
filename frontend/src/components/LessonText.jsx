// Shows the text of a lesson. Lessons are saved as plain text with four simple rules:
//   an empty line -> a new paragraph      "## Title" -> a heading
//   "- item"      -> a list item          `code`     -> code inside a sentence
// React shows all text as plain text, so a lesson can never sneak HTML into our page

// Turns `code` parts of one line into <code>.
// split() with a (group) keeps the matched text, so every second part is code
function withCode(line) {
    return line.split(/`([^`]+)`/).map((part, index) =>
        index % 2 ? <code key={index}>{part}</code> : part);
}

// Turns the whole text into a list of blocks: { type: "h3" | "ul" | "p", lines: [...] }
function toBlocks(text) {
    const blocks = [];
    let current = null; // the block we are still filling

    // Adds a line to the current block, or starts a new block when the type is different
    function add(type, line) {
        if (current?.type !== type) {
            current = { type, lines: [] };
            blocks.push(current);
        }
        current.lines.push(line);
    }

    for (const raw of text.split("\n")) {
        const line = raw.trim();
        if (line === "") current = null;                       // empty line: the block ends here
        else if (line.startsWith("## ")) {
            current = null;                                    // a heading always stands alone
            add("h3", line.slice(3));                          // slice(3) cuts off "## "
            current = null;
        }
        else if (line.startsWith("- ")) add("ul", line.slice(2)); // slice(2) cuts off "- "
        else add("p", line);
    }
    return blocks;
}

export default function LessonText({ text }) {
    return (
        <div className="lesson-content">
            {toBlocks(text || "").map((block, index) => {
                // Each type of block gets its own HTML tag
                if (block.type === "h3") return <h3 key={index}>{withCode(block.lines[0])}</h3>;
                if (block.type === "ul") return <ul key={index}>{block.lines.map((line, i) => <li key={i}>{withCode(line)}</li>)}</ul>;
                return <p key={index}>{withCode(block.lines.join(" "))}</p>;
            })}
        </div>
    );
}
