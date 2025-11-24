import React, { useEffect, useState } from "react";

export default function AdminCourseList() {
  const API = "http://localhost:5000";
  const [courses, setCourses] = useState([]);

  // Получение списка курсов
  const fetchCourses = () => {
    fetch(`${API}/api/courses`)
      .then(res => res.json())
      .then(data => setCourses(data));
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // Удаление курса
  const deleteCourse = async (id) => {
    if (!window.confirm("Вы уверены, что хотите удалить курс?")) return;

    await fetch(`${API}/api/admin/course/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json", "X-Admin": "admin" }
    });

    fetchCourses(); // обновляем список после удаления
  };

  // Удаление урока
  const deleteLesson = async (lessonId) => {
    if (!window.confirm("Вы уверены, что хотите удалить урок?")) return;

    await fetch(`${API}/api/admin/lesson/${lessonId}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json", "X-Admin": "admin" }
    });

    fetchCourses(); // обновляем список после удаления
  };

  return (
    <div>
      <h2>Все курсы</h2>

      {courses.map(course => (
        <div
          key={course.id}
          style={{ marginBottom: 15, borderBottom: "1px solid #ccc", paddingBottom: 10 }}
        >
          <h3>
            {course.title}{" "}
            <button
              onClick={() => deleteCourse(course.id)}
              style={{ marginLeft: 10}}
            >
              Удалить курс
            </button>
          </h3>

          <ul>
            {course.lessons.map(lesson => (
              <li key={lesson.id} style={{ marginBottom: 5 }}>
                {lesson.title} —{" "}
                <a href={lesson.video_url} target="_blank" rel="noreferrer">Видео</a>{" "}
                <button
                  onClick={() => deleteLesson(lesson.id)}
                  style={{ marginLeft: 10}}
                >
                  Удалить урок
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
