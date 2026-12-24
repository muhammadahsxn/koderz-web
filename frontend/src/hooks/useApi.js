import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api.js";

// Our own hook: loads data from the backend when a page opens.
// Use: const { data, error, reload } = useApi("/courses");
export function useApi(path) {
    const [result, setResult] = useState({ path: "", data: null, error: "" }); // the last answer
    const [count, setCount] = useState(0); // goes up by 1 each time we want to load again

    useEffect(() => {
        let active = true; // becomes false when the page is closed or the path changes

        api(path)
            .then(data => { if (active) setResult({ path, data, error: "" }); })
            .catch(error => { if (active) setResult({ path, data: null, error: error.message }); });

        return () => { active = false; }; // cleanup: ignore an answer that arrives too late
    }, [path, count]); // run again when the path or the counter changes

    const reload = useCallback(() => setCount(old => old + 1), []); // ask the backend again

    // An answer that belongs to another path is old: act as if we are still loading
    if (result.path !== path) return { data: null, error: "", reload };
    return { data: result.data, error: result.error, reload };
}
