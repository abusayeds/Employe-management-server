// import { Types, mongoose } from "mongoose";

import type { TEventOrHoliday } from "./eventOrHoliday.interface";
import { EventOrHolidayModel } from "./eventOrHoliday.model";
// import queryBuilder from "../../../builder/queryBuilder";
import { calculatePagination } from "../../../utils/utils";

const createEventOrHolidayDB = async (payload: TEventOrHoliday, company_id: string) => {
  const createEvent = await EventOrHolidayModel.create({ ...payload, company_id });
  return createEvent;
};
const allEventOrHolidayDB = async (company_id: string, query: Record<string, unknown>) => {
  console.log(query);
  const dbQuery: Record<string, unknown> = {};
  if (query.type) {
    dbQuery.type = query.type;
  }
  if (query.term) {
    dbQuery.title = new RegExp(query.term as string, "i");
  }
  // const holidayQuery = new queryBuilder(
  //   EventOrHolidayModel.find({ company_id: company_id }),
  //   query,
  // );
  query.title = new RegExp(query.term as string, "i");
  const holiday = await EventOrHolidayModel.find({
    company_id: company_id,
    ...dbQuery,
  })
    .skip(((Number(query.page) || 1) - 1) * (Number(query.limit) || 10))
    .limit(Number(query.limit) || 10)
    .sort({ createdAt: -1 });
  const totalDocuments = await EventOrHolidayModel.countDocuments({
    company_id: company_id,
    ...dbQuery,
  });
  // const holidayQuery = new queryBuilder(holiday, query);
  // console.log(holidayQuery);
  // const { totalData } = await holidayQuery.paginate(
  //   EventOrHolidayModel.find({ company_id: company_id }),
  // );
  // const all = await holidayQuery.modelQuery.exec();
  const currentPage = Number(query?.page) || 1;
  const limit = Number(query.limit) || 10;
  const pagination = calculatePagination({ totalData: totalDocuments, currentPage, limit });
  return {
    holiday,
    pagination,
  };
};

const updateEventOrHolidayDB = async (
  company_id: string,
  id: string,
  updateData: Partial<TEventOrHoliday>,
) => {
  const updated = await EventOrHolidayModel.findOneAndUpdate({ _id: id, company_id }, updateData, {
    new: true,
  });
  return updated;
};

const deleteEventOrHolidayDB = async (company_id: string, id: string) => {
  const deleted = await EventOrHolidayModel.findOneAndDelete({ _id: id, company_id });
  return deleted;
};

export const holidayService = {
  createEventOrHolidayDB,
  allEventOrHolidayDB,
  updateEventOrHolidayDB,
  deleteEventOrHolidayDB,
};
