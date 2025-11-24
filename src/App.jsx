import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Courses from "./components/Courses";
import CoursePage from "./components/CoursePage";
import LessonPage from "./components/LessonPage";
import Profile from "./components/Profile";
import AdminPanel from "./components/AdminPanel";
import PrivateRoute from "./components/PrivateRoute.jsx";
import './App.css';

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/" element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          } />

          <Route path="/courses" element={
            <PrivateRoute>
              <Courses />
            </PrivateRoute>
          } />

          <Route path="/course/:courseId" element={
            <PrivateRoute>
              <CoursePage />
            </PrivateRoute>
          } />

          <Route path="/lesson/:lessonId/:courseId" element={
            <PrivateRoute>
              <LessonPage />
            </PrivateRoute>
          } />

          <Route path="/profile" element={
            <PrivateRoute>
              <Profile />
            </PrivateRoute>
          } />

          <Route path="/admin" element={
            <PrivateRoute>
              <AdminPanel />
            </PrivateRoute>
          } />
        </Routes>
      </main>
    </>
  );
}
