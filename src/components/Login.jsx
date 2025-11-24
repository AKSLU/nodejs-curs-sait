// Login.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [gradientAngle, setGradientAngle] = useState(0);
  const navigate = useNavigate();
  const { login } = useAuth();
  const API = "http://localhost:5000";

  // анимация фона
  useEffect(() => {
    const interval = setInterval(() => {
      setGradientAngle(prev => prev + 0.5);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
        credentials: "include"
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Ошибка входа");

      login(data);
      navigate("/profile");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div
      className="login-page"
      style={{
        background: `linear-gradient(${gradientAngle}deg, #ff6b6b, #f7d794, #6a82fb, #fc5c7d)`,
      }}
    >
      <form onSubmit={handleLogin}>
        <h2>Авторизация</h2>
        <input
          placeholder="Логин"
          value={username}
          onChange={e => setUsername(e.target.value)}
          required
        />
        <input
          placeholder="Пароль"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        <button type="submit">Войти</button>
        {error && <p>{error}</p>}
      </form>
    </div>
  );
}
