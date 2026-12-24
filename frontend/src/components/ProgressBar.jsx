// A bar that is filled for "percent" (0 to 100)
export default function ProgressBar({ percent }) {
    return (
        // The aria values tell a screen reader how full the bar is
        <div className="progress-track" role="progressbar" aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100">
            <div className="progress-fill" style={{ width: `${percent}%` }} />
        </div>
    );
}
