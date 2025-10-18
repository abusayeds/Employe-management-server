import type { Types } from "mongoose";

import { WalletModel } from "./wallet.model";
import AppError from "../../../errors/AppError";

export const addToWallet = async (payload: { userId: Types.ObjectId; balance: number }) => {
  const isExist = await WalletModel.findOne({ userId: payload.userId });
  console.log("11111111111111111111111111122222222222", isExist);
  console.log(payload);

  if (!isExist) {
    throw new AppError(404, "Wallet not found");
  }
  const totalBalance = isExist.balance + payload.balance;
  const updatedVersion = isExist.version + 1;
  console.log(updatedVersion);
  if (isExist) {
    await WalletModel.updateOne(
      { userId: payload.userId },
      {
        userId: payload.userId,
        balance: totalBalance,
        version: updatedVersion,
      },
    );
  } else {
    await WalletModel.create({ userId: payload.userId, balance: payload.balance, version: 1 });
  }
};
