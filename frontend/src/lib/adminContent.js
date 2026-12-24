// Describes the five kinds of content that an admin can manage. ContentTab.jsx builds the table
// and the form from these descriptions, so we do not write the same page five times.
//   path      the backend address,  list = the name of the list in its answer
//   columns   the table: [title, function that gives the text of a cell]
//   fields    the form. A field can have: options (a dropdown), rows (a big box), code (a code box),
//             number, value (the start value), hint, courses (choose a course), checks (list of checks)
//   test      runs the solution and says what is wrong, or "" when all is good
import { runChallengeChecks } from "./challengeRunner.js";
import { countBlocks } from "./gameEngine.js";
import { runProgram } from "./gameRunner.js";
import { LANGUAGES } from "./challenges.js";

// Gardens are lists in the database, but text in the form (an empty line between two gardens)
const mapsToText = maps => maps.map(map => map.join("\n")).join("\n\n");
const textToMaps = text => text.trim().split(/\n\s*\n/).map(map => map.split("\n").map(row => row.trim()));

// Does the solution pass every check, and does the starter code NOT pass yet?
async function testChallenge(item) {
    const solved = await runChallengeChecks(item, item.solution);
    const failed = item.checks.filter((_, index) => !solved[index]).map(check => check.text);
    if (failed.length) return `The solution does not pass: ${failed.join("; ")}.`;
    const started = await runChallengeChecks(item, item.starter);
    return started.every(Boolean) ? "The starter code already passes every check." : "";
}

// Does the solution work in every garden, with few enough blocks?
async function testLevel(item) {
    const start = [item.start_x, item.start_y, item.direction];
    const { results, error } = await runProgram(item.solution, item.maps, start);
    if (error) return error;
    const lost = results.findIndex(result => !result.won); // -1 = no garden was lost
    if (lost >= 0) return `The solution does not work in garden ${lost + 1}: ${results[lost].message}`;
    const blocks = countBlocks(item.solution);
    if (blocks > item.par) return `The solution uses ${blocks} blocks, but three stars needs ${item.par} or fewer.`;
    const started = await runProgram(item.starter, item.maps, start);
    return started.results?.every(result => result.won) ? "The starter code already solves this level." : "";
}

export const CONTENT = {
    lessons: {
        title: "Lessons", one: "lesson", path: "/admin/lessons", list: "lessons", filterByCourse: true,
        deleteText: "Student progress for it will also be removed.",
        columns: [["#", item => item.lesson_order], ["Title", item => item.title], ["Course", item => item.courses?.title]],
        preview: item => `/lessons/${item.id}`,
        fields: [
            { name: "course_id", label: "Course", number: true, courses: true },
            { name: "lesson_order", label: "Order", number: true, value: 1, hint: "1-99 Beginner, 100-199 Intermediate, 200+ Advanced" },
            { name: "title", label: "Title" },
            { name: "content", label: "Content", rows: 9, hint: "Blank line = new paragraph. ## Heading. - bullet. `code` for inline code." },
            { name: "code_example", label: "Code example (optional)", code: true }
        ]
    },
    exercises: {
        title: "Quiz questions", one: "question", path: "/admin/exercises", list: "exercises", filterByCourse: true,
        columns: [["Question", item => item.question], ["Course", item => item.courses?.title], ["Answer", item => item.correct_answer]],
        fields: [
            { name: "course_id", label: "Course", number: true, courses: true },
            { name: "question", label: "Question", rows: 3 },
            { name: "option_a", label: "Option A" },
            { name: "option_b", label: "Option B" },
            { name: "option_c", label: "Option C" },
            { name: "option_d", label: "Option D" },
            { name: "correct_answer", label: "Correct answer", options: { A: "A", B: "B", C: "C", D: "D" } },
            { name: "explanation", label: "Explanation (shown after submitting)", rows: 3 }
        ]
    },
    challenges: {
        title: "Code challenges", one: "challenge", path: "/admin/content/challenges", list: "items",
        deleteText: "The stars students earned with it will also be removed.",
        columns: [["#", item => item.sort_order], ["Title", item => item.title], ["Language", item => LANGUAGES[item.language].name], ["Checks", item => item.checks.length]],
        preview: item => `/challenges/${item.id}`,
        test: testChallenge,
        fields: [
            { name: "language", label: "The student writes", options: { html: "HTML", css: "CSS", js: "JavaScript" } },
            { name: "difficulty", label: "Difficulty", number: true, options: { 1: "Easy (1 star)", 2: "Medium (2 stars)", 3: "Hard (3 stars)" } },
            { name: "sort_order", label: "Order", number: true, hint: "Lower numbers come first." },
            { name: "title", label: "Title" },
            { name: "task", label: "Task", rows: 3 },
            { name: "hint", label: "Hint (optional)", rows: 2 },
            { name: "page_html", label: "The page (CSS and JavaScript challenges)", code: true, hint: "The HTML that the student's code works on. Leave empty for HTML challenges." },
            { name: "starter", label: "Starter code (optional)", code: true },
            { name: "solution", label: "Solution", code: true, hint: "Only admins see this. It is used to test the checks." },
            { name: "checks", label: "Checks", checks: true, hint: "A test is JavaScript that is true when the student got it right, like: document.querySelectorAll(\"h1\").length === 1" }
        ]
    },
    "game-levels": {
        title: "Beeline levels", one: "level", path: "/admin/content/game-levels", list: "items",
        deleteText: "The stars students earned with it will also be removed.",
        columns: [["#", item => item.sort_order], ["Title", item => item.title], ["Teaches", item => item.teaches], ["Gardens", item => item.maps.length]],
        preview: () => "/play",
        test: testLevel,
        fields: [
            { name: "title", label: "Title" },
            { name: "teaches", label: "Teaches", hint: "For example: for loops" },
            { name: "goal", label: "Goal", rows: 3 },
            { name: "sort_order", label: "Order", number: true, hint: "Lower numbers come first." },
            { name: "maps", label: "Gardens", code: true, toText: mapsToText, fromText: textToMaps, hint: ". grass, # hedge, ~ pond, 1-9 a flower that needs that many pollinate(). Put an empty line between gardens. The program must work in all of them." },
            { name: "start_x", label: "Start column (0 is the left one)", number: true, value: 0 },
            { name: "start_y", label: "Start row (0 is the top one)", number: true, value: 0 },
            { name: "direction", label: "The bee looks", number: true, value: 1, options: { 0: "Up", 1: "Right", 2: "Down", 3: "Left" } },
            { name: "par", label: "Blocks for three stars", number: true, value: 5 },
            { name: "starter", label: "Starter code (optional)", code: true },
            { name: "solution", label: "Solution", code: true, hint: "Only admins see this. It is used to test the level." }
        ]
    },
    templates: {
        title: "Playground templates", one: "template", path: "/admin/content/templates", list: "items",
        columns: [["#", item => item.sort_order], ["Name", item => item.name], ["Description", item => item.about]],
        preview: () => "/playground",
        fields: [
            { name: "name", label: "Name" },
            { name: "about", label: "Description", rows: 2 },
            { name: "tone", label: "Card color", options: { html: "Pink", css: "Lavender", javascript: "Peach", other: "Mint" } },
            { name: "sort_order", label: "Order", number: true, hint: "The first template is what new visitors see in the playground." },
            { name: "html", label: "HTML", code: true },
            { name: "css", label: "CSS", code: true },
            { name: "js", label: "JavaScript", code: true }
        ]
    }
};

// Turns an item from the database into the values of the form. {} gives an empty form.
// courses = the list for the course dropdown, nextOrder = the suggested place in the list
export function itemToForm(kind, item, courses, nextOrder) {
    const values = {};
    for (const field of kind.fields) {
        const saved = item[field.name];
        if (field.checks) values[field.name] = saved || [{ text: "", test: "" }];  // start with one empty check
        else if (field.toText && saved) values[field.name] = field.toText(saved);
        else if (field.courses) values[field.name] = saved ?? courses[0]?.id ?? "";
        else if (field.name === "sort_order") values[field.name] = saved ?? nextOrder;
        // The saved value, or the start value, or the first option of a dropdown, or nothing
        else values[field.name] = saved ?? field.value ?? (field.options ? Object.keys(field.options)[0] : "");
    }
    return values;
}

// The other way round: form values -> the object that we send to the backend
export function formToItem(kind, values) {
    const item = {};
    for (const field of kind.fields) {
        const value = values[field.name];
        // Leave out checks that are completely empty
        if (field.checks) item[field.name] = value.filter(check => check.text.trim() || check.test.trim());
        else if (field.fromText) item[field.name] = field.fromText(value);
        else if (field.number) item[field.name] = value === "" ? null : Number(value); // a form gives text, we need a number
        else item[field.name] = value;
    }
    return item;
}
