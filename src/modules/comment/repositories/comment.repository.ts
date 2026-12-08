import { Model } from "mongoose";
import { DBRepository } from "../../auth/repositories/db.repository.js";
import { IComment } from "../../../DB/models/comment.model.js";
import commentModel from "../../../DB/models/comment.model.js";

export class CommentRepository extends DBRepository<IComment> {
  constructor(public readonly model: Model<IComment> = commentModel) {
    super(model);
  }
}

export const commentRepository = new CommentRepository();