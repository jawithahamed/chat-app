require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");
const Message = require("./models/Message");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", require("./routes/auth"));
app.use("/api/messages", require("./routes/messages"));

app.get("/", (req, res) => res.send("ChatSpace API is running"));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("DB error:", err.message));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

io.use((socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    socket.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    next(new Error("Unauthorized"));
  }
});

const online = new Map();

io.on("connection", (socket) => {
  const name = socket.user.username;
  online.set(name, (online.get(name) || 0) + 1);
  io.emit("online_users", [...online.keys()]);

  socket.on("send_message", async (text) => {
    try {
      if (!text || !text.trim()) return;
      const msg = await Message.create({
        sender: socket.user.id,
        senderName: name,
        text,
      });
      io.emit("receive_message", msg);
    } catch (err) {
      console.log("Message error:", err.message);
    }
  });

  socket.on("typing", () => socket.broadcast.emit("user_typing", name));
  socket.on("stop_typing", () => socket.broadcast.emit("user_stop_typing", name));

  socket.on("disconnect", () => {
    const count = (online.get(name) || 1) - 1;
    if (count <= 0) online.delete(name);
    else online.set(name, count);
    io.emit("online_users", [...online.keys()]);
    socket.broadcast.emit("user_stop_typing", name);
  });
});

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));