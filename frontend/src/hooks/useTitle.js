import { useEffect } from "react";

// Our own hook: sets the text on the browser tab. Use: useTitle("Courses");
export function useTitle(title) {
    useEffect(() => {
        document.title = title ? `${title} | Koderz` : "Koderz";
    }, [title]); // run again only when the title changes
}
