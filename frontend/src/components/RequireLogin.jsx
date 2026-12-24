import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Loading from "./Loading.jsx";

// A guard: pages inside it open only for people who are logged in.
// This is for comfort. The real protection is requireAuth in the backend
export default function RequireLogin() {
    const { user, loading } = useAuth();

    if (loading) return <Loading />;                      // still asking Supabase
    if (!user) return <Navigate to="/login" replace />;   // not logged in: go to the login page
    return <Outlet />;                                    // logged in: show the page
}
