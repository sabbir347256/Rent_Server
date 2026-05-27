import express from "express";
import { MessageController } from "./message.controller";

const router = express.Router();


router.get("/inbox/:userId", MessageController.getInboxList);

router.get("/:senderId/:receiverId", MessageController.getChatHistory);

export const MessageRoutes = router;