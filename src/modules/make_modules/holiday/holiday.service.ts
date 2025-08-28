import { TEvent } from "./holiday.interface"
import { EventModel } from "./holiday.model"

const createEventDB = async (payload: TEvent, company_id: string) => {
    const createEvent = await EventModel.create({ ...payload, company_id })
    return createEvent
}

export const eventService = {
    createEventDB
}