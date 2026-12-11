import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import api, { SERVER } from "../api";

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const socketRef = useRef(null);
  const bottomRef = useRef(null);
  const typingTimer = useRef(null);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    api
      .get("/messages")
      .then((res) => setMessages(res.data))
      .catch(() => navigate("/login"));

    const socket = io(SERVER, { auth: { token } });
    socketRef.current = socket;

    socket.on("receive_message", (msg) =>
      setMessages((prev) => [...prev, msg])
    );
    socket.on("online_users", (list) => setOnlineUsers(list));
    socket.on("user_typing", (name) =>
      setTypingUsers((prev) => (prev.includes(name) ? prev : [...prev, name]))
    );
    socket.on("user_stop_typing", (name) =>
      setTypingUsers((prev) => prev.filter((n) => n !== name))
    );
    socket.on("connect_error", () => navigate("/login"));

    return () => socket.disconnect();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleChange = (e) => {
    setText(e.target.value);
    socketRef.current.emit("typing");
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      socketRef.current.emit("stop_typing");
    }, 1500);
  };

  const send = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    socketRef.current.emit("send_message", text);
    socketRef.current.emit("stop_typing");
    clearTimeout(typingTimer.current);
    setText("");
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="card">
      <div className="top">
        <h2>ChatSpace</h2>
        <button className="logout" onClick={logout}>Logout</button>
      </div>

      <div className="online-bar">
        {onlineUsers.map((u) => (
          <span key={u} className="chip">
            <span className="dot" /> {u === user.username ? "You" : u}
          </span>
        ))}
      </div>

      <div className="messages">
        {messages.map((m, i) => (
          <div
            key={m._id || i}
            className={m.senderName === user.username ? "msg mine" : "msg"}
          >
            <small>{m.senderName}</small>
            <p>{m.text}</p>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="typing">
        {typingUsers.length > 0 &&
          `${typingUsers.join(", ")} ${typingUsers.length > 1 ? "are" : "is"} typing...`}
      </div>

      <form onSubmit={send} className="row">
        <input
          placeholder="Type a message..."
          value={text}
          onChange={handleChange}
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}