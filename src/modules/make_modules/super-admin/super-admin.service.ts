/* eslint-disable @typescript-eslint/no-explicit-any */
import { role } from "../../../utils/role"
import { CollaboratorModel } from "../collaborator/collaborator.model"
import { CompanyModel } from "../company/company.model"
import { TEarning } from "../earning/earning.interface"
import { EarningModel } from "../earning/earning.model"
import { EmployeeModel } from "../employee/employee.model"

const superAdminDashboardDB = async (year: any) => {
    // const currentYear = year || moment().year();

    const totalEarning: TEarning[] = await EarningModel.find({
        role: role.super_admin
    });
    const totalAmount = totalEarning.reduce((acc, earning) => acc + earning.amount, 0);

    const totalCompany = await CompanyModel.countDocuments();
    const totalEmployee = await EmployeeModel.countDocuments();
    const totalCollaborator = await CollaboratorModel.countDocuments();


    const result = await EarningModel.aggregate([
        {
            $match: {
                createdAt: {
                    $gte: new Date(Date.UTC(year, 0, 1)),
                    $lt: new Date(Date.UTC(year + 1, 0, 1))
                }
            }
        },
        {
            $group: {
                _id: { $month: "$createdAt" },
                totalIncome: { $sum: "$amount" }
            }
        },
        {
            $sort: { _id: 1 }
        },
        {
            $project: {
                month: "$_id",
                totalIncome: 1,
                _id: 0
            }
        }
    ]);


    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];


    const incomeRatio = monthNames.reduce((acc: any, month) => {
        acc[month] = 0;
        return acc;
    }, {});


    result.forEach(item => {
        const monthName = monthNames[item.month - 1];
        incomeRatio[monthName] = item.totalIncome;
    });




    return {
        totalEarning: totalAmount,
        totalCompany,
        totalCollaborator,
        totalEmployee,
        monthlyEarning: incomeRatio
    };
}








export const superAdminService = {
    superAdminDashboardDB,

}


