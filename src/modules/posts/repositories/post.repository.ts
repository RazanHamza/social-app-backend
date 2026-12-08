
import { Model } from "mongoose";
import { DBRepository } from "../../auth/repositories/db.repository.js";
import { IPost } from "../../../DB/models/post.model.js";
import postModel from "../../../DB/models/post.model.js";

export class PostRepository extends DBRepository<IPost> {
  constructor(public readonly model: Model<IPost> = postModel) {
    super(model);
  }
}

export const postRepository = new PostRepository();
