import {
  Button,
  Container,
  ListItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useMemo } from "react";
import { useState } from "react";
import { useEffect } from "react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import "./App.css";

function App() {
  const socket = useMemo(() => io("http://localhost:3000"), []);

  const [message, setMessage] = useState("");
  const [roomText, setRoomText] = useState("");
  const [room, setRoom] = useState("");
  const [chat, setChat] = useState([]);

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

    socket.on("messageFromRoom", (m) => {
      if (m && m.joinMessage) {
        toast(m.joinMessage);
        return;
      } else {
        setChat((c) => [...c, { from: m.messageFrom, msg: m.message }]);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  function handleSubmitMessage(e) {
    e.preventDefault();
    if (!message) return;

    if (room) {
      socket.emit("messageToRoom", { message, room });
    } else {
      socket.emit("message", message);
    }
    setMessage("");
  }

  function handleJoinRoom(e) {
    e.preventDefault();
    if (!roomText) return;
    socket.emit("joinRoom", roomText);
    setRoom(roomText);
    setRoomText("");
  }

  function handleLeaveRoom() {
    socket.emit("leaveRoom", room);
    setRoom("");
    setChat([]);
    setRoomText("");
  }

  return (
    <Container maxWidth="sm" className="container">
      {room && (
        <Typography variant="h5" component="div" gutterBottom>
          {room}
        </Typography>
      )}
      {room ? (
        <Button onClick={handleLeaveRoom}>Leave Room</Button>
      ) : (
        <form onSubmit={handleJoinRoom}>
          <TextField
            id="outlined-basic"
            label="Room"
            variant="outlined"
            value={roomText}
            onChange={(e) => setRoomText(e.target.value)}
          />
          <Button type="submit" variant="contained" color="primary">
            Join Room
          </Button>
        </form>
      )}
      {room && (
        <form onSubmit={handleSubmitMessage} className="messageForm">
          <TextField
            id="outlined"
            label="Message"
            variant="outlined"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <Button type="submit" variant="contained" color="primary">
            Send Message
          </Button>
        </form>
      )}
      <Stack spacing={2} className="stack">
        {chat.length > 0 ? (
          <ul className="stackWrapper">
            {chat.map((c, i) => {
              return (
                <ListItem
                  key={`${c.from}${c.msg}${i}`}
                  className={`listItem ${c.from === socket.id ? "sender" : ""}`}
                >
                  <div>{c.msg}</div>
                </ListItem>
              );
            })}
          </ul>
        ) : null}
      </Stack>
    </Container>
  );
}

export default App;
