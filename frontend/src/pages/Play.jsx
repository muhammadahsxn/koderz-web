import { useState } from "react";
import { useApi } from "../hooks/useApi.js";
import { usePractice } from "../hooks/usePractice.js";
import { useTitle } from "../hooks/useTitle.js";
import Stars from "../components/Stars.jsx";
import Loading from "../components/Loading.jsx";
import ErrorPage from "../components/ErrorPage.jsx";
import GameLevel from "../components/game/GameLevel.jsx";

// Loads the Beeline game. It works without login
export default function Play() {
    useTitle("Beeline");
    const { data, error } = useApi("/content/game-levels");
    const { practice, saveStars } = usePractice(); // the stars that were earned before

    if (error) return <ErrorPage message={error} />;
    if (!data || !practice) return <Loading />;
    if (!data.levels.length) return <ErrorPage message="There are no levels yet." />;
    return <Game levels={data.levels} stars={practice.stars} saveStars={saveStars} />;
}

// The row of level buttons, and the level that is open
function Game({ levels, stars, saveStars }) {
    const starsOf = index => stars[`game-${levels[index].id}`] || 0;

    // Start at the first level that is not solved yet (findIndex gives -1 when all are solved)
    const [current, setCurrent] = useState(() => Math.max(0, levels.findIndex((_, index) => !starsOf(index))));

    // A level is open when it is the first one, or the one before it is solved, or it is solved itself
    const isUnlocked = index => index === 0 || starsOf(index - 1) > 0 || starsOf(index) > 0;
    const total = levels.reduce((sum, _, index) => sum + starsOf(index), 0); // all stars together

    return (
        <main className="main">
            <div className="page-head game-head">
                <div>
                    <h1>Beeline</h1>
                    <p>Write JavaScript to guide the bee. Every flower needs pollen.</p>
                </div>
                <span className="badge">{total} of {levels.length * 3} stars</span>
            </div>

            <div className="level-picker" role="group" aria-label="Levels">
                {levels.map((level, index) => (
                    <button type="button" key={level.id} disabled={!isUnlocked(index)} onClick={() => setCurrent(index)}
                        className={`level-button ${index === current ? "active" : ""} ${starsOf(index) ? "done" : ""}`}
                        aria-label={`Level ${index + 1}: ${level.title}${isUnlocked(index) ? "" : ", locked"}`}>
                        <strong>{index + 1}</strong><Stars count={starsOf(index)} />
                    </button>
                ))}
            </div>

            {/* key: every level gets a fresh GameLevel, so its state starts again */}
            <GameLevel key={levels[current].id} level={levels[current]} number={current + 1}
                isLast={current === levels.length - 1}
                onNext={() => setCurrent(current + 1)}
                onWin={count => saveStars(`game-${levels[current].id}`, count)} />
        </main>
    );
}
