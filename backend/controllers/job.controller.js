 import { Job } from "../models/job.model.js";


// ================= POST JOB =================

export const postJob = async (req, res) => {
  try {
    const {
      title,
      description,
      requirements,
      salary,
      experienceLevel,
      location,
      jobType,
      position,
      companyId,
    } = req.body;

    // 1️⃣ Basic validation
    if (
      !title ||
      !description ||
      !requirements ||
      !salary ||
      experienceLevel === undefined ||
      !location ||
      !jobType ||
      !position ||
      !companyId
    ) {
      return res.status(400).json({
        message: "All fields are required",
        success: false,
      });
    }

    // 2️⃣ Convert requirements string → array
    const requirementsArray = Array.isArray(requirements)
      ? requirements
      : requirements.split(",").map(r => r.trim());

    // 3️⃣ Create job
    const job = await Job.create({
      title,
      description,
      requirements: requirementsArray,
      salary: Number(salary),
      experienceLevel: Number(experienceLevel),
      location,
      jobType, // must be enum value
      position: Number(position),
      company: companyId,          // ✅ FIXED
      created_by: req.user.userId, // ✅ FIXED
    });

    return res.status(201).json({
      message: "Job created successfully",
      success: true,
      job,
    });

  } catch (error) {
    console.log("POST JOB ERROR =>", error.message);
    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};


// ================= GET ALL JOBS =================

export const getAllJobs = async (req, res) => {
  try {

    const keyword = req.query.keyword || "";

    const query = {
      $or: [
        { title: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
      ],
    };

    const jobs = await Job.find(query)
      .populate("company")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      jobs,
      success: true,
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server error",
      success: false
    });
  }
};


// ================= GET JOB BY ID =================

export const getJobById = async (req, res) => {
  try {

    const job = await Job.findById(req.params.id).populate("company");

    if (!job) {
      return res.status(404).json({
        message: "Job Not Found",
        success: false,
      });
    }

    return res.status(200).json({
      job,
      success: true,
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server error",
      success: false
    });
  }
};


// ================= GET RECRUITER JOBS =================

export const getAdminJobs = async (req, res) => {
  try {
    const recruiterId = req.user.userId;

    const jobs = await Job.find({ created_by: recruiterId })
      .populate("company")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      jobs,
    });

  } catch (error) {
    console.log("GET RECRUITER JOBS ERROR =>", error.message);
    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};

