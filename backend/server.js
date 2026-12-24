require("dotenv").config();         // FIRST: load .env before other files read it
const app = require("./app");       // our app
const PORT = process.env.PORT || 5000; // the port from .env, or 5000 if none is set

// Start listening for requests
app.listen(PORT, () => {
    console.log(`Koderz running at http://localhost:${PORT}`);
});
