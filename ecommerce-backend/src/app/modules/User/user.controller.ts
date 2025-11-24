import { NextFunction, Request, Response } from "express";
import { UserService } from "./user.service";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import { IAuthUser } from "../../../interfaces/common";
import { IImageFile } from "../../../interfaces/IImageFile";

const createAdmin = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    //console.log(req.body);
    const result = await UserService.createAdmin(req.body);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Admin Created successfuly!",
      data: result,
    });
  }
);

const createCustomer = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    // console.log(req.body);
    const result = await UserService.createCustomer(req.body);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Customer Created successfuly!",
      data: result,
    });
  }
);

const changeProfileStatus = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await UserService.changeProfileStatus(id, req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Users profile status changed!",
    data: result,
  });
});

const getMyProfile = catchAsync(
  async (req: Request & { user?: IAuthUser }, res: Response) => {
    const user = req.user;

    const result = await UserService.getMyProfile(user as IAuthUser);

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "My profile data fetched!",
      data: result,
    });
  }
);

const updateMyProfile = catchAsync(async (req: any, res: Response) => {
  const user = req.user;

  const result = await UserService.updateMyProfile(
    user,
    req,
    req.file as IImageFile
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Profile data fetched!",
    data: result,
  });
});

export const UserController = {
  createAdmin,
  createCustomer,
  changeProfileStatus,
  getMyProfile,
  updateMyProfile,
};
