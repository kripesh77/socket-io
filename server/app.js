import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";

const PORT = 3000;

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"], credentials: true },
});

app.use(cors());

app.get("/", (req, res) => {
  res.send("Hello");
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

  socket.on("joinRoom", ({ room, message }) => {
    socket.join(room);
    console.log(`User ${socket.id}, joined the room ${room} `);
    io.to(room).emit("message", message);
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
