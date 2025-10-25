// import { Types, mongoose } from "mongoose";

import { get } from "http";

import { an } from "@faker-js/faker/dist/airline-CHFQMWko";
import moment from "moment";

import type { TEventOrHoliday } from "./eventOrHoliday.interface";
import { EventOrHolidayModel } from "./eventOrHoliday.model";
// import queryBuilder from "../../../builder/queryBuilder";
import { calculatePagination } from "../../../utils/utils";
import type { IUser } from "../../basic_modules/user/user.interface";
import { monthRange } from "../employee/utils";

function getDatesBetween(startDate: any, endDate: any, data: any): any[] {
  const dates = [];
  const currentDate = moment(startDate);

  while (currentDate.isSameOrBefore(endDate, "day")) {
    dates.push({ date: currentDate.format("YYYY-MM-DD"), data });
    currentDate.add(1, "day");
  }

  return dates;
}
const createEventOrHolidayDB = async (payload: TEventOrHoliday, company_id: string) => {
  const createEvent = await EventOrHolidayModel.create({ ...payload, company_id });
  return createEvent;
};
const allEventOrHolidayDB = async (
  company_id: string,
  query: Record<string, unknown>,
  user: IUser,
) => {
  const monthInfo = (query.month as string) || new Date().getMonth().toString();
  const year = Number(query.year as string) || new Date().getFullYear();

  const monthName = moment().month(Number(monthInfo)).format("MMMM");
  const { startOfMonth, endOfMonth } = monthRange(monthName, year);
  const dbQuery: Record<string, unknown> = {};
  if (query.type) {
    dbQuery.type = query.type;
  }
  if (query.term) {
    dbQuery.title = new RegExp(query.term as string, "i");
  }
  if (monthInfo || year) {
    dbQuery["createdAt"] = { $gte: startOfMonth, $lte: endOfMonth };
  }
  console.log(dbQuery);
  // const holidayQuery = new queryBuilder(
  //   EventOrHolidayModel.find({ company_id: company_id }),
  //   query,
  // );
  query.title = new RegExp(query.term as string, "i");
  const holiday = await EventOrHolidayModel.find({
    company_id: company_id,
    ...dbQuery,
    createdAt: { $gte: startOfMonth, $lte: endOfMonth },
  })
    .skip(((Number(query.page) || 1) - 1) * (Number(query.limit) || 10))
    .limit(Number(query.limit) || 10)
    .sort({ createdAt: -1 });
  const totalDocuments = await EventOrHolidayModel.countDocuments({
    company_id: company_id,
    ...dbQuery,
  });
  const everyDay = getDatesBetween(startOfMonth, endOfMonth, null);
  // console.log(getDatesBetween(startOfMonth, endOfMonth));
  const allEventDates = holiday.flatMap((item) =>
    item.start_date && item.end_date ? getDatesBetween(item.start_date, item.end_date, item) : [],
  );

  const everyDays = everyDay.map((date) => {
    const eventMatch = allEventDates.find((event) => event.date === date.date);

    if (eventMatch) {
      return { date: date.date, data: eventMatch.data, type: eventMatch.data.type };
    }

    const isWeekend = ["Saturday", "Sunday"].includes(moment(date.date).format("dddd"));

    return { date: date.date, data: null, type: isWeekend ? "weekends" : "weekdays" };
  });
  // console.log(everyDays);
  // const holidayQuery = new queryBuilder(holiday, query);
  // console.log(holidayQuery);
  // const { totalData } = await holidayQuery.paginate(
  //   EventOrHolidayModel.find({ company_id: company_id }),
  // );
  // const all = await holidayQuery.modelQuery.exec();
  const currentPage = Number(query?.page) || 1;
  const limit = Number(query.limit) || 10;
  const pagination = calculatePagination({ totalData: totalDocuments, currentPage, limit });
  let responseObject;
  if (user.role === "employee") {
    responseObject = holiday;
  } else {
    responseObject = { list: holiday, calender: everyDays };
  }
  return {
    info: responseObject,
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
