import queryBuilder from '../../../builder/queryBuilder';
import { role } from '../../../utils/role';
import { IUser } from '../../basic_modules/user/user.interface';
import { UserModel } from '../../basic_modules/user/user.model';
import { TEmployee } from '../employee/employee.interface';
import { TAnnouncement } from "./announcement.interface";
import { AnnouncementModel } from "./announcement.model";



const createAnnouncementDB = async (payload: TAnnouncement, company_id: string,) => {
    const createAnnouncement = await AnnouncementModel.create({ ...payload, company_id })
    return createAnnouncement
}
const allAnnouncementDB = async (id: string, userRole: string, query: Record<string, unknown>) => {
    let announcementQuery
    let totalDatas
    const currentPage = Number(query?.page) || 1;
    const limit = Number(query.limit) || 10;
    if (userRole === role.company_owner) {
        announcementQuery = new queryBuilder(AnnouncementModel.find({ company_id: id }), query).sort()
        const { totalData } = await announcementQuery.paginate(AnnouncementModel.find({ company_id: id }))
        totalDatas = totalData
    } else {
        const user: IUser = await UserModel.findById(id).populate("employee")
        const employee = user.employee as TEmployee
        console.log(employee.company_id);

        announcementQuery = new queryBuilder(AnnouncementModel.find({ company_id: employee.company_id }), query).sort()
        const { totalData } = await announcementQuery.paginate(AnnouncementModel.find({ company_id: employee.company_id }))
        totalDatas = totalData
    }
    const announcement = await announcementQuery.modelQuery.exec()

    const pagination = announcementQuery.calculatePagination({
        totalData: totalDatas,
        currentPage,
        limit,
    });
    return { pagination, announcement, };
}

export const announcementService = {
    createAnnouncementDB,
    allAnnouncementDB
}
