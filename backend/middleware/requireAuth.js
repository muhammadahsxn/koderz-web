// The public connection, and the function that makes a connection for one student
const { supabase, createUserClient } = require("../config/supabase");

// Checks the login before a route runs. Adds req.user (who) and req.db (a connection acting as them)
async function requireAuth(req, res, next) {
    // The browser sends its login pass in the "Authorization" header
    const authHeader = req.headers.authorization || "";

    // The pass must look like "Bearer <token>". If not, 401 means "log in first"
    if (!authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Please log in to continue." });
    }

    // Cut away "Bearer " to keep only the token
    const token = authHeader.slice("Bearer ".length).trim();

    // Ask Supabase: is this token genuine and not expired?
    const { data, error } = await supabase.auth.getUser(token);
    // Not genuine or too old: ask the user to log in again
    if (error || !data?.user) {
        return res.status(401).json({ message: "Your session has expired. Please log in again." });
    }

    req.user = data.user;                // who is calling
    req.db = createUserClient(token);    // a connection that acts as them
    next();                              // let the request continue
}

// Share it with every route that needs login
module.exports = requireAuth;
