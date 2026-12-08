
import mongoose, { Schema, Types } from "mongoose";
import { AllowEnum, AvailabilityEnum } from "../../common/enum/post.enum.js";

export interface IPost {
  content?: string;
  attachments: string[];
  folderId?: string;
  createdBy: Types.ObjectId;
  tags: Types.ObjectId[];
  likes: Types.ObjectId[];
  allowComment: AllowEnum;
  availability: AvailabilityEnum;
}

const postSchema = new Schema<IPost>(
  {
    content: {
      type: String,
      trim: true,
    },

    attachments: {
      type: [String],
      default: [],
    },

    folderId: {
      type: String,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    tags: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    likes: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    allowComment: {
      type: String,
      enum: Object.values(AllowEnum),
      default: AllowEnum.allow,
    },

    availability: {
      type: String,
      enum: Object.values(AvailabilityEnum),
      default: AvailabilityEnum.public,
    },
  },
  {
    timestamps: true,
  },
);

const postModel = mongoose.model<IPost>("Post", postSchema);

export default postModel;
