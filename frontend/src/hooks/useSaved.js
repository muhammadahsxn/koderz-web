import { useEffect, useState } from "react";

// Our own hook: works like useState, but also remembers the value in this browser (localStorage).
// Use: const [size, setSize] = useSaved("koderz-size", 15);
export function useSaved(key, startValue) {
    const [value, setValue] = useState(() => {
        try {
            // localStorage keeps text, JSON.parse turns it back into a value. Nothing saved: use startValue
            return JSON.parse(localStorage.getItem(key)) ?? startValue;
        } catch {
            return startValue; // the saved text was broken
        }
    });

    // Save again every time the value changes
    useEffect(() => {
        localStorage.setItem(key, JSON.stringify(value));
    }, [key, value]);

    return [value, setValue];
}
