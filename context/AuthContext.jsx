import { createContext, useContext, useEffect, useState } from "react";
import { userService } from "../lib/localStorage.js";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // {email, role}

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("conference_user"));
    if (savedUser) setUser(savedUser);
  }, []);

  const login = (email, password, role) => {
    // simple demo authentication
    if (role === "admin" && email === "admin@gmail.com" && password === "admin123") {
      const userData = { email, role: "admin" };
      setUser(userData);
      localStorage.setItem("conference_user", JSON.stringify(userData));
      return true;
    }

    if (role === "participant" && email === "user@gmail.com" && password === "user123") {
      const userData = { email, role: "participant" };
      setUser(userData);
      localStorage.setItem("conference_user", JSON.stringify(userData));
      return true;
    }

    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("conference_user");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
