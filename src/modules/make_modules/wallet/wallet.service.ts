import type { Types } from "mongoose";

import { WalletModel } from "./wallet.model";

export const addToWallet = async (payload: { userId: Types.ObjectId; balance: number }) => {
  const isExist = await WalletModel.findOne({ userId: payload.userId });
  // if (!isExist) {
  //   throw new AppError(404, "Wallet not found");
  // }
  if (isExist) {
    const totalBalance = isExist.balance + payload.balance;
    const updatedVersion = isExist.version + 1;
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
