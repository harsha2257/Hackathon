import React, { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export function LoginPage({ onLoginSuccess }) {
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "participant",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const ok = login(form.email, form.password, form.role);
    if (ok) {
      onLoginSuccess(form.role);
    } else {
      alert("Invalid credentials");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-200 p-6">
      <div className="bg-white p-8 shadow-xl rounded-xl w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-4">ConferenceHub Login</h2>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label>Email</label>
            <input
              type="email"
              name="email"
              onChange={handleChange}
              className="w-full border p-2 rounded"
            />
          </div>

          <div>
            <label>Password</label>
            <input
              type="password"
              name="password"
              onChange={handleChange}
              className="w-full border p-2 rounded"
            />
          </div>

          <div>
            <label>Login as</label>
            <select
              name="role"
              onChange={handleChange}
              className="w-full border p-2 rounded"
            >
              <option value="participant">Participant</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-purple-600 text-white py-2 rounded mt-3"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
