import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useTitle } from "../hooks/useTitle.js";
import Navbar from "../components/Navbar.jsx";

// The three course cards: [colour, title, text]
const COURSES = [
    ["html", "HTML", "Structure pages with headings, links, images and forms."],
    ["css", "CSS", "Style them with color, spacing, Flexbox and Grid."],
    ["javascript", "JavaScript", "Make them respond with functions, events and the DOM."]
];

// The first page a visitor sees
export default function Home() {
    useTitle("");
    const { user } = useAuth();                       // null when nobody is logged in
    const [clicked, setClicked] = useState(false);    // was the example button clicked?

    return (
        <div className="shell landing">
            <Navbar />

            <main>
                <section className="hero">
                    <div>
                        <h1>Learn to build for the web</h1>
                        <p className="lead">Short lessons in HTML, CSS and JavaScript. Read one, change the code, and see it run in your browser.</p>
                        <div className="hero-actions">
                            {/* Members go on learning, visitors make an account */}
                            <Link to={user ? "/dashboard" : "/signup"} className="btn btn-primary">
                                {user ? "Continue learning" : "Start learning free"}
                            </Link>
                            <Link to="/play" className="btn btn-outline">Play the coding game</Link>
                        </div>
                    </div>

                    {/* An example of code with its result below. The tok-... classes colour the words.
                        {"..."} is needed because < and { have a special meaning in JSX; "\n" starts a new line */}
                    <div className="demo">
                        <pre className="demo-code">
                            <span className="tok-tag">{"<button"}</span> <span className="tok-attr">id</span>=<span className="tok-str">"hello"</span><span className="tok-tag">{">"}</span>Click me<span className="tok-tag">{"</button>"}</span>{"\n\n"}
                            <span className="tok-tag">{"<script>"}</span>{"\n  "}
                            <span className="tok-key">const</span> btn = document.getElementById(<span className="tok-str">"hello"</span>);{"\n"}
                            {"  btn.onclick = () => {\n    btn.textContent = "}<span className="tok-str">"You ran it!"</span>{";\n  };\n"}
                            <span className="tok-tag">{"</script>"}</span>
                        </pre>
                        <div className="demo-result">
                            {/* Clicking changes the state, and React then draws the new text */}
                            <button type="button" id="demoButton" onClick={() => setClicked(true)}>
                                {clicked ? "You ran it!" : "Click me"}
                            </button>
                        </div>
                    </div>
                </section>

                <section className="card-grid landing-cards" aria-label="Courses">
                    {/* map() makes one card for each course in the list above */}
                    {COURSES.map(([tone, title, text]) => (
                        <Link key={tone} className={`card tone-${tone}`} to={user ? "/courses" : "/signup"}>
                            <div className="card-top">Course</div>
                            <h2>{title}</h2>
                            <p>{text}</p>
                        </Link>
                    ))}
                    <Link className="card tone-other" to="/play">
                        <div className="card-top">Game</div>
                        <h2>Beeline</h2>
                        <p>Write JavaScript to steer a bee through 12 gardens. No account needed.</p>
                    </Link>
                </section>
            </main>

            <footer className="site-footer">Koderz.</footer>
        </div>
    );
}
