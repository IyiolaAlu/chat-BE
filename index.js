const express = require("express");
const http = require("http");
const dotenv = require("dotenv");
const { Server } = require("socket.io");
const cors = require("cors");
const mongoose = require("mongoose");
const  errHandler  = require('./middleware/errorHandler')
const { getRoomMessages, saveMessages } = require("./controller/messageContoller");
const jwt = require('jsonwebtoken')




// const { instrument } = require('@socket.io/admin-ui')

const app = express();
app.use(express.json())
dotenv.config();
const port = process.env.PORT;

mongoose
  .connect(process.env.MONGODB_URL)
  .then(() => {
    console.log("Database connected successfully");
  })
  .catch((err) => {
    console.log("Error connecting to database", err);
  });

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  },
});

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}))

io.on("connect", (socket) => {
  console.log(socket.id);

   try {
    const token = socket.handshake.auth.token;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = decoded;
  } catch (err) {
    console.log("Authentication failed:", err.message);
    socket.disconnect();  // Reject connection
    return;
  }

  

  socket.on("join-room", async (room, cb) => {
    socket.join(room);
    socket.currentRoom = room;
    cb(`${socket.id} Joined ${room}`);

    const history = await getRoomMessages(room)
    socket.emit('message-history', history)

    console.log(`Socket ${socket.id} joined room: ${room}`);
  });

  socket.on("send-message",async (data) => {
    if (!socket.currentRoom) {
      socket.broadcast.emit("receive-message", data);
    } else {
      const saved = await saveMessages({
      userId: socket.user.id,
      room: socket.currentRoom,
      content: data
      });

      io.to(socket.currentRoom).emit("receive-message", {
        ...saved.toObject(), 
        socketId: socket.id 
      });
    }
  });
});




const userRoutes = require('./routes/userRoutes');



app.use('/api/users', userRoutes)


app.use(errHandler)

server.listen(port, (err) => {
  if (err) {
    console.log("Error connecting to server", err);
  } else {
    console.log(`Server connected successfully on port ${port}`);
  }
});
