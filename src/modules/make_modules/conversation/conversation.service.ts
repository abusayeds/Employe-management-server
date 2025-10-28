import type { Types } from "mongoose";

import { ConversationModel } from "./conversation.model";
import type { IUser } from "../../basic_modules/user/user.interface";

export const ensureConversationsForEmployee = async (
  employee_id: Types.ObjectId | IUser,
  company_id: Types.ObjectId | IUser,
  branch_id: Types.ObjectId | IUser,
  userIds: Types.ObjectId[],
) => {
  try {
    console.log(userIds);
    const conversations = [];

    for (const userId of userIds) {
      // skip if employee and user are same
      if (userId.toString() === employee_id.toString()) {
        continue;
      }

      // check if conversation already exists between employee and this user
      const existingConversation = await ConversationModel.findOne({
        "participants.user_id": { $all: [employee_id, userId] },
        company_id,
        branch_id,
      });

      if (existingConversation) {
        console.log(`Conversation already exists for user ${userId.toString()}`);
        conversations.push(existingConversation);
        continue;
      }

      // create new conversation
      // const participants = [
      //   { user_id: employee_id, company_id, branch_id },
      //   { user_id: userId, company_id, branch_id },
      // ];

      const newConversation = await ConversationModel.create({
        participants: [employee_id, userId],
        user_id: employee_id,
        company_id,
        branch_id,
      });

      console.log(`Created conversation with user ${userId.toString()}`);
      conversations.push(newConversation);
    }

    return conversations;
  } catch (error) {
    console.error("Error ensuring conversations:", error);
    throw error;
  }
};

// get conversation for users

export const getEmployeeConversations = async (
  employee_id: Types.ObjectId | IUser,
  company_id: Types.ObjectId | IUser,
  branch_id: Types.ObjectId | null,
  search: string,
  page: number,
  limit: number,
) => {
  try {
    const skip = (page - 1) * limit;

    const query: {
      company_id: Types.ObjectId | IUser;
      participants: Types.ObjectId | IUser;
      branch_id?: Types.ObjectId | null;
    } = {
      company_id,
      participants: employee_id,
    };
    if (branch_id) {
      query.branch_id = branch_id;
    }

    const total = await ConversationModel.countDocuments(query);

    const conversations = await ConversationModel.find(query)
      .populate({
        path: "participants",
        model: "User",
        select: "name email phone image",
      })
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const filteredConversations = conversations
      .map((conv) => {
        const otherUser = conv.participants.find((p) => String(p._id) !== String(employee_id));

        return {
          _id: conv._id,
          company_id: conv.company_id,
          branch_id: conv.branch_id,
          last_message_id: conv.last_message_id,
          last_message_name: conv.last_message_text,
          is_blocked: conv.is_blocked,
          chatWith: otherUser || null,
          updated_at: conv.updated_at,
        };
      })
      .filter((conv: any) => {
        if (!search) {
          return true;
        }
        const name = conv.chatWith?.name?.toLowerCase() || "";
        return name.includes(search.toLowerCase());
      });

    return {
      conversations: filteredConversations,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    };
  } catch (error) {
    console.error("Error fetching conversations:", error);
    throw error;
  }
};

// export const getEmployeeConversations = async (
//   employee_id: any,
//   company_id: any,
//   branch_id: any,
//   search: string,
// ) => {
//   try {
//     const conversations = await ConversationModel.find({
//       company_id,
//       branch_id,
//       participants: employee_id,
//     })
//       .populate({
//         path: "participants",
//         model: "User",
//         select: "name email phone image",
//       })
//       .sort({ updatedAt: -1 })
//       .lean();

//     const filteredConversations = conversations
//       .map((conv) => {
//         const otherUser = conv.participants.find((p: any) => String(p._id) !== String(employee_id));

//         return {
//           _id: conv._id,
//           company_id: conv.company_id,
//           branch_id: conv.branch_id,
//           last_message_id: conv.last_message_id,
//           is_blocked: conv.is_blocked,
//           chatWith: (otherUser || null) as any,
//           updated_at: conv.updated_at,
//         };
//       })
//       .filter((conv) => {
//         if (!search) return true;
//         const name = conv.chatWith?.name?.toLowerCase() || "";
//         return name.includes(search.toLowerCase());
//       });

//     return filteredConversations;
//   } catch (error) {
//     console.error("Error fetching conversations:", error);
//     throw error;
//   }
// };

//  get user conversation between

// export const getConversationBetween = async (
//   employee_id: any,
//   user_id: any,
//   company_id: any,
//   branch_id: any,
// ) => {
//   try {
//     const conversation = await ConversationModel.findOne({
//       company_id,
//       branch_id,
//       "participants.user_id": { $all: [employee_id, user_id] },
//     }).populate("participants.user_id", "name email profileImage");

//     return conversation;
//   } catch (error) {
//     console.error("Error getting conversation:", error);
//     throw error;
//   }
// };
