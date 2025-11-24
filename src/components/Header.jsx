import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header>
      <nav>
        <Link to="/" style={{ marginRight: 15 }}>Главная</Link>
        <Link to="/courses" style={{ marginRight: 15 }}>Курсы</Link>
        {user && <Link to="/profile" style={{ marginRight: 15 }}>Профиль</Link>}
        {user?.role === "admin" && (
          <Link to="/admin">Админ-панель</Link>
        )}
      </nav>

      <div>
        {user ? (
          <>
            <span style={{ marginRight: 10 }}>Привет, {user.name}</span>
            <button onClick={handleLogout}>Выход</button>
          </>
        ) : (
          <Link to="/login">Войти</Link>
        )}
      </div>
    </header>
  );
}
