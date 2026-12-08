import { Model, Types } from "mongoose";
import { DBRepository } from "../../auth/repositories/db.repository.js";
import { INotification } from "../../../DB/models/notification.model.js";
import notificationModel from "../../../DB/models/notification.model.js";

export class NotificationRepository extends DBRepository<INotification> {
  constructor(public readonly model: Model<INotification> = notificationModel) {
    super(model);
  }
  markAllAsRead = async (userId: string) => {
    return await this.model.updateMany(
      {
        recipient_id: new Types.ObjectId(userId),
        is_read: false,
      },
      {
        $set: { is_read: true },
      },
    );
  };

  
}

export const notificationRepository = new NotificationRepository();
