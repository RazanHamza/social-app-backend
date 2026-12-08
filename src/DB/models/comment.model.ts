
import mongoose, { Schema, Types } from "mongoose";

export interface IComment {
  content: string;
  createdBy: Types.ObjectId;
  postId: Types.ObjectId;
}

const commentSchema = new Schema<IComment>(
  {
    content: {
      type: String,
      required: true,
      trim: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    postId: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },
  },
  { timestamps: true },
);

const commentModel = mongoose.model<IComment>("Comment", commentSchema);

export default commentModel;
