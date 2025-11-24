import React, { useEffect, useState } from "react";
import { useAuth } from "./AuthContext.jsx";
import "../App.css";

export default function Dashboard() {
  const { user, login } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [username, setUsername] = useState(user?.username || "");
  const [name, setName] = useState(user?.name || "");
  const [password, setPassword] = useState("");
  const API = "http://localhost:5000";

  // Загружаем курсы и заявки
  useEffect(() => {
    async function fetchCourses() {
      const res = await fetch(`${API}/api/courses`, { credentials: "include" });
      const data = await res.json();
      setCourses(data);

      // Одобренные курсы
      const enrolled = user?.courses?.map(c => c.id) || [];
      setEnrolledCourses(enrolled);

      // Заявки в ожидании одобрения
      const pending = user?.courses?.filter(c => !enrolled.includes(c.id))?.map(c => c.id) || [];
      setPendingRequests(pending);
    }
    fetchCourses();
  }, [user]);

  // Отправка заявки на курс
  const requestCourse = async (courseId) => {
    const res = await fetch(`${API}/api/request_course`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: user.username, courseId })
    });
    const data = await res.json();
    if (res.ok) {
      alert("Заявка отправлена администратору");
      setPendingRequests(prev => [...prev, courseId]);
    } else {
      alert(data.message || "Ошибка при отправке заявки");
    }
  };

  // Сохранение профиля
  const saveProfile = async () => {
    const res = await fetch(`${API}/api/profile/${user.username}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, name, password })
    });
    const data = await res.json();
    if (res.ok) {
      alert("Профиль обновлен!");
      login({ ...user, username, name });
      setPassword("");
    } else {
      alert(data.message || "Ошибка при обновлении профиля");
    }
  };

  if (!user) return <p>Загрузка...</p>;

  return (
    <div className="dashboard-page">
      <h2>Личный кабинет</h2>

      <section className="profile-section glass-card">
        <h3>Ваш профиль</h3>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Имя" />
        <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Логин" />
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Новый пароль" />
        <button onClick={saveProfile}>Сохранить профиль</button>
      </section>

      <section className="courses-section">
        <h3>Доступные курсы</h3>
        <ul className="courses-list">
          {courses.map(course => {
            const isEnrolled = enrolledCourses.includes(course.id);
            const isPending = pendingRequests.includes(course.id);

            const lessonsCompleted = user.courses?.find(c => c.id === course.id)?.lessonsCompleted?.length || 0;
            const progress = Math.round((lessonsCompleted / course.lessons.length) * 100);

            return (
              <li key={course.id} className="course-card glass-card">
                <div className="course-header">
                  <h4>{course.title}</h4>
                  {!isEnrolled && !isPending && (
                    <button onClick={() => requestCourse(course.id)}>Записаться</button>
                  )}
                  {isPending && <span>Ожидает одобрения...</span>}
                </div>

                {isEnrolled && (
                  <>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                    </div>
                    <p>{lessonsCompleted}/{course.lessons.length} уроков пройдено</p>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
