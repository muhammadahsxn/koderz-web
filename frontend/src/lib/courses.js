// How a course looks, and how its lessons are grouped

// The courses that have their own colour and icon
export const COURSE_SLUGS = ["html", "css", "javascript"];

// The CSS class with the colour of a course: "tone-html", or "tone-other" for a new course
export function courseTone(slug) {
    return `tone-${COURSE_SLUGS.includes(slug) ? slug : "other"}`;
}

// The CSS class (green, orange, red) for a quiz percentage
export function scoreClass(percent) {
    if (percent >= 70) return "score-high";
    if (percent >= 50) return "score-mid";
    return "score-low";
}

// The order number of a lesson also decides its level
const LEVELS = [
    { name: "Beginner", from: 1 },
    { name: "Intermediate", from: 100 },
    { name: "Advanced", from: 200 }
];

// Splits a list of lessons into the three levels
export function groupByLevel(lessons) {
    // Give every lesson its place in the whole course: 1, 2, 3...
    const numbered = lessons.map((lesson, index) => ({ ...lesson, number: index + 1 }));

    return LEVELS.map((level, index) => {
        const end = LEVELS[index + 1]?.from ?? Infinity; // where the next level starts (the last one never ends)
        const items = numbered.filter(l => l.lesson_order >= level.from && l.lesson_order < end);
        return { name: level.name, lessons: items, done: items.filter(l => l.completed).length };
    }).filter(level => level.lessons.length); // leave out levels without lessons
}
