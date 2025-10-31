import type { Request, Response } from "express";

import { role } from "./../../../utils/role";
import { getEmployeeConversations } from "./conversation.service";
import sendResponse from "../../../utils/sendResponse";
import { UserModel } from "../../basic_modules/user/user.model";

export const getEmployAllConversation = async (req: Request, res: Response) => {
  try {
    const employee_id = req.user._id;
    const search = (req.query.search as string) || "";
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const user = req.user;
    const userRole = user.role;
    // console.log)
    let result;
    const getEmployee = await UserModel.findOne({ _id: employee_id });
    if (userRole === role.company_owner) {
      result = await getEmployeeConversations(
        employee_id,
        getEmployee.company_id,
        null,
        search,
        page,
        limit,
        user,
      );
    } else {
      result = await getEmployeeConversations(
        employee_id,
        getEmployee.company_id,
        null,
        search,
        page,
        limit,
        user,
      );
    }
    // return sendResponse(res, {
    //   statusCode: 200,
    //   success: true,
    //   message: "Conversations retrieved successfully",
    //   data: result,
    // });
    return res.status(200).json({
      statusCode: 200,
      success: true,
      message: "Conversations retrieved successfully",
      data: result.conversations,
      paginanation: result.pagination,
    });
  } catch (error) {
    return sendResponse(res, {
      statusCode: 500,
      success: false,
      message: "Something went wrong",
      data: null,
    });
  }
};

// export const getCoversationByEmployeeId = async (req: Request, res: Response) => {
//   try {
//     const { employee_id } = req.params;
//     const { company_id, branch_id } = req.query;

//     const conversations = await getEmployeeConversations(employee_id, company_id, branch_id);

//     res.status(200).json({
//       success: true,
//       count: conversations.length,
//       data: conversations,
//     });
//   } catch (error: any) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };
