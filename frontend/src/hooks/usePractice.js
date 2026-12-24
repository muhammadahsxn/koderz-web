import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { loadPractice, savePractice } from "../lib/practice.js";

// Our own hook: gives a page the stars, and a function to save new ones
export function usePractice() {
    const { user, loading } = useAuth();
    const showToast = useToast();
    const [practice, setPractice] = useState(null); // null until the stars are loaded
    const userId = user?.id;

    useEffect(() => {
        if (loading) return; // first wait until we know who is logged in
        let active = true;
        loadPractice(userId).then(result => { if (active) setPractice(result); });
        return () => { active = false; }; // cleanup: ignore an answer that comes too late
    }, [userId, loading]);

    // Saves a result, but only when it is better than the old one
    function saveStars(item, count) {
        if (count <= (practice.stars[item] || 0)) return;
        setPractice({ ...practice, stars: { ...practice.stars, [item]: count } }); // show it at once
        savePractice(userId, item, count).catch(error => showToast(error.message, true));
    }

    return { practice, saveStars };
}
