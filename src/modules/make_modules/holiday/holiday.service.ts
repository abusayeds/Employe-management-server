import { THoliday } from "./holiday.interface"
import { HolidayModel } from "./holiday.model"


const createHolidayDB = async (payload: THoliday, company_id: string) => {
    const createEvent = await HolidayModel.create({ ...payload, company_id })
    return createEvent
}

export const holidayService = {
    createHolidayDB
}