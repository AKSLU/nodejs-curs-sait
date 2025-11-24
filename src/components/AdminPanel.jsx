import React, { useEffect, useState } from "react";
import { useAuth } from "../components/AuthContext";
import AdminAddCourse from "../components/AdminAddCourse";
import AdminAddLesson from "../components/AdminAddLesson";
import AdminCourseList from "../components/AdminCourseList";

export default function AdminPanel() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("courses");

  // Проверка роли
  if (!user || user.role !== "admin") {
    return <h2>Доступ запрещён</h2>;
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>Админ-панель</h1>

      <div style={{ display: "flex", gap: 20, marginTop: 20 }}>
        <button onClick={() => setActiveTab("courses")}>Все Курсы</button>
        <button onClick={() => setActiveTab("addCourse")}>Добавить курс</button>
        <button onClick={() => setActiveTab("addLesson")}>Добавить урок</button>
      </div>

      <hr />

      {activeTab === "courses" && <AdminCourseList />}
      {activeTab === "addCourse" && <AdminAddCourse />}
      {activeTab === "addLesson" && <AdminAddLesson />}
    </div>
  );
}
