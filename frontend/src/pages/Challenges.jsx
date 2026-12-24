import { useState } from "react";
import { Link } from "react-router-dom";
import { useApi } from "../hooks/useApi.js";
import { usePractice } from "../hooks/usePractice.js";
import { useTitle } from "../hooks/useTitle.js";
import { courseTone } from "../lib/courses.js";
import { DIFFICULTY, LANGUAGES } from "../lib/challenges.js";
import CourseIcon from "../components/CourseIcon.jsx";
import Icon from "../components/Icon.jsx";
import Stars from "../components/Stars.jsx";
import Loading from "../components/Loading.jsx";
import ErrorPage from "../components/ErrorPage.jsx";

// The list of all code challenges. It works without login
export default function Challenges() {
    useTitle("Code challenges");
    const { data, error } = useApi("/content/challenges");
    const { practice } = usePractice();             // which ones are solved
    const [language, setLanguage] = useState("");   // the filter: "" = all

    if (error) return <ErrorPage message={error} />;
    if (!data || !practice) return <Loading />;

    // Add solved: true/false to every challenge
    const challenges = data.challenges.map(item => ({ ...item, solved: practice.stars[`challenge-${item.id}`] > 0 }));
    const shown = challenges.filter(item => !language || item.language === language); // only the chosen language

    return (
        <main className="main">
            <div className="page-head">
                <div>
                    <h1>Code challenges</h1>
                    <p>Write real code and have it checked on the spot. {challenges.filter(c => c.solved).length} of {challenges.length} solved.</p>
                </div>
            </div>

            {/* The filter buttons */}
            <div className="pills" role="group" aria-label="Filter by language">
                <button type="button" className={`pill ${language === "" ? "active" : ""}`} aria-pressed={language === ""} onClick={() => setLanguage("")}>
                    <span className="round-icon"><Icon name="all" /></span>All
                </button>
                {/* Object.entries gives [key, value] pairs, like ["html", { name, slug }] */}
                {Object.entries(LANGUAGES).map(([key, { name, slug }]) => (
                    <button type="button" key={key} className={`pill ${language === key ? "active" : ""}`} aria-pressed={language === key}
                        onClick={() => setLanguage(key)}><CourseIcon slug={slug} />{name}</button>
                ))}
            </div>

            <div className="card-grid courses small-cards">
                {shown.map(challenge => {
                    const { name, slug } = LANGUAGES[challenge.language];
                    return (
                        <Link key={challenge.id} className={`card ${courseTone(slug)}`} to={`/challenges/${challenge.id}`}>
                            <div className="card-top">
                                <CourseIcon slug={slug} /><span>{name}</span>
                                {challenge.solved && <span className="badge">✓ Solved</span>}
                            </div>
                            <h2>{challenge.title}</h2>
                            {/* A harder challenge gives more stars */}
                            <div className="card-foot">
                                <span>{DIFFICULTY[challenge.difficulty]}</span>
                                <Stars count={challenge.solved ? challenge.difficulty : 0} total={challenge.difficulty} />
                            </div>
                        </Link>
                    );
                })}
            </div>
        </main>
    );
}
