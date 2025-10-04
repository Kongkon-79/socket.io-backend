import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import Message from "./models/message.js";


dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

// Socket.IO setup
const io = new Server(server, {
  cors: { origin: "http://localhost:3000" },
});

// REST API: Get all messages
app.get("/api/messages", async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

// Socket.IO events
io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id);

  socket.on("message", async (data) => {
    console.log("💬 New message:", data);

    // Save message to DB
    const message = await Message.create({ text: data.text, user: data.user });

    // Send to all clients
    io.emit("message", message);
  });

  socket.on("disconnect", () => {
    console.log("🔴 User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
