import { Link } from "react-router-dom";
import { courseTone } from "../../lib/courses.js";
import Icon from "../Icon.jsx";

// All badges. An earned one has a colour, the others are grey
export default function Badges({ badges }) {
    return (
        <div className="badge-grid">
            {badges.map(badge => {
                const className = `badge-item ${badge.earned ? `earned ${courseTone(badge.tone)}` : ""}`;
                // The inside is the same for every badge
                const content = (
                    <>
                        <span className="round-icon"><Icon name={badge.icon} /></span>
                        <span><strong>{badge.name}</strong><small>{badge.earned && !badge.link ? "Earned" : badge.about}</small></span>
                    </>
                );
                // An earned certificate is a link, every other badge is just a box
                return badge.link
                    ? <Link key={badge.name} className={className} to={badge.link}>{content}</Link>
                    : <div key={badge.name} className={className}>{content}</div>;
            })}
        </div>
    );
}
