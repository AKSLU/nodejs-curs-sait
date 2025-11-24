import React, { useState } from "react";

export default function AdminAddCourse() {
  const [title, setTitle] = useState("");
  const API = "http://localhost:5000";

  const addCourse = async () => {
    const res = await fetch(`${API}/api/admin/course`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        admin: "admin",
        title
      })
    });

    const data = await res.json();
    alert(data.message || data.error);
  };

  return (
    <div>
      <h2>Добавить курс</h2>
      <input
        placeholder="Название курса"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <button onClick={addCourse}>Добавить</button>
    </div>
  );
}
