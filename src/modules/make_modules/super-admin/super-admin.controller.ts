import httpStatus from "http-status";

import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { CollaboratorService } from "../collaborator/collaborator.service";

const allCollaborators = catchAsync(async (req, res) => {
  const result = await CollaboratorService.allCollaboratorsDB(req.query);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Get all all Collaborators details ",
    pagination: result.pagination,
    data: {
      totalColaborator: result.totalColaborator,
      totalCommission: result.totalCommission,
      allCollaborators: result.allCollaborators,
    },
  });
});

export const superAdminController = {
  allCollaborators,
};
