import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

// Компонент обертка для защищённых страниц
export default function PrivateRoute({ children }) {
  const { user } = useAuth();

  // Если пользователь не залогинен — редирект на /login
  if (!user) return <Navigate to="/login" replace />;

  return children;
}
