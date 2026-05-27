import { Server } from "socket.io";
import { MessageController } from "../modules/message/message.controller";

const onlineUsers = new Map();

export const socketConfig = (io: Server) => {
  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    socket.on("join", (userId: string) => {
      onlineUsers.set(userId, socket.id);
    });

    socket.on("send_message", async (data) => {
      const { sender, receiver, message } = data;

      const savedMsg = await MessageController.saveMessage({ sender, receiver, message });

      const receiverSocketId = onlineUsers.get(receiver);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("receive_message", savedMsg);
      }
      
      socket.emit("message_sent", savedMsg);
    });

    socket.on("disconnect", () => {
      for (let [userId, socketId] of onlineUsers.entries()) {
        if (socketId === socket.id) {
          onlineUsers.delete(userId);
          break;
        }
      }
      console.log("User disconnected");
    });
  });
};