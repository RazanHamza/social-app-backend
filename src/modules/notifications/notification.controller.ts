import { Router } from "express";
import notificationService from "./notification.service.js";
import { authentication } from "../../common/middleware/authentication.js";

const notificationRouter = Router();

notificationRouter.get(
  "/",
  authentication,
  notificationService.getNotifications,
);

notificationRouter.patch(
  "/read-all",
  authentication,
  notificationService.markAllAsRead,
);

notificationRouter.patch(
  "/:notificationId/read",
  authentication,
  notificationService.markAsRead,
);

export default notificationRouter;

