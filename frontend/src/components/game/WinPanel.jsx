import { Link } from "react-router-dom";
import { plural } from "../../lib/format.js";
import Stars from "../Stars.jsx";

// Shown on top of the garden when a level is solved
export default function WinPanel({ win, par, isLast, onNext, onStay }) {
    return (
        <div className="win-panel" role="status">
            <Stars count={win.stars} />
            <h2>{isLast ? "The whole garden is in bloom" : "In full bloom"}</h2>
            <p>
                You used {plural(win.blocks, "block")}.
                {win.stars < 3 && ` Use ${par} or fewer for three stars.`}
            </p>
            <div className="card-actions">
                {/* After the last level there is no next one, so point to the challenges */}
                {isLast
                    ? <Link className="btn btn-primary btn-sm" to="/challenges">Try a challenge</Link>
                    : <button type="button" className="btn btn-primary btn-sm" onClick={onNext}>Next level</button>}
                <button type="button" className="btn btn-outline btn-sm" onClick={onStay}>Keep editing</button>
            </div>
        </div>
    );
}
