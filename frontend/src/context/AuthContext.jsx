import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";
import { api } from "../lib/api.js";
import { useToast } from "./ToastContext.jsx";

// A context is a box any component can read from, without passing props down every level
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const showToast = useToast();
    const [user, setUser] = useState(null);       // the logged-in Supabase user, or null
    const [loading, setLoading] = useState(true); // true until we know if someone is logged in
    const [profile, setProfile] = useState(null); // name, role and picture from our own database

    // STEP 1: who is logged in?
    useEffect(() => {
        // On first load, ask Supabase if a saved session exists
        supabase.auth.getSession().then(({ data }) => {
            setUser(data.session?.user ?? null);
            setLoading(false);
        });
        // Afterwards, keep "user" updated whenever someone logs in or out
        const { data } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });
        return () => data.subscription.unsubscribe(); // cleanup when the app closes
    }, []); // [] = run this effect once

    const userId = user?.id;       // ?. gives undefined instead of an error when user is null
    const userEmail = user?.email;

    // STEP 2: when we know the user, get their profile from our backend
    useEffect(() => {
        if (!userId) return; // nobody is logged in
        api("/profile/me")
            .then(data => setProfile(data.profile))
            .catch(error => {
                showToast(error.message, true);
                // Use the email for now, so the menu can still be drawn. Never guess "admin"
                setProfile({ id: userId, full_name: "", email: userEmail, role: "student" });
            });
    }, [userId, userEmail, showToast]); // run again when another user logs in

    // Ends the session. onAuthStateChange above then sets user to null
    const logout = () => supabase.auth.signOut();

    // Only give out the profile if it belongs to the person who is logged in right now
    const myProfile = userId && profile?.id === userId ? profile : null;

    return (
        <AuthContext.Provider value={{ user, profile: myProfile, setProfile, loading, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

// Short helper so pages write: const { user } = useAuth();
// (The next line only tells the code checker that this file may also share a function)
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
