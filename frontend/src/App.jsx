import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom"; // Routes = the switch, Route = one address

// The frame with the side bar, and the two guards
import Layout from "./components/Layout.jsx";
import RequireLogin from "./components/RequireLogin.jsx";
import RequireAdmin from "./components/RequireAdmin.jsx";

// One import per page
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Courses from "./pages/Courses.jsx";
import CourseDetail from "./pages/CourseDetail.jsx";
import Lesson from "./pages/Lesson.jsx";
import Quizzes from "./pages/Quizzes.jsx";
import Quiz from "./pages/Quiz.jsx";
import Profile from "./pages/Profile.jsx";
import Playground from "./pages/Playground.jsx";
import Challenges from "./pages/Challenges.jsx";
import Challenge from "./pages/Challenge.jsx";
import Play from "./pages/Play.jsx";
import Certificate from "./pages/Certificate.jsx";
import Admin from "./pages/Admin.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
  const { pathname } = useLocation(); // the current address, like "/courses/1"

  // Every time the address changes, start at the top of the new page
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    // Routes shows only the Route whose path matches the address bar
    <Routes>
      {/* Pages WITHOUT the side bar */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Pages WITH the side bar: Layout draws it around each page */}
      <Route element={<Layout />}>
        {/* Open for everyone */}
        <Route path="/playground" element={<Playground />} />
        <Route path="/challenges" element={<Challenges />} />
        <Route path="/challenges/:id" element={<Challenge />} />
        <Route path="/play" element={<Play />} />

        {/* Only for people who are logged in. ":id" is a changing part, like the 5 in /lessons/5 */}
        <Route element={<RequireLogin />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:id" element={<CourseDetail />} />
          <Route path="/lessons/:id" element={<Lesson />} />
          <Route path="/quizzes" element={<Quizzes />} />
          <Route path="/quizzes/:id" element={<Quiz />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/certificate/:id" element={<Certificate />} />

          {/* Only for admins */}
          <Route element={<RequireAdmin />}>
            <Route path="/admin" element={<Admin />} />
          </Route>
        </Route>
      </Route>

      {/* "*" matches every address that is not listed above */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
