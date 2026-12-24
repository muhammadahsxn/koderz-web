// The rules of Beeline, our coding game. No drawing here: simulateGarden() runs a program
// on one garden and gives back the list of things the bee did. lib/garden.js then shows them.
//
// A garden is a list of text rows:
//   .  grass     #  hedge (blocks the bee)     ~  pond (the bee can fly over it)
//   1-9  a flower that needs that many pollinate() calls

// Runs "code" on one garden. Gives back { steps, won, message, endless }.
// This function is also copied as TEXT into a Web Worker (see gameRunner.js),
// so it must not use anything from outside itself
export function simulateGarden(code, map, start) {
    const DIRECTIONS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // one step up, right, down, left
    const MAX_ACTIONS = 600;     // stop a loop that keeps moving
    const MAX_QUESTIONS = 20000; // stop a loop that only asks questions

    // Remember every flower by its place: { "3,1": 2 } = column 3, row 1 needs 2 more
    const flowers = {};
    map.forEach((row, y) => [...row].forEach((tile, x) => {
        if (/[1-9]/.test(tile)) flowers[`${x},${y}`] = Number(tile);
    }));

    let [x, y, direction] = start; // where the bee is and which way it looks
    let questions = 0;
    const steps = [];              // everything the bee did

    // Our own error type, to stop the program with a friendly message
    class Stop extends Error {}

    // Writes down one step
    const add = step => {
        steps.push({ ...step, x, y, direction });
        if (steps.length >= MAX_ACTIONS) throw new Stop("The bee got tired. Does your loop ever stop?");
    };
    // Wraps a question like blocked(), so we can count how often it is asked
    const ask = answer => () => {
        if (++questions > MAX_QUESTIONS) throw new Stop("Your loop never stops. Does the bee move inside it?");
        return answer();
    };
    // Is the tile in front of the bee a hedge, or outside the garden?
    const isBlocked = () => {
        const [dx, dy] = DIRECTIONS[direction];
        const tile = map[y + dy]?.[x + dx];
        return tile === undefined || tile === "#";
    };
    const need = () => flowers[`${x},${y}`] || 0;                                        // what the flower under the bee needs
    const remaining = () => Object.values(flowers).filter(count => count > 0).length;    // flowers that still need pollen

    // The commands that the student can use
    const commands = {
        forward(count = 1) {
            if (!Number.isInteger(count) || count < 0) throw new Stop("forward() needs a whole number, like forward(2).");
            for (let i = 0; i < count; i++) {
                if (isBlocked()) {
                    add({ type: "bump" });
                    throw new Stop("Bump! Something is in the way.");
                }
                x += DIRECTIONS[direction][0];
                y += DIRECTIONS[direction][1];
                add({ type: "move" });
            }
        },
        // % 4 keeps the direction between 0 and 3
        left() { direction = (direction + 3) % 4; add({ type: "turn", by: -1 }); },
        right() { direction = (direction + 1) % 4; add({ type: "turn", by: 1 }); },
        pollinate() {
            if (!need()) {
                add({ type: "miss" });
                throw new Stop("There is no flower here that needs pollen.");
            }
            flowers[`${x},${y}`]--;
            add({ type: "pollinate", left: need() });
        },
        blocked: ask(isBlocked),
        onFlower: ask(() => need() > 0),
        petals: ask(need),
        flowersLeft: ask(remaining)
    };

    let message = "";
    try {
        // new Function turns the student's text into a real function. The commands are its inputs
        new Function(...Object.keys(commands), `"use strict";\n${code}`)(...Object.values(commands));
    } catch (error) {
        // Our own message, or the normal JavaScript error (like a typo)
        message = error instanceof Stop ? error.message : `${error.name}: ${error.message}`;
    }

    // Won = no error and no flower left
    const left = remaining();
    const won = !message && left === 0;
    if (!message && left) message = `${left} flower${left === 1 ? " still needs" : "s still need"} you.`;
    return { steps, won, message, endless: steps.length >= MAX_ACTIONS };
}

// How many building blocks a program uses: commands, loops, ifs and functions
export function countBlocks(code) {
    // First take out the comments and the texts between quotes
    const bare = code.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "").replace(/"[^"\n]*"|'[^'\n]*'/g, "");
    return (bare.match(/\b(forward|left|right|pollinate)\s*\(|\b(for|while|if|else|function)\b|=>/g) || []).length;
}

// par = the number of blocks for three stars. Up to 1.5 times as many gives two stars
export function starsFor(blocks, par) {
    if (blocks <= par) return 3;
    return blocks <= Math.ceil(par * 1.5) ? 2 : 1;
}
