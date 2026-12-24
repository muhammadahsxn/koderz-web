import { Link } from "react-router-dom";
import { percentOf } from "../../lib/format.js";
import Icon from "../Icon.jsx";

// One card: how much of the game or the challenges is done
function PracticeCard({ to, tone, icon, title, done, total, word, badge }) {
    return (
        // --pct is a CSS variable: the darker part of the card is that wide
        <Link className={`card card-progress tone-${tone}`} style={{ "--pct": `${percentOf(done, total)}%` }} to={to}>
            <div className="card-top">
                <span className="round-icon"><Icon name={icon} /></span>
                <span>{total ? `${done} of ${total} ${word}` : `${done} ${word}`}</span>
                {badge && <span className="badge">{badge}</span>}
            </div>
            <h3>{title}</h3>
        </Link>
    );
}

// The two practice cards of the dashboard
export default function PracticeCards({ rewards }) {
    return (
        <div className="card-grid small-cards">
            <PracticeCard to="/play" tone="javascript" icon="play" title="Beeline game"
                done={rewards.levels} total={rewards.levelTotal} word="levels" badge={`${rewards.gameStars} stars`} />
            <PracticeCard to="/challenges" tone="css" icon="challenges" title="Code challenges"
                done={rewards.challenges} total={rewards.challengeTotal} word="solved" />
        </div>
    );
}
