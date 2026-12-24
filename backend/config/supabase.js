// createClient makes a connection to our Supabase database
const { createClient } = require("@supabase/supabase-js");

// Read the three settings from .env (server.js loaded them already)
const supabaseUrl = process.env.SUPABASE_URL;
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
const secretKey = process.env.SUPABASE_SECRET_KEY;

// Stop immediately, with a clear message, if one is missing
if (!supabaseUrl || !publishableKey || !secretKey) {
  throw new Error("Missing settings in backend/.env: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY");
}

// The server does not remember logins, so switch those features off
const serverAuthOptions = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false };

// 1) Public connection: only used to check whether a login token is real
const supabase = createClient(supabaseUrl, publishableKey, { auth: serverAuthOptions });

// 2) Admin connection: secret key, ignores database rules. Server only, never the browser
const supabaseAdmin = createClient(supabaseUrl, secretKey, { auth: serverAuthOptions });

// 3) A connection that acts AS one student: database rules apply to them
function createUserClient(accessToken) {
  return createClient(supabaseUrl, publishableKey, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    auth: serverAuthOptions
  });
}

// Share the three connections with other files
module.exports = { supabase, supabaseAdmin, createUserClient };
