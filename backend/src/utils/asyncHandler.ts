import { NextFunction, Request, RequestHandler, Response } from "express";

// Express 4 tidak menangkap galat dari fungsi async; pembungkus ini meneruskannya ke error handler.
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    fn(req, res, next).catch(next);
  };
