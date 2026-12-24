import { useState } from "react";

// The bar between code and output. Drag it to make one side wider.
// split = width of the code side in percent
export default function Splitter({ split, setSplit, bodyRef }) {
    const [dragging, setDragging] = useState(false);

    // Keep the width between 25% and 75%
    const change = percent => setSplit(Math.min(75, Math.max(25, Math.round(percent))));

    function handleMove(event) {
        if (!dragging) return;
        const area = bodyRef.current.getBoundingClientRect(); // place and size of the whole work area
        change((event.clientX - area.left) / area.width * 100);
    }

    // Start and stop. The class "dragging" keeps the iframe from catching the mouse
    function handleDown(event) {
        event.target.setPointerCapture(event.pointerId); // keep following the mouse outside the bar
        setDragging(true);
        bodyRef.current.classList.add("dragging");
    }
    function handleUp() {
        setDragging(false);
        bodyRef.current.classList.remove("dragging");
    }

    // The arrow keys work too
    function handleKey(event) {
        if (event.key === "ArrowLeft") change(split - 5);
        if (event.key === "ArrowRight") change(split + 5);
    }

    return (
        <div className="splitter" role="separator" tabIndex="0" aria-orientation="vertical" aria-label="Width of the code area"
            aria-valuemin="25" aria-valuemax="75" aria-valuenow={split} title="Drag to resize. Double-click to reset."
            onPointerDown={handleDown} onPointerMove={handleMove} onLostPointerCapture={handleUp}
            onDoubleClick={() => setSplit(50)} onKeyDown={handleKey} />
    );
}
