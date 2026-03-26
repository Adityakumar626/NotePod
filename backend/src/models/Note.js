import mongoose from "mongoose";

// create a schema
// that model of that schema

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      default: "General",
      enum: ["Work", "Personal", "Ideas", "Health", "General"],
    },
  },
  { timestamps: true }, // createdAt , updatedAt
);

const Note = mongoose.model("Note", noteSchema);

export default Note;
