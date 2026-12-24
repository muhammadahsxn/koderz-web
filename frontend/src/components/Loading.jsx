// Grey shapes that stand in for a page while its data is loading
export default function Loading({ cards = 4 }) {
    return (
        <main className="main">
            {/* Screen readers can't see grey shapes, so they get this word */}
            <span className="sr-only">Loading...</span>

            {/* Two grey lines where the page title will be */}
            <div className="page-head">
                <div className="sk-lines">
                    <span className="sk sk-line" style={{ width: "min(420px, 80%)", height: 44 }} />
                    <span className="sk sk-line" style={{ width: "min(520px, 100%)", height: 14 }} />
                </div>
            </div>

            {/* Array.from makes a list with as many items as we want cards */}
            <div className="card-grid">
                {Array.from({ length: cards }, (_, index) => (
                    <div className="card sk-card" key={index}>
                        <div className="card-top"><span className="sk sk-circle" style={{ width: 40, height: 40 }} /></div>
                        <div className="sk-end"><span className="sk sk-line" style={{ width: "70%", height: 24 }} /></div>
                    </div>
                ))}
            </div>
        </main>
    );
}
