import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";

const PORT = 3000;
const JWT_SECRET = "ultra-secret-32-char-long-string";
const fe_url = "http://localhost:5173";

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: { origin: fe_url, methods: ["GET", "POST"], credentials: true },
});

app.use(cors({ origin: fe_url, methods: ["GET", "POST"], credentials: true }));

app.get("/", (req, res) => {
  res.send("Hello");
});

// Not a convention, i know !!!
app.get("/login", (req, res) => {
  const token = jwt.sign({ id: "asfasfasf" }, JWT_SECRET);
  res
    .cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    })
    .json({ message: "Logged in" });
});

io.use((socket, next) => {
  cookieParser()(socket.request, socket.response, (err) => {
    if (err) next(err);

    const token = socket.request.cookies.token;
    if (!token) {
      next(new Error("Authentication Error"));
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    next();
  });
});

io.on("connection", (socket) => {
  console.log("User connected. Id: ", socket.id);

  socket.broadcast.emit("welcome", `${socket.id} is connected to the server`);
  socket.emit("welcome", "Welcome to the server");

  socket.on("message", (message) => {
    console.log(message);
    socket.broadcast.emit("receiveMessage", {
      messageFrom: socket.id,
      message,
    });
  });

  socket.on("joinRoom", (room) => {
    socket.join(room);
    console.log(`User ${socket.id}, joined the room ${room} `);
    io.to(room).emit("messageFromRoom", {
      joinMessage: `${socket.id} joined the room`,
    });
  });

  socket.on("messageToRoom", ({ message, room }) => {
    io.to(room).emit("messageFromRoom", {
      messageFrom: socket.id,
      message,
    });
  });

  socket.on("leaveRoom", (room) => {
    socket.leave(room);
    io.to(room).emit("messageFromRoom", {
      joinMessage: `${socket.id} left the room`,
    });
    console.log(`${socket.id} left the room ${room}`);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected. Id: ", socket.id);

    socket.broadcast.emit(
      "bye",
      `${socket.id} is disconnected from the server`,
    );
  });
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
