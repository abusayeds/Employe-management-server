import { CollaboratorModel } from "../collaborator/collaborator.model"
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








export const superAdminService = {
    superAdminDashboardDB,

}