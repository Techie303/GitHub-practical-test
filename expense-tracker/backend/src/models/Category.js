import mongoose from "mongoose";

const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

const categorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null, // null means built-in default category shared by all users
      index: true,
    },
    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
      maxlength: [40, "Category name cannot exceed 40 characters"],
    },
    type: {
      type: String,
      enum: ["income", "expense"],
      required: [true, "Category type is required"],
    },
    budget: {
      type: Number,
      default: null,
      min: [0, "Budget cannot be negative"],
    },
    color: {
      type: String,
      trim: true,
      default: "#059669",
      match: [HEX_COLOR_PATTERN, "Color must be a valid 6-digit hex code"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [120, "Description cannot exceed 120 characters"],
      default: "",
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Prevent duplicate names per user and type (while allowing different users to share custom names)
categorySchema.index({ user: 1, name: 1, type: 1 }, { unique: true });

const Category = mongoose.model("Category", categorySchema);

export default Category;
