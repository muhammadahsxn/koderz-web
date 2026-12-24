// The secret-key connection, so we can read roles reliably
const { supabaseAdmin } = require("../config/supabase");

// Runs AFTER requireAuth, so req.user already exists
async function requireAdmin(req, res, next) {
  // Look up this user's role in the profiles table
  const { data: profile, error } = await supabaseAdmin
    .from("profiles")
    .select("role")
    .eq("id", req.user.id)
    .maybeSingle();
  if (error) throw error; // database problem: errorHandler.js will answer

  // Not an admin? 403 means "I know who you are, but you're not allowed"
  if (!profile || profile.role !== "admin") {
    return res.status(403).json({ message: "Admin access only." });
  }
  next(); // is an admin: let the request continue
}

// Share it with the admin routes
module.exports = requireAdmin;
