import mongoose from "mongoose";
import { GenderEnum, RoleEnum } from "../../common/enum/user.enum.js";
import bcrypt from "bcrypt";

export interface IUser {
  fName: string;
  lName: string;
  email: string;
  password?: string;
  googleId?: string;
  gender: GenderEnum;
  role: RoleEnum;
  isConfirmed: boolean;
  phone?: string;
  profileImage?: string;
  followers: mongoose.Types.ObjectId[];
  following: mongoose.Types.ObjectId[];
  fcmTokens: string[];
}

const userScheme = new mongoose.Schema<IUser>(
  {
    fName: {
      type: String,
      trim: true,
      minLength: 3,
      maxLength: 20,
      required: true,
    },
    lName: {
      type: String,
      trim: true,
      minLength: 3,
      maxLength: 20,
      required: true,
    },
    email: { type: String, trim: true, unique: true, required: true },
    googleId: { type: String, unique: true, sparse: true },
    password: { type: String, trim: true, required: false },
    gender: {
      type: String,
      enum: [GenderEnum.female, GenderEnum.male],
      default: GenderEnum.male,
    },
    role: {
      type: String,
      enum: [RoleEnum.user, RoleEnum.admin],
      default: RoleEnum.user,
    },
    phone: String,
    profileImage: String,
    isConfirmed: Boolean,
    followers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    following: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    fcmTokens: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    strictQuery: true,
  },
);

userScheme.pre("validate", async function () {
  console.log("============pre validate hook===========");
  console.log(this);
});

userScheme.pre("save", async function () {
  console.log("============pre save hook===========");
  console.log(this);
  if (!this.password) {
    return;
  }
  this.password = bcrypt.hashSync(this.password, 12);
});

userScheme.post("save", async function () {
  console.log("============post save hook===========");
  console.log(this);
});

userScheme.post("validate", async function () {
  console.log("============post validate hook===========");
  console.log(this);
});

const userModel =
  mongoose.models.User || mongoose.model<IUser>("User", userScheme);

export default userModel;
