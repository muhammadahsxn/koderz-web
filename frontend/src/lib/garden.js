// Draws the Beeline garden on a <canvas> and plays the steps of a program.
// A canvas is a drawing board: we draw the whole picture again about 60 times a second.
// All sizes are a part of "size" (one tile), so the picture fits every screen
import { beep } from "./sound.js";

const PETAL_COLOURS = ["#f0a0ab", "#b4abfb", "#f7bd7c"];
// Some people switch off moving pictures in their system settings
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Where the bee starts: [column, row, direction]
export const startOf = level => [level.start_x, level.start_y, level.direction];

// Direction 0-3 (up, right, down, left) as an angle for the drawing
const angleOf = direction => (direction - 1) * Math.PI / 2;

// Makes a garden for one canvas and one level. Gives back the functions that the page may use
export function createGarden(canvas, level) {
    const pen = canvas.getContext("2d"); // the object we draw with

    let map = [];            // the rows of the garden that is shown
    let bee = null;          // { x, y, angle, hop }: hop = a small jump
    let flowers = new Map(); // "x,y" -> { need, left, bloom }
    let trail = [];          // where the bee has been
    let sparks = [];         // small flying dots
    let playId = 0;          // changes when a run is cancelled
    let frameId = 0;         // the next planned drawing

    // ---------- Drawing ----------

    // An oval. With the same two sizes it is a circle
    function ellipse(x, y, radiusX, radiusY, rotation, colour) {
        pen.fillStyle = colour;
        pen.beginPath();
        pen.ellipse(x, y, radiusX, radiusY, rotation, 0, Math.PI * 2);
        pen.fill();
    }
    const circle = (x, y, radius, colour) => ellipse(x, y, radius, radius, 0, colour);

    // A box with round corners
    function roundBox(x, y, width, height, corner, colour) {
        pen.fillStyle = colour;
        pen.beginPath();
        pen.roundRect(x, y, width, height, corner);
        pen.fill();
    }

    // A hedge: a shadow, a green box, and lighter circles for the leaves
    function drawHedge(x, y, size) {
        roundBox(x + size * 0.1, y + size * 0.18, size * 0.86, size * 0.8, size * 0.24, "rgba(20, 70, 50, 0.16)");
        roundBox(x + size * 0.06, y + size * 0.06, size * 0.88, size * 0.86, size * 0.26, "#2f8c66");
        [[0.3, 0.28, 0.2], [0.66, 0.26, 0.22], [0.48, 0.54, 0.24], [0.22, 0.62, 0.13], [0.78, 0.6, 0.15]]
            .forEach(([dx, dy, r]) => circle(x + size * dx, y + size * dy, size * r, "#43a57c"));
        [[0.27, 0.22, 0.07], [0.62, 0.2, 0.08], [0.46, 0.46, 0.08]]
            .forEach(([dx, dy, r]) => circle(x + size * dx, y + size * dy, size * r, "#74c8a3"));
    }

    // Water with two light waves that move slowly
    function drawPond(x, y, size, column, time) {
        roundBox(x + size * 0.05, y + size * 0.08, size * 0.9, size * 0.84, size * 0.3, "#8fd3ee");
        const drift = reducedMotion ? 0 : Math.sin(time / 900 + column * 2) * size * 0.06;
        ellipse(x + size * 0.4 + drift, y + size * 0.38, size * 0.16, size * 0.03, 0, "#d5f1fb");
        ellipse(x + size * 0.6 - drift, y + size * 0.62, size * 0.12, size * 0.03, 0, "#d5f1fb");
    }

    // Two small lines of grass
    function drawGrass(x, y, size) {
        pen.strokeStyle = "#86cfac";
        pen.lineWidth = Math.max(1.5, size * 0.03);
        pen.lineCap = "round";
        pen.beginPath();
        pen.moveTo(x + size * 0.3, y + size * 0.72);
        pen.lineTo(x + size * 0.26, y + size * 0.6);
        pen.moveTo(x + size * 0.36, y + size * 0.72);
        pen.lineTo(x + size * 0.4, y + size * 0.57);
        pen.stroke();
    }

    // A flower: two leaves, six petals and a middle. White = still needs pollen
    function drawFlower(x, y, size, flower, colour, time) {
        const cx = x + size / 2, cy = y + size / 2; // the middle of the tile
        const sway = reducedMotion ? 0 : Math.sin(time / 700 + x) * 0.06; // moves in the wind
        ellipse(cx - size * 0.2, cy + size * 0.28, size * 0.17, size * 0.08, 0.5, "#3f9d76");
        ellipse(cx + size * 0.2, cy + size * 0.28, size * 0.17, size * 0.08, -0.5, "#3f9d76");

        const open = 0.8 + flower.bloom * 0.2; // bloom goes from 0 to 1
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2 + sway; // six petals in a circle
            const reach = size * 0.21 * open;
            ellipse(cx + Math.cos(angle) * reach, cy + Math.sin(angle) * reach,
                size * 0.17 * open, size * 0.115 * open, angle, flower.left ? "#ffffff" : colour);
        }
        circle(cx, cy, size * 0.14, flower.left ? "#f4d9a8" : "#fff3cf");

        // Write how many pollinate() calls it still needs, if it needs more than one in total
        if (flower.left && flower.need > 1) {
            pen.fillStyle = "#14121a";
            pen.font = `700 ${size * 0.22}px "DM Sans", sans-serif`;
            pen.textAlign = "center";
            pen.textBaseline = "middle";
            pen.fillText(flower.left, cx, cy + size * 0.01);
        }
    }

    // The bee: shadow, two wings, a yellow body with stripes, and a head
    function drawBee(size, time) {
        const hover = reducedMotion ? 0 : Math.sin(time / 180) * size * 0.03; // floats up and down
        const cx = (bee.x + 0.5) * size, cy = (bee.y + 0.5) * size;
        ellipse(cx + size * 0.06, cy + size * 0.24, size * 0.2, size * 0.08, 0, "rgba(20, 60, 45, 0.22)");

        pen.save(); // remember the normal position of the board
        // Move and turn the board, so we can always draw the bee looking to the right
        pen.translate(cx + bee.hop[0] * size, cy - size * 0.08 + hover + bee.hop[1] * size);
        pen.rotate(bee.angle);
        const flap = reducedMotion ? 0.8 : 0.65 + Math.abs(Math.sin(time / 45)) * 0.35;
        ellipse(-size * 0.04, -size * 0.2, size * 0.12, size * 0.19 * flap, -0.35, "rgba(255, 255, 255, 0.88)");
        ellipse(-size * 0.04, size * 0.2, size * 0.12, size * 0.19 * flap, 0.35, "rgba(255, 255, 255, 0.88)");
        ellipse(0, 0, size * 0.27, size * 0.185, 0, "#ffc94d");

        // Two stripes. clip() makes sure they stay inside the body
        pen.save();
        pen.beginPath();
        pen.ellipse(0, 0, size * 0.27, size * 0.185, 0, 0, Math.PI * 2);
        pen.clip();
        pen.fillStyle = "#2a2433";
        pen.fillRect(-size * 0.2, -size * 0.2, size * 0.075, size * 0.4);
        pen.fillRect(-size * 0.05, -size * 0.2, size * 0.075, size * 0.4);
        pen.restore();

        // Head and eyes
        circle(size * 0.2, 0, size * 0.125, "#2a2433");
        circle(size * 0.25, -size * 0.055, size * 0.035, "#ffffff");
        circle(size * 0.25, size * 0.055, size * 0.035, "#ffffff");
        // The two feelers
        pen.strokeStyle = "#2a2433";
        pen.lineWidth = size * 0.025;
        pen.lineCap = "round";
        pen.beginPath();
        pen.moveTo(size * 0.29, -size * 0.05);
        pen.quadraticCurveTo(size * 0.38, -size * 0.07, size * 0.4, -size * 0.14);
        pen.moveTo(size * 0.29, size * 0.05);
        pen.quadraticCurveTo(size * 0.38, size * 0.07, size * 0.4, size * 0.14);
        pen.stroke();
        pen.restore(); // put the board back to normal
    }

    // The dotted line that shows where the bee has been
    function drawTrail(size) {
        if (trail.length < 2) return;
        pen.strokeStyle = "rgba(20, 18, 26, 0.4)";
        pen.lineWidth = size * 0.045;
        pen.lineCap = "round";
        pen.setLineDash([0.1, size * 0.14]);
        pen.beginPath();
        trail.forEach(([x, y]) => pen.lineTo((x + 0.5) * size, (y + 0.5) * size));
        pen.stroke();
        pen.setLineDash([]);
    }

    // The small flying dots. They fall down and fade away
    function drawSparks(size) {
        sparks = sparks.filter(spark => spark.life > 0);
        sparks.forEach(spark => {
            spark.x += spark.vx;
            spark.y += spark.vy;
            spark.vy += 0.0016; // gravity
            spark.life -= 0.022;
            pen.globalAlpha = Math.max(0, spark.life); // see-through at the end of its life
            circle((spark.x + 0.5) * size, (spark.y + 0.5) * size, size * 0.05, spark.colour);
            pen.globalAlpha = 1;
        });
    }

    // Draws one whole picture. "time" comes from the browser
    function draw(time) {
        const columns = map[0].length, rows = map.length;
        const box = canvas.parentElement.getBoundingClientRect(); // the room we have
        const size = Math.floor(Math.min(box.width / columns, box.height / rows)); // one tile in pixels
        const width = size * columns, height = size * rows;
        const ratio = window.devicePixelRatio || 1; // sharp screens have more pixels

        // Only change the canvas when its size is really different, because that also empties it
        if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
            canvas.width = Math.round(width * ratio);
            canvas.height = Math.round(height * ratio);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
        }
        pen.setTransform(ratio, 0, 0, ratio, 0, 0);
        pen.clearRect(0, 0, width, height);

        // 1. The ground: two greens like a chess board, with ponds and grass
        map.forEach((row, y) => [...row].forEach((tile, x) => {
            pen.fillStyle = (x + y) % 2 ? "#a9e6c9" : "#b9eed4";
            pen.fillRect(x * size, y * size, size, size);
            if (tile === "~") drawPond(x * size, y * size, size, x, time);
            else if (tile === "." && (x * 7 + y * 5) % 3 === 0) drawGrass(x * size, y * size, size);
        }));

        drawTrail(size); // 2. where the bee has been

        // 3. Hedges and flowers. Each flower gets the next colour
        let colourIndex = 0;
        map.forEach((row, y) => [...row].forEach((tile, x) => {
            if (tile === "#") drawHedge(x * size, y * size, size);
            const flower = flowers.get(`${x},${y}`);
            if (flower) {
                // Open the flower a little more in every picture, until it is where it should be
                const target = flower.left ? (1 - flower.left / flower.need) * 0.5 : 1;
                flower.bloom += (target - flower.bloom) * 0.15;
                drawFlower(x * size, y * size, size, flower, PETAL_COLOURS[colourIndex++ % 3], time);
            }
        }));

        drawSparks(size); // 4. sparks
        drawBee(size, time); // 5. the bee, on top of everything

        frameId = requestAnimationFrame(draw); // ask the browser to call draw() again for the next picture
    }

    // Adds "count" sparks that fly away from one tile
    function burst(x, y, count) {
        if (reducedMotion) return;
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2, speed = 0.012 + Math.random() * 0.03;
            sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 0.015, life: 1, colour: [...PETAL_COLOURS, "#ffc94d"][i % 4] });
        }
    }

    // ---------- Playing ----------

    // Puts the bee at the start of garden number "index" and closes all flowers
    function setGarden(index) {
        map = level.maps[index];
        const [x, y, direction] = startOf(level);
        bee = { x, y, angle: angleOf(direction), hop: [0, 0] };
        trail = [[x, y]];
        sparks = [];
        flowers = new Map();
        map.forEach((row, rowY) => [...row].forEach((tile, tileX) => {
            if (/[1-9]/.test(tile)) flowers.set(`${tileX},${rowY}`, { need: Number(tile), left: Number(tile), bloom: 0 });
        }));
    }

    // A new number cancels the run that is busy. Gives back the number of the new run
    const newRun = () => ++playId;
    const isCurrentRun = id => id === playId;

    // Calls update(0..1) for every picture during "duration" milliseconds.
    // The Promise gives false when the run was cancelled
    function animate(duration, id, update) {
        return new Promise(resolve => {
            const began = performance.now();
            const frame = now => {
                if (id !== playId) return resolve(false);
                const progress = Math.min(1, Math.max(0, (now - began) / duration));
                update(progress * (2 - progress)); // starts fast and ends slowly
                if (progress < 1) requestAnimationFrame(frame);
                else resolve(true);
            };
            requestAnimationFrame(frame);
        });
    }

    // Shows all steps of a program, one after another. false = cancelled
    async function playSteps(steps, id) {
        // Long programs play faster, so nobody waits for half a minute
        const pace = Math.max(60, Math.min(260, 9000 / Math.max(steps.length, 1)));

        for (const step of steps) {
            const from = { ...bee }; // how the bee was before this step
            let alive; // false when the run is cancelled
            if (step.type === "move") {
                trail.push([from.x, from.y]);
                alive = await animate(pace, id, t => {
                    bee.x = from.x + (step.x - from.x) * t; // t = 0.5 is halfway
                    bee.y = from.y + (step.y - from.y) * t;
                    trail[trail.length - 1] = [bee.x, bee.y];
                });
            } else if (step.type === "turn") {
                alive = await animate(pace * 0.8, id, t => { bee.angle = from.angle + step.by * t * Math.PI / 2; });
            } else if (step.type === "pollinate") {
                flowers.get(`${step.x},${step.y}`).left = step.left;
                beep(step.left ? 440 : 660); // a higher sound when the flower is done
                burst(step.x, step.y, step.left ? 4 : 12);
                alive = await animate(pace, id, t => { bee.hop = [0, -Math.sin(t * Math.PI) * 0.16]; });
            } else { // "bump" (against a hedge) or "miss" (no flower here)
                beep(150, 0.2);
                const dx = Math.cos(from.angle) * 0.22, dy = Math.sin(from.angle) * 0.22;
                alive = await animate(320, id, t => {
                    bee.hop = step.type === "bump"
                        ? [Math.sin(t * Math.PI) * dx, Math.sin(t * Math.PI) * dy] // forward and back
                        : [Math.sin(t * Math.PI * 4) * 0.08, 0];                   // shake
                });
            }
            if (!alive) return false;
            bee.hop = [0, 0];
        }
        return true;
    }

    // Sparks from every flower, for a solved level
    function celebrate() {
        for (const key of flowers.keys()) burst(...key.split(",").map(Number), 14);
    }

    // Stops the drawing and the program, when the page is closed
    function destroy() {
        newRun();
        cancelAnimationFrame(frameId);
    }

    // Start: show the first garden and begin to draw
    setGarden(0);
    frameId = requestAnimationFrame(draw);

    return { setGarden, newRun, isCurrentRun, animate, playSteps, celebrate, destroy };
}
