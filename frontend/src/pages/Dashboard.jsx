import { useAuth } from "../context/AuthContext.jsx";
import { useApi } from "../hooks/useApi.js";
import { usePractice } from "../hooks/usePractice.js";
import { useTitle } from "../hooks/useTitle.js";
import { computeRewards } from "../lib/rewards.js";
import Loading from "../components/Loading.jsx";
import ErrorPage from "../components/ErrorPage.jsx";
import UpNext from "../components/dashboard/UpNext.jsx";
import Stats from "../components/dashboard/Stats.jsx";
import PracticeCards from "../components/dashboard/PracticeCards.jsx";
import Badges from "../components/dashboard/Badges.jsx";
import QuizResults from "../components/QuizResults.jsx";
import Rail from "../components/dashboard/Rail.jsx";

// The student's overview. This page loads the data and gives each part to a small component
export default function Dashboard() {
    useTitle("Dashboard");
    const { profile } = useAuth();
    const { data, error } = useApi("/dashboard"); // all numbers in ONE answer
    const { practice } = usePractice();           // the stars of the game and the challenges

    if (error) return <ErrorPage message={error} />;
    if (!data || !practice || !profile) return <Loading />; // wait until all three are here

    const rewards = computeRewards(data, practice);               // XP, level, streak, badges
    const firstName = profile.full_name?.trim().split(/\s+/)[0];  // the text before the first space

    return (
        <>
            <main className="main">
                <div className="page-head">
                    <h1>Keep building,<br />{firstName || "friend"}</h1>
                </div>

                <UpNext data={data} />

                <h2 className="section-title">Your progress</h2>
                <Stats stats={data.stats} />

                <h2 className="section-title">Practice</h2>
                <PracticeCards rewards={rewards} />

                <h2 className="section-title">Badges</h2>
                <Badges badges={rewards.badges} />

                <h2 className="section-title">Recent quiz results</h2>
                <QuizResults quizzes={data.recent_quizzes} />
            </main>

            {/* The panel on the right */}
            <Rail data={data} profile={profile} rewards={rewards} practiceTimes={practice.times} />
        </>
    );
}
