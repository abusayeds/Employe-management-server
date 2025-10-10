// withdraw.controller.ts
import type { Request, Response } from "express";

import { WithdrawModel } from "./withdraw.model";
import { EarningModel } from "../earning/earning.model"; // adjust path

export const requestWithdraw = async (req: Request, res: Response) => {
  try {
    const { collaborator_id, amount, method, accountInfo } = req.body;

    // Check if collaborator has enough earnings
    const totalEarnings = await EarningModel.aggregate([
      { $match: { collaborator_id } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const balance = totalEarnings[0]?.total || 0;
    if (amount > balance) {
      return res.status(400).json({
        success: false,
        message: "Insufficient balance for withdrawal",
      });
    }

    const withdraw = await WithdrawModel.create({
      collaborator_id,
      earning_id: req.body.earning_id,
      amount,
      method,
      accountInfo,
    });

    res.status(201).json({
      success: true,
      message: "Withdrawal request submitted successfully",
      data: withdraw,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal server error", error });
  }
};
