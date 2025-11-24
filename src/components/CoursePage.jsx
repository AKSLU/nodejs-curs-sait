import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

export default function CoursePage() {
  const { courseId } = useParams();
  const { user } = useAuth();
  const [lessons, setLessons] = useState([]);
  const [completedLessons, setCompletedLessons] = useState([]);
  const API = "http://localhost:5000";

  useEffect(() => {
    async function fetchCourse() {
      const res = await fetch(`${API}/api/courses`, { credentials: "include" });
      const courses = await res.json();
      const course = courses.find(c => c.id === parseInt(courseId));
      if (course) setLessons(course.lessons);

      if (user) {
        const userCourse = user.courses.find(c => c.id === parseInt(courseId));
        setCompletedLessons(userCourse?.lessonsCompleted || []);
      }
    }
    fetchCourse();
  }, [courseId, user]);

  return (
    <div style={{ padding: 40 }}>
      <h2>Курс #{courseId}</h2>
      {lessons.map(lesson => (
        <div key={lesson.id}>
          <Link to={`/lesson/${lesson.id}/${courseId}`}>
            {lesson.title} {completedLessons.includes(lesson.id) ? "✅" : ""}
          </Link>
        </div>
      ))}
      <br />
      <Link to="/courses">Назад к курсам</Link>
    </div>
  );
}
