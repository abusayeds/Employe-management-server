import type { TAnnouncement } from "./announcement.interface";
import { AnnouncementModel } from "./announcement.model";
import queryBuilder from "../../../builder/queryBuilder";
import { role } from "../../../utils/role";
import type { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import type { TBranch } from "../branch/branch.interface";
import type { TEmployee } from "../employee/employee.interface";

const createAnnouncementDB = async (payload: TAnnouncement, creator_id: string, user: IUser) => {
  let dbPayload;
  if (user.role === role.branch) {
    const branch = user.branch as TBranch;
    creator_id = branch._id?.toString() as string;
    if (branch) {
      dbPayload = { ...payload, branch_id: branch._id, company_id: branch.company_id };
    }
  } else {
    dbPayload = { ...payload, company_id: creator_id };
  }
  const createAnnouncement = await AnnouncementModel.create(dbPayload);
  return createAnnouncement;
};
const allAnnouncementDB = async (user: IUser, userRole: string, query: Record<string, unknown>) => {
  let announcementQuery;
  let totalDatas;
  const currentPage = Number(query?.page) || 1;
  const limit = Number(query.limit) || 10;

  if (userRole === role.company_owner) {
    console.log(user._id);
    announcementQuery = new queryBuilder(AnnouncementModel.find({ company_id: user._id }), query)
      // .populate(")
      .sort();
    const { totalData } = await announcementQuery.paginate(
      AnnouncementModel.find({ company_id: user._id }),
    );
    totalDatas = totalData;
  } else if (userRole === role.branch) {
    announcementQuery = new queryBuilder(
      AnnouncementModel.find({ branch_id: user.branch }),
      query,
    ).sort();
    const { totalData } = await announcementQuery.paginate(
      AnnouncementModel.find({ branch_id: user.branch }),
    );
    totalDatas = totalData;
  } else {
    // const user: IUser = await UserModel.findById(user._id).populate("employee");
    const employee = user.employee as TEmployee;
    announcementQuery = new queryBuilder(
      AnnouncementModel.find({ company_id: employee.company_id }),
      query,
    ).sort();
    const { totalData } = await announcementQuery.paginate(
      AnnouncementModel.find({ company_id: employee.company_id }),
    );
    totalDatas = totalData;
  }
  const announcement = await announcementQuery.modelQuery.exec();
  const pagination = announcementQuery.calculatePagination({
    totalData: totalDatas,
    currentPage,
    limit,
  });
  return { pagination, announcement };
};

export const announcementService = {
  createAnnouncementDB,
  allAnnouncementDB,
};
