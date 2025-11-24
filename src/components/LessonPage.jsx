import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

export default function LessonPage() {
  const { lessonId, courseId } = useParams();
  const { user } = useAuth();
  const API = "http://localhost:5000";
  const [videoUrl, setVideoUrl] = useState("");

  useEffect(() => {
    async function fetchLesson() {
      const res = await fetch(`${API}/api/courses`, { credentials: "include" });
      const courses = await res.json();
      const course = courses.find(c => c.id === parseInt(courseId));
      if (!course) return;
      const lesson = course.lessons.find(l => l.id === parseInt(lessonId));
      setVideoUrl(lesson?.video_url || "");
    }
    fetchLesson();

    if (user) {
      fetch(`${API}/api/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          username: user.username,
          courseId: parseInt(courseId),
          lessonId: parseInt(lessonId),
        }),
      }).catch(err => console.error(err));
    }
  }, [lessonId, courseId, user]);

  if (!videoUrl) return <p>Загрузка видео...</p>;

  return (
    <div style={{ padding: 40 }}>
      <h2>Урок #{lessonId}</h2>
      <iframe
        width="560"
        height="315"
        src={videoUrl}
        title="Video"
        frameBorder="0"
        allowFullScreen
      />
      <br /><br />
      <Link to={`/course/${courseId}`}>Назад к курсу</Link>
    </div>
  );
}
