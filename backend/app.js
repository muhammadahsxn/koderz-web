// Express builds the server, cors controls which websites may call it
const express = require("express");
const cors = require("cors");
// Two tools that come with Node: fs looks at files on the disk, path builds folder addresses
const fs = require("fs");
const path = require("path");
// Our own two functions for "not found" and for errors
const { notFound, errorHandler } = require("./middleware/errorHandler");

const PORT = process.env.PORT || 5000;   // the port from .env, or 5000 if none is set
const app = express();                   // create our app

// Which websites may call this API. CLIENT_ORIGIN in .env can list them, separated by commas.
// If it is empty we allow React's dev server (5173) and this server itself
const allowedOrigins = (process.env.CLIENT_ORIGIN ||
    `http://localhost:5173,http://127.0.0.1:5173,http://localhost:${PORT}`)
    .split(",").map(o => o.trim());

app.use(cors({ origin: allowedOrigins }));      // allow those websites
app.use(express.json({ limit: "200kb" }));      // read JSON bodies, max 200 KB

// Is the server alive?
app.get("/api/health", (req, res) => {
    res.json({ message: "Welcome to Koderz API!", status: "Running successfully" });
});

// What the browser needs to log in. Both are public; NEVER add the secret key here
app.get("/api/config", (req, res) => {
    res.json({
        supabaseUrl: process.env.SUPABASE_URL,
        supabasePublishableKey: process.env.SUPABASE_PUBLISHABLE_KEY
    });
});

// Each address group is handled by its own file
app.use("/api/courses", require("./routes/courses"));
app.use("/api/lessons", require("./routes/lessons"));
app.use("/api/quizzes", require("./routes/quizzes"));
app.use("/api/profile", require("./routes/profile"));
app.use("/api/dashboard", require("./routes/dashboard"));
app.use("/api/practice", require("./routes/practice"));
app.use("/api/content", require("./routes/content"));
app.use("/api/admin", require("./routes/admin"));

app.use("/api", notFound);   // unknown /api address -> JSON 404

// The folder where "npm run build" puts the finished React site
const siteFolder = path.join(__dirname, "..", "frontend", "dist");

// Only if the React site was built (on Render it always is). During development we use Vite on 5173
if (fs.existsSync(siteFolder)) {
    // Send the real files: index.html, JavaScript, CSS and pictures
    app.use(express.static(siteFolder));

    // Any other address, like /dashboard, gets index.html. React Router then shows the right page
    app.get("/{*anyPath}", (req, res) => {
        res.sendFile("index.html", { root: siteFolder });
    });
}

app.use(errorHandler);       // LAST: turns every error above into a JSON answer

module.exports = app;        // share the app; server.js starts it
