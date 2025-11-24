import React, { useEffect, useState } from "react";

export default function AdminAddLesson() {
  const API = "http://localhost:5000";

  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  useEffect(() => {
    fetch(`${API}/api/courses`).then(res => res.json()).then(data => setCourses(data));
  }, []);

  const addLesson = async () => {
    if (!courseId || !title) return alert("Выберите курс и введите название урока");

    const res = await fetch(`${API}/api/admin/lesson`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        admin: "admin",
        course_id: courseId,
        title,
        video_url: videoUrl
      })
    });
    const data = await res.json();
    alert(data.message || data.error);
    setTitle("");
    setVideoUrl("");
  };

  return (
    <div>
      <h2>Добавить Урок</h2>
      <select onChange={e => setCourseId(e.target.value)} value={courseId}>
        <option value="">Выбери курс</option>
        {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
      </select>
      <input placeholder="Название урока" value={title} onChange={e => setTitle(e.target.value)} />
      <input placeholder="Ссылка на видео" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} />
      <button onClick={addLesson}>Добавить урок</button>
    </div>
  );
}
