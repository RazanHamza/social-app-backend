import mongoose, { Schema, Types } from "mongoose";

export enum NotificationType {
  follow = "follow",
  like = "like",
  comment = "comment",
}

export interface INotification {
  recipient_id: Types.ObjectId;
  sender_id: Types.ObjectId;
  type: NotificationType;
  target_id: Types.ObjectId;
  is_read: boolean;
  created_at: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    recipient_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    sender_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: Object.values(NotificationType),
      required: true,
    },
    target_id: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    is_read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: false,
    },
  },
);

const notificationModel = mongoose.model<INotification>(
  "Notification",
  notificationSchema,
);

export default notificationModel;