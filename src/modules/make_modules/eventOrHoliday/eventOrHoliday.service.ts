import queryBuilder from "../../../builder/queryBuilder";
import { TEventOrHoliday } from "./eventOrHoliday.interface";
import { EventOrHolidayModel } from "./eventOrHoliday.model";



const createEventOrHolidayDB = async (payload: TEventOrHoliday, company_id: string) => {
    const createEvent = await EventOrHolidayModel.create({ ...payload, company_id })
    return createEvent
}
const allEventOrHolidayDB = async (company_id: string, query: Record<string, unknown>) => {
    const holidayQuery = new queryBuilder(EventOrHolidayModel.find({ company_id: company_id }), query).filterByCreatedAt()
    const { totalData } = await holidayQuery.paginate(EventOrHolidayModel.find({ company_id: company_id }))
    const all = await holidayQuery.modelQuery.exec()
    const currentPage = Number(query?.page) || 1;
    const limit = Number(query.limit) || 10;
    const pagination = holidayQuery.calculatePagination({
        totalData,
        currentPage,
        limit,
    });
    return {
        all, pagination
    }
}

const updateEventOrHolidayDB = async (company_id: string, id: string, updateData: Partial<TEventOrHoliday>) => {
    const updated = await EventOrHolidayModel.findOneAndUpdate(
        { _id: id, company_id },
        updateData,
        { new: true }
    );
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
    deleteEventOrHolidayDB
};