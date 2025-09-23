import queryBuilder from "../../../builder/queryBuilder";
import { role } from "../../../utils/role";
import { earningSearchField } from "./earning.constant";
import { EarningModel } from "./earning.model";

const getEarningHistoryDB = async (id: string, creator_role: string, query: Record<string, unknown>) => {
    const currentPage = Number(query?.page) || 1;
    const limit = Number(query.limit) || 10;

    if (creator_role === role.super_admin) {
        const earningQuery = new queryBuilder(EarningModel.find({ role: creator_role }), query).search(earningSearchField).sort();
        const { totalData } = await earningQuery.paginate(EarningModel.find({ role: creator_role }));
        const allEarning = await earningQuery.modelQuery.exec();
        const pagination = earningQuery.calculatePagination({
            totalData,
            currentPage,
            limit,
        });
        const totalAmount = allEarning.reduce((acc, earning) => acc + earning.amount, 0);
        const data = {
            totalAmount,
            withdrawable_amount: "comming soon !",
            allEarning
        }
        return {
            data, pagination
        }
    } else {
        const earningQuery = new queryBuilder(EarningModel.find({ collaborator_id: id }), query).search(earningSearchField).sort();
        const { totalData } = await earningQuery.paginate(EarningModel.find({ collaborator_id: id }));
        const allEarning = await earningQuery.modelQuery.exec();
        const pagination = earningQuery.calculatePagination({
            totalData,
            currentPage,
            limit,
        });
        return {
            allEarning, pagination
        }
    }
}

export const earningService = {
    getEarningHistoryDB
}