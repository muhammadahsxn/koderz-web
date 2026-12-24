import { Link } from "react-router-dom";
import { percentOf } from "../../lib/format.js";
import Icon from "../Icon.jsx";

// One card: how much of something is done
function PracticeCard({ to, tone, icon, title, done, total, word }) {
    return (
        // --pct is a CSS variable: the darker part of the card is that wide
        <Link className={`card card-progress tone-${tone}`} style={{ "--pct": `${percentOf(done, total)}%` }} to={to}>
            <div className="card-top">
                <span className="round-icon"><Icon name={icon} /></span>
                <span>{total ? `${done} of ${total} ${word}` : `${done} ${word}`}</span>
            </div>
            <h3>{title}</h3>
        </Link>
    );
}

// The practice card of the dashboard: the code challenges
export default function PracticeCards({ rewards }) {
    return (
        <div className="card-grid courses small-cards">
            <PracticeCard to="/challenges" tone="css" icon="challenges" title="Code challenges"
                done={rewards.challenges} total={rewards.challengeTotal} word="solved" />
        </div>
    );
}
