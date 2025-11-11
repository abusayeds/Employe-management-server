// eslint-disable-next-line @typescript-eslint/no-explicit-any
// withdraw.service.ts
import type { TWithdraw } from "./withdraw.interface";
import { WithdrawModel } from "./withdraw.model";

// export const getWithdraws = async (page = 1, limit = 10, term: string, status: string,): Promise<{
// eslint-disable-next-line @typescript-eslint/no-explicit-any
//   data: any[];
//   total: number;
//   page: number;
//   limit: number;
// }> => {
//   const skip = (page - 1) * limit;
//   console.log(term);
//   const [data, total] = await Promise.all([
//     WithdrawModel.aggregate([
//       {
//         $lookup: {
//           from: "earnings",
//           localField: "earning_id",
//           foreignField: "_id",
//           as: "earning",
//         },
//       },
//       { $unwind: "$earning" },
//       {
//         $lookup: {
//           from: "users",
//           localField: "collaborator_id",
//           foreignField: "_id",
//           as: "collaborator",
//         },
//       },
//       { $unwind: "$collaborator" },
//       {
//         $lookup: {
//           from: "users",
//           localField: "earning.company_id",
//           foreignField: "_id",
//           as: "company",
//         },
//       },
//       { $unwind: "$company" },

//       // // Lookup purchase plan from earning.purchasePlan_id
//       // {
//       //   $lookup: {
//       //     from: "purchaseplans", // <-- make sure this matches actual collection name
//       //     localField: "earning.purchasePlan_id",
//       //     foreignField: "_id",
//       //     as: "purchasePlan",
//       //   },
//       // },
//       // { $unwind: "$purchasePlan" },
//       {
//         $lookup: {
//           from: "companies",
//           localField: "company.company",
//           foreignField: "_id",
//           as: "companyInfo",
//         },
//       },
//       { $unwind: "$companyInfo" },
//       {
//         $lookup: {
//           from: "collaborators", // <-- make sure this matches actual collection name
//           localField: "collaborator.collaborator",
//           foreignField: "_id",
//           as: "collaboratorInfo",
//         },
//       },
//       { $unwind: "$collaboratorInfo" },
//       {
//         $match: {
//           $or: [
//             { "companyInfo.name": new RegExp(term, "i") },
//             { "collaborator.name": new RegExp(term, "i") },
//             { status: status },
//           ],
//         },
//       },
//       {
//         $project: {
//           _id: 1,
//           amount: 1,
//           method: 1,
//           accountInfo: 1,
//           status: 1,
//           requestedAt: 1,
//           processedAt: 1,
//           createdAt: 1,
//           updatedAt: 1,
//           // companyInfo: 1,
//           company_name: "$companyInfo.name",
//           company_email: "$company.email",
//           // subscriptionType: "$purchasePlan.name",
//           collaborator: {
//             _id: "$collaborator._id",
//             name: "$collaboratorInfo.name",
//             email: "$collaborator.email",

//             percentage: "$collaboratorInfo.commission_range",
//           },
//           //   collaboratorInfo: 1,
//         },
//       },
//       { $sort: { requestedAt: -1 } },
//       { $skip: skip },
//       { $limit: limit },
//     ]),
//     WithdrawModel.countDocuments(), // Total count
//   ]);
//   return {
//     data,
//     total,
//     page,
//     limit,
//   };
// };


export const addWithdrawToDb = async (payload: TWithdraw) => {
  await WithdrawModel.create(payload);
};
