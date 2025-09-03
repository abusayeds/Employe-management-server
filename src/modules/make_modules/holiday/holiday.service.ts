import queryBuilder from "../../../builder/queryBuilder";
import { THoliday } from "../holiday/holiday.interface";
import { HolidayModel } from "./holiday.model";



const createHolidayDB = async (payload: THoliday, company_id: string) => {
    const createEvent = await HolidayModel.create({ ...payload, company_id })
    return createEvent
}
const companyAllHolidaysDB = async (company_id: string, query: Record<string, unknown>) => {

    const holidayQuery = new queryBuilder(HolidayModel.find({ company_id: company_id }), query)
    const { totalData } = await holidayQuery.paginate(HolidayModel.find({ company_id: company_id }))
    const allHolidays = await holidayQuery.modelQuery.exec()
    const currentPage = Number(query?.page) || 1;
    const limit = Number(query.limit) || 10;
    const pagination = holidayQuery.calculatePagination({
        totalData,
        currentPage,
        limit,
    });
    return {
        allHolidays, pagination
    }
}

export const holidayService = {
    createHolidayDB,
    companyAllHolidaysDB
}