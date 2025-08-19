import { TAnnouncement } from "./announcement.interface"
import { AnnouncementModel } from "./announcement.model"



const createAnnouncementDB = async (payload: TAnnouncement, company_id: string) => {
    const createAnnouncement = await AnnouncementModel.create({ ...payload, company_id })
    return createAnnouncement
}

export const announcementService = {
    createAnnouncementDB
}
