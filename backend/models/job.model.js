import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    requirements: [
      {
        type: String,
        trim: true,
      },
    ],

    salary: {
      type: Number,
      required: true,
      min: 0,
    },

    experienceLevel: {
      type: Number,
      required: true,
      min: 0,
    },

    location: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    jobType: {
      type: String,
      required: true,
      enum: ["full-time", "part-time", "internship", "contract", "remote"],
      index: true,
    },

    position: {
      type: Number,
      required: true,
      min: 1,
    },

    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    created_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    applications: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Application",
      },
    ],
  },
  { timestamps: true }
);

// ✅ Text search optimization
jobSchema.index({
  title: "text",
  description: "text",
  location: "text",
});

const Job = mongoose.model("Job", jobSchema);

export { Job };
