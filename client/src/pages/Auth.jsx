import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Auth() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", password: "" });
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (mode === "register") {
        await api.post("/auth/register", form);
        setMode("login");
        setMsg("Registered! Please log in.");
      } else {
        const res = await api.post("/auth/login", form);
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(res.data.user));
        navigate("/chat");
      }
    } catch (err) {
      setMsg(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="card auth">
      <h2>{mode === "login" ? "Login to ChatSpace" : "Create account"}</h2>
      <form onSubmit={handleSubmit}>
        <input name="username" placeholder="Username" onChange={handleChange} />
        <input name="password" type="password" placeholder="Password" onChange={handleChange} />
        <button type="submit">{mode === "login" ? "Login" : "Register"}</button>
      </form>
      <p className="hint">{msg}</p>
      <p className="switch">
        {mode === "login" ? "No account? " : "Have an account? "}
        <span onClick={() => { setMode(mode === "login" ? "register" : "login"); setMsg(""); }}>
          {mode === "login" ? "Register" : "Login"}
        </span>
      </p>
    </div>
  );
}