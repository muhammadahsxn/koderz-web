import { useEffect, useState } from "react";

// The same width as in css/responsive.css
const query = window.matchMedia("(max-width: 800px)");

// Our own hook: true on a narrow screen. It changes when the window is resized
export function useIsPhone() {
    const [isPhone, setIsPhone] = useState(query.matches);

    useEffect(() => {
        const update = () => setIsPhone(query.matches);
        query.addEventListener("change", update);
        return () => query.removeEventListener("change", update); // cleanup when the page is closed
    }, []);

    return isPhone;
}
