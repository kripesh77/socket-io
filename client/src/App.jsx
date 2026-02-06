import { Button, Container, TextField, Typography } from "@mui/material";
import { useMemo } from "react";
import { useState } from "react";
import { useEffect } from "react";
import { io } from "socket.io-client";
import "./App.css";

function App() {
  const socket = useMemo(() => io("http://localhost:3000"), []);

  const [message, setMessage] = useState("");

  useEffect(function () {
    socket.on("connect", () => {
      console.log(`Connected. Id: ${socket.id}`);
    });

    socket.on("welcome", (message) => {
      console.log(message);
    });

    socket.on("bye", (message) => {
      console.log(message);
    });

    socket.on("receiveMessage", (m) => {
      console.log(`${m.messageFrom} says: ${m.data}`);
      setMessage([...message, m.data]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    if (!message) return;

    socket.emit("message", message);
    setMessage("");
  }

  function handleJoinRoom(e) {
    e.preventDefault();
    if (!room) return;
    socket.emit("joinRoom", { room, message });
    setMessage("");
  }

  function handleLeaveRoom() {}

  return (
    <Container
      maxWidth="sm"
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "15px",
      }}
    >
      {room && (
        <Typography variant="h5" component="div" gutterBottom>
          {room}
        </Typography>
      )}
      {room ? (
        <Button onClick={handleLeaveRoom}>Clear Room</Button>
      ) : (
        <form onSubmit={handleJoinRoom}>
          <TextField
            color="success"
            id="outlined-basic"
            label="Room"
            variant="outlined"
            value={message}
            onChange={(e) => setRoom(e.target.value)}
          />
          <Button type="submit" variant="contained" color="primary">
            Join Room
          </Button>
        </form>
      )}
      <form onSubmit={handleSubmit}>
        <TextField
          color="success"
          id="outlined-basic"
          label="Message"
          variant="outlined"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <Button type="submit" variant="contained" color="primary">
          Send Message to room {room}
        </Button>
      </form>
    </Container>
  );
}

export default App;
