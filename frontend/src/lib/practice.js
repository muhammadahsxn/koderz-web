// Remembers the stars from the Beeline game and the coding challenges.
// They are always saved in this browser, and also in the account when you are logged in.
// Every item has a name like "game-3" or "challenge-12"
import { api } from "./api.js";

// The name under which this browser keeps the stars: one for each user, and one for guests
const storageKey = userId => `koderz-practice-${userId || "guest"}`;

// Reads the stars from this browser: { "game-1": 3, "challenge-4": 1 }
function readStars(userId) {
    try {
        return JSON.parse(localStorage.getItem(storageKey(userId))) || {};
    } catch {
        return {}; // the saved text was broken: start empty
    }
}

// localStorage can only keep text, so the object becomes JSON text first
function writeStars(userId, stars) {
    localStorage.setItem(storageKey(userId), JSON.stringify(stars));
}

// Sends one result to the backend
const sendStars = (item, stars) => api(`/practice/${item}`, { method: "PUT", body: { stars } });

// Loads all stars. Gives back { stars, times }: times = when each result was saved to the account
export async function loadPractice(userId) {
    const stars = readStars(userId);
    if (!userId) return { stars, times: [] }; // a guest only has the stars of this browser

    try {
        const { progress } = await api("/practice"); // what the account knows
        const account = {};
        for (const row of progress) account[row.item_id] = row.stars;

        // Results that are better in this browser (earned without internet) go to the account now
        for (const [item, count] of Object.entries(stars)) {
            if (count <= (account[item] || 0)) continue; // the account already has it
            try {
                account[item] = (await sendStars(item, count)).stars;
            } catch (error) {
                // 404 = an admin deleted this level, so leave it out. Keep the star for any other problem
                if (error.status !== 404) account[item] = count;
            }
        }
        writeStars(userId, account);
        return { stars: account, times: progress.map(row => row.completed_at) };
    } catch (error) {
        console.warn("Practice progress is only saved in this browser:", error.message);
        return { stars, times: [] };
    }
}

// Saves a new result in this browser, and in the account of a logged-in user
export async function savePractice(userId, item, count) {
    writeStars(userId, { ...readStars(userId), [item]: count });
    if (userId) await sendStars(item, count);
}
