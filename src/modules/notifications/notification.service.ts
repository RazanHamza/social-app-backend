import { Types } from "mongoose";
import { notificationRepository } from "./repositories/notification.repository.js";
import { UserRepository } from "../auth/repositories/user.repository.js";
import firebaseNotificationService from "../../common/services/notification.service.js";
import { NotificationType } from "../../DB/models/notification.model.js";
import { type Request, type Response } from "express";

class NotificationService {
  createNotification = async ({
    recipientId,
    senderId,
    type,
    targetId,
    title,
    body,
  }: {
    recipientId: string;
    senderId: string;
    type: NotificationType;
    targetId: string;
    title: string;
    body: string;
  }) => {
    if (
      !Types.ObjectId.isValid(recipientId) ||
      !Types.ObjectId.isValid(senderId) ||
      !Types.ObjectId.isValid(targetId)
    ) {
      throw new Error("Invalid notification IDs");
    }

    if (recipientId === senderId) {
      return null;
    }

    const [notification] = await notificationRepository.create({
      recipient_id: new Types.ObjectId(recipientId),
      sender_id: new Types.ObjectId(senderId),
      type,
      target_id: new Types.ObjectId(targetId),
      is_read: false,
    });

    if (!notification) {
      throw new Error("Failed to create notification");
    }

    const recipient = await UserRepository.findById({
      id: recipientId,
      options: { select: "fcmTokens" },
    });

    if (recipient?.fcmTokens?.length) {
      await firebaseNotificationService.sendNotification({
        tokens: recipient.fcmTokens,
        title,
        body,
        data: {
          notificationId: notification._id.toString(),
          type,
          targetId,
        },
      });
    }

    return notification;
  };

  getNotifications = async (req: Request, res: Response) => {
    const userId = req.user?.id;

    if (!userId || !Types.ObjectId.isValid(userId)) {
      throw new Error("Invalid user ID");
    }

    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const skip = (page - 1) * limit;

    const notifications = await notificationRepository.find({
      filter: {
        recipient_id: new Types.ObjectId(userId),
      },
      options: {
        skip,
        limit,
        sort: { created_at: -1 },
        populate: [{ path: "sender_id", select: "fName lName profileImage" }],
      },
    });

    return res.status(200).json({
      message: "Notifications retrieved successfully",
      notifications,
      pagination: {
        page,
        limit,
        count: notifications.length,
      },
    });
  };

  markAsRead = async (req: Request, res: Response) => {
  const userId = req.user?.id;
  const { notificationId } = req.params;

  if (!userId || !Types.ObjectId.isValid(userId)) {
    throw new Error("Invalid user ID");
  }

  if (
    typeof notificationId !== "string" ||
    !Types.ObjectId.isValid(notificationId)
  ) {
    throw new Error("Invalid notification ID");
  }

  const notification = await notificationRepository.findOneAndUpdate({
    filter: {
      _id: new Types.ObjectId(notificationId),
      recipient_id: new Types.ObjectId(userId),
    },
    data: {
      is_read: true,
    },
    options: {
      new: true,
    },
  });

  if (!notification) {
    throw new Error("Notification not found");
  }

  return res.status(200).json({
    message: "Notification marked as read",
    notification,
  });
};

markAllAsRead = async (req: Request, res: Response) => {
  const userId = req.user?.id;

  if (!userId || !Types.ObjectId.isValid(userId)) {
    throw new Error("Invalid user ID");
  }

  const result = await notificationRepository.markAllAsRead(userId);

  return res.status(200).json({
    message: "All notifications marked as read",
    modifiedCount: result.modifiedCount,
  });
};
}

export default new NotificationService();
