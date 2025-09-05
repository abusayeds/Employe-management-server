import queryBuilder from "../../../builder/queryBuilder"
import { CollaboratorModel } from "../collaborator/collaborator.model"
import { compamySearchField } from "../company/company-constant"
import { CompanyModel } from "../company/company.model"
import { EmployeeModel } from "../employee/employee.model"

const superAdminDashboardDB = async () => {
    const totalEarning = 0
    const totalCompany = await CompanyModel.countDocuments()
    const totalEmployee = await EmployeeModel.countDocuments()
    const totalCollaborator = await CollaboratorModel.countDocuments()
    return {
        totalEarning,
        totalCompany,
        totalCollaborator,
        totalEmployee,
        monthlyEarning: "comming soon"
    }
}

const superAdminCompanyListDB = async (query: Record<string, unknown>) => {
    const allCompanyQuery = new queryBuilder(
        CompanyModel.find().select("-isBranch -attachement -updatedAt -createdAt").populate({ path: "user_id", select: "email" }), query
    ).search(compamySearchField).fields().filter().sort()
    const { totalData } = await allCompanyQuery.paginate(CompanyModel.find())
    const companyList = await allCompanyQuery.modelQuery.exec()
    const currentPage = Number(query?.page) || 1;
    const limit = Number(query.limit) || 10;
    const pagination = allCompanyQuery.calculatePagination({
        totalData,
        currentPage,
        limit,
    });
    return {
        pagination,
        companyList
    }

}

export const superAdminService = {
    superAdminDashboardDB,
    superAdminCompanyListDB
}