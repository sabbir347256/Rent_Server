import { Request, Response } from "express";
import { Message } from "./message.model";

export const MessageController = {

  getChatHistory: async (req: Request, res: Response) => {
    try {
      const { senderId, receiverId } = req.params;

      await Message.updateMany(
        { sender: receiverId, receiver: senderId, isRead: false },
        { $set: { isRead: true } }
      );

      const messages = await Message.find({
        $or: [
          { sender: senderId, receiver: receiverId },
          { sender: receiverId, receiver: senderId },
        ],
      })
        .sort({ createdAt: 1 })
        .populate("sender", "fullName profileImage")
        .populate("receiver", "fullName profileImage");

      res.status(200).json({
        success: true,
        message: "Chat history retrieved successfully",
        data: messages,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching chat history",
        error,
      });
    }
  },


  getInboxList: async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;

      const messages = await Message.find({
        $or: [{ sender: userId }, { receiver: userId }],
      })
        .populate("sender", "fullName profileImage")
        .populate("receiver", "fullName profileImage")
        .sort({ createdAt: -1 });

      const chatList = new Map();

      messages.forEach((msg: any) => {
        const partner =
          msg.sender._id.toString() === userId ? msg.receiver : msg.sender;

        const partnerId = partner._id.toString();

        if (!chatList.has(partnerId)) {
          chatList.set(partnerId, {
            _id: partnerId,
            fullName: partner.fullName,
            profileImage: partner.profileImage,
            lastMessage: msg.message,
            createdAt: msg.createdAt,
            isRead: msg.isRead
          });
        }
      });

      const finalInbox = Array.from(chatList.values());

      res.status(200).json({
        success: true,
        message: "Inbox list retrieved successfully",
        data: finalInbox,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching inbox list",
        error,
      });
    }
  },


  saveMessage: async (data: { sender: string; receiver: string; message: string }) => {
    try {
      const newMessage = await Message.create(data);
      return newMessage;
    } catch (error) {
      console.error("Error saving message:", error);
      return null;
    }
  }
};