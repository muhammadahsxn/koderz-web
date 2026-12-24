// Works out XP, level, streak and badges from what the student really did.
// Nothing of this is saved: the numbers are counted again each time.
//   XP:    10 for a lesson, up to 50 for the best score of a quiz, 5 for a practice star
//   Level: 2 starts at 50 XP, 3 at 200, 4 at 450, 5 at 800 ...
import { COURSE_SLUGS } from "./courses.js";

// How much XP a level needs. ** 2 means "to the power of 2"
const xpForLevel = level => 50 * (level - 1) ** 2;

// Adds up a list of numbers
const sum = list => list.reduce((total, number) => total + number, 0);

// How many days in a row there was activity, ending today (or yesterday)
function countStreak(times) {
    // toDateString() drops the time, and a Set keeps every day only once
    const days = new Set(times.map(time => new Date(time).toDateString()));
    const day = new Date();
    // Nothing yet today? Then start counting at yesterday, so the streak is not lost at midnight
    if (!days.has(day.toDateString())) day.setDate(day.getDate() - 1);

    let streak = 0;
    while (days.has(day.toDateString())) {
        streak++;
        day.setDate(day.getDate() - 1); // go one day back
    }
    return streak;
}

// data = the answer of GET /api/dashboard, practice = { stars, times }
export function computeRewards(data, practice) {
    const { stats, courses, activity } = data;
    const { level_ids: levelIds, challenge_ids: challengeIds } = data.practice; // the items that exist

    // The stars of one kind ("game" or "challenge"), without items that an admin deleted
    const starsOf = (kind, ids) => (ids || []).map(id => practice.stars[`${kind}-${id}`] || 0).filter(Boolean);
    const game = starsOf("game", levelIds);
    const solved = starsOf("challenge", challengeIds);
    const levelTotal = levelIds?.length || 0;

    const bestScores = courses.map(course => course.best_quiz_score || 0);

    // The XP rules from the top of this file
    const xp = stats.completed_lessons * 10
        + sum(bestScores.map(score => Math.round(score / 2)))
        + (sum(game) + sum(solved)) * 5;
    const level = Math.floor(Math.sqrt(xp / 50)) + 1; // xpForLevel the other way round
    const streak = countStreak([...activity.lessons, ...activity.quizzes, ...practice.times]);

    // Every badge says for itself if it is earned (true or false)
    const badges = [
        { name: "First steps", about: "Finish a lesson", icon: "courses", tone: "html", earned: stats.completed_lessons > 0 },
        { name: "On a roll", about: "Learn 3 days in a row", icon: "flame", tone: "javascript", earned: streak >= 3 },
        { name: "Quiz ace", about: "Score 100% on a quiz", icon: "quizzes", tone: "css", earned: bestScores.includes(100) },
        { name: "Problem solver", about: "Solve 5 challenges", icon: "challenges", tone: "css", earned: solved.length >= 5 },
        { name: "Beekeeper", about: "Finish every Beeline level", icon: "play", tone: "javascript", earned: levelTotal > 0 && game.length >= levelTotal },
        // One certificate for each course. The backend decides if it is earned (certificate_date)
        ...courses.map(course => ({
            name: `${course.title} certificate`,
            about: course.certificate_date ? "View and print it" : "All lessons, and 70% on the quiz",
            icon: COURSE_SLUGS.includes(course.slug) ? course.slug : "courses",
            tone: course.slug,
            earned: Boolean(course.certificate_date),
            link: course.certificate_date ? `/certificate/${course.id}` : ""
        }))
    ];

    return {
        xp, level, streak, badges,
        levels: game.length, levelTotal, gameStars: sum(game),
        challenges: solved.length, challengeTotal: challengeIds?.length || 0,
        xpToNext: xpForLevel(level + 1) - xp, // XP still needed for the next level
        // How far we are between this level and the next one, in percent
        levelProgress: Math.round(((xp - xpForLevel(level)) / (xpForLevel(level + 1) - xpForLevel(level))) * 100)
    };
}
