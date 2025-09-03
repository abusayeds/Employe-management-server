import queryBuilder from "../../../builder/queryBuilder"
import { TEvent } from "./event.interface"
import { EventModel } from "./event.model"

const createEventDB = async (payload: TEvent, company_id: string) => {
    const createEvent = await EventModel.create({ ...payload, company_id })
    return createEvent
}

const companyAllEventsDB = async (company_id: string, query: Record<string, unknown>) => {

    const eventQuery = new queryBuilder(EventModel.find({ company_id: company_id }), query)
    const { totalData } = await eventQuery.paginate(EventModel.find({ company_id: company_id }))
    const allEvents = await eventQuery.modelQuery.exec()
    const currentPage = Number(query?.page) || 1;
    const limit = Number(query.limit) || 10;
    const pagination = eventQuery.calculatePagination({
        totalData,
        currentPage,
        limit,
    });
    return {
        allEvents, pagination
    }
}
export const eventService = {
    createEventDB,
    companyAllEventsDB
}