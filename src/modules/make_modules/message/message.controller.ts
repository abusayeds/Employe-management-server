import type { Request, Response } from "express";
import io from "socket.io";

import { MessageModel } from "./message.model";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { getSocketIO, getUserInfoFromSocket } from "../../../utils/socket";
import { UserModel } from "../../basic_modules/user/user.model";
import { ConversationModel } from "../conversation/conversation.model";
export const sendMessage = catchAsync(async (req: Request, res: Response) => {
  const { conversation_id } = req.params;
  const sender_id = req.user.id;
  const user = req.user;
  const { message } = req.body;
  const file = req.file;

  // Build attachment object
  const attachment = file
    ? {
        url: `images/${file.filename}`,
        type: file.mimetype.startsWith("image")
          ? "image"
          : file.mimetype.startsWith("video")
            ? "video"
            : "file",
        name: file.originalname,
        size: file.size,
      }
    : null;
  const conversation = await ConversationModel.findById(conversation_id);
  if (!conversation) {
    throw new AppError(400, "Conversation not found");
  }
  const exist = conversation?.participants.includes(user._id);
  if (!exist) {
    throw new AppError(400, "You are not authorized to send the meessage");
  }
  // Create message
  const createMessage = await MessageModel.create({
    conversation_id,
    sender_id,
    message_text: message,
    attachments: attachment || null, // single object
  });

  // Update last message in conversation
  // const conversation = await ConversationModel.findByIdAndUpdate(
  //   conversation_id,
  //   {
  //     last_message_id: createMessage._id,
  //     last_message_text: createMessage.message_text,
  //     updated_at: new Date(),
  //   },
  //   { upsert: true },
  // );
  conversation.last_message_id = createMessage._id;
  ((conversation.last_message_text = createMessage.message_text),
    // console.log(user);
    await conversation?.save());
  // console.log(conversation);
  const opponentUser = conversation?.participants.filter((item) => {
    // console.log(String(item), String(user?.employee._id));
    return String(item) !== String(user?._id);
  });

  // console.log(opponentUser[0]);
  const userInfo = getUserInfoFromSocket(String(opponentUser[0]));
  const userInfo2 = getUserInfoFromSocket(String(user._id));
  const io = getSocketIO();
  if (String(userInfo?.socketId)) {
    io.to(String(userInfo?.socketId)).emit(`conversation:${conversation_id}`, createMessage);
  }
  if (String(userInfo2?.socketId)) {
    io.to(String(userInfo2?.socketId)).emit(`conversation:${conversation_id}`, createMessage);
  }
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Message sent successfully",
    data: createMessage,
  });
});

// export const getMyMessage = async (req: Request, res: Response) => {
//   const sender_id = req.user.id;
//   const { conversation_id } = req.params;
//   console.log(sender_id);
//   console.log(conversation_id);

//   const getMessages = await MessageModel.find({ sender_id, conversation_id });

//   return sendResponse(res, {
//     statusCode: 200,
//     success: true,
//     message: "all messages reterive successfully",
//     data: getMessages,
//   });
// };
export const getMyMessage = async (req: Request, res: Response) => {
  try {
    const sender_id = req.user.id;
    const { conversation_id } = req.params;

    // Pagination setup
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const getMessages = await MessageModel.find({ conversation_id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate<{
        sender_id: { name: string; email: string; image?: string };
      }>("sender_id", "name email image")
      .lean();

    const totalMessages = await MessageModel.countDocuments({ conversation_id });

    // const conversation = await ConversationModel.findById(conversation_id).populate(
    //   "participants",
    //   "_id",
    // );

    // const otherParticipantId = conversation?.participants.find(
    //   (p) => p._id.toString() !== sender_id,
    // );

    // let otherParticipant = null;
    // if (otherParticipantId) {
    //   otherParticipant = await UserModel.findById(otherParticipantId._id).select(
    //     "name email image",
    //   );
    // }

    // return sendResponse(res, {
    //   statusCode: 200,
    //   success: true,
    //   message: "Messages retrieved successfully",
    //   data: {
    //     otherParticipant, // fully populated user info
    //     messages: getMessages,
    //     pagination: {
    //       total: totalMessages,
    //       page,
    //       limit,
    //       totalPages: Math.ceil(totalMessages / limit),
    //       hasNextPage: page * limit < totalMessages,
    //       hasPrevPage: page > 1,
    //     },
    //   },
    // });

    return res.status(200).json({
      statusCode: 200,
      success: true,
      message: "Messages retrieved successfully",
      data: getMessages,

      pagination: {
        total: totalMessages,
        page,
        limit,
        totalPages: Math.ceil(totalMessages / limit),
        hasNextPage: page * limit < totalMessages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    return sendResponse(res, {
      statusCode: 500,
      success: false,
      message: "something went wrong",
      data: null,
    });
  }
};
