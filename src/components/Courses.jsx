import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const API = "http://localhost:5000";

  useEffect(() => {
    fetch(`${API}/api/courses`)
      .then(res => res.json())
      .then(data => setCourses(data));
  }, []);

  return (
    <div style={{ padding: 40 }}>
      <h2>Все курсы</h2>
      {courses.map(course => (
        <div key={course.id}>
          <Link to={`/course/${course.id}`}>{course.title}</Link>
        </div>
      ))}
    </div>
  );
}
