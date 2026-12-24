// The commands of the game: [what is written in the editor, what the button says, what it does]
const COMMANDS = [
    ["forward();", "forward()", "one tile, or forward(3)"],
    ["left();", "left()", "turn left"],
    ["right();", "right()", "turn right"],
    ["pollinate();", "pollinate()", "pollinate the flower below"],
    ["blocked()", "blocked()", "true when the way is blocked"],
    ["onFlower()", "onFlower()", "true above a flower in need"],
    ["petals()", "petals()", "pollinations it still needs"],
    ["flowersLeft()", "flowersLeft()", "flowers still in need"]
];

// One button for every command. onInsert gets the text to write
export default function CommandList({ onInsert }) {
    return (
        <details className="disclosure" open>
            <summary>Commands (click to insert)</summary>
            <div className="command-list">
                {COMMANDS.map(([insert, name, about]) => (
                    <button type="button" key={name} onClick={() => onInsert(insert)}><code>{name}</code><span>{about}</span></button>
                ))}
            </div>
        </details>
    );
}
