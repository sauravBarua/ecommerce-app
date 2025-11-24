import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import { IAuthUser } from "../../../interfaces/common";
import { MetaService } from "./meta.service";
import sendResponse from "../../../shared/sendResponse";

export const MetaController = {
  fetchDashboardMetaData: catchAsync(
    async (req: Request & { user?: IAuthUser }, res: Response) => {
      const user = req.user;
      const result = await MetaService.fetchDashboardMetaData(user!);

      sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Meta data retrieval successful!",
        data: result,
      });
    }
  ),
};
