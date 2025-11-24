// Profile.jsx
import React, { useEffect, useState } from "react";
import { useAuth } from "./AuthContext.jsx";

export default function Profile() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const API = "http://localhost:5000";

  useEffect(() => {
    async function fetchCourses() {
      const res = await fetch(`${API}/api/courses`, { credentials: "include" });
      const data = await res.json();
      setCourses(data);
    }
    fetchCourses();
  }, []);

  if (!user) return <p>Загрузка...</p>;

  return (
    <div className="profile-page">
      <div className="profile-header">
        <h2>Профиль</h2>
        <div className="user-info">
          <p><strong>Имя:</strong> {user.name}</p>
          <p><strong>Должность:</strong> {user.position}</p>
        </div>
      </div>

      <div className="courses-section">
        <h3>Курсы</h3>
        <ul className="courses-list">
          {courses.map(course => (
            <li key={course.id} className="course-card">
              <h4>{course.title}</h4>
              <p>Пройдено уроков: {user.courses.find(c => c.id === course.id)?.lessonsCompleted?.length || 0}/{course.lessons.length}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
