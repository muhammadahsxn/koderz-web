// Small helpers that turn values into readable text

// "2026-12-24T..." -> "Dec 24, 2026" (undefined = use the language of the browser)
export function formatDate(value) {
    return new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

// part of total as a whole percent. 0 when total is 0, so we never divide by zero
export function percentOf(part, total) {
    return total ? Math.round((part / total) * 100) : 0;
}

// plural(1, "block") -> "1 block",  plural(3, "block") -> "3 blocks"
export function plural(count, word, many = `${word}s`) {
    return `${count} ${count === 1 ? word : many}`;
}
