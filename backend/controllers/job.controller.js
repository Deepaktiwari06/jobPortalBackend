 import { Job } from "../models/job.model.js";


// ================= POST JOB =================

export const postJob = async (req, res) => {
  try {

    // ROLE CHECK
    if (req.user.role !== "recruiter") {
      return res.status(403).json({
        message: "Only recruiter can post jobs",
        success: false
      });
    }

    const {
      title,
      description,
      requirments,
      location,
      salary,
      jobType,
      experience,
      position,
      companyId,
    } = req.body;

    // VALIDATION
    if (
      !title ||
      !description ||
      !requirments ||
      !location ||
      !salary ||
      !jobType ||
      !experience ||
      !position ||
      !companyId
    ) {
      return res.status(400).json({
        message: "All fields are required",
        success: false
      });
    }

    const userId = req.user.userId;

    const job = await Job.create({
      title,
      description,
      requirments: requirments.split(",").map(skill => skill.trim()),
      location,
      salary,
      jobType,
      experienceLevel: experience,
      position,
      company: companyId,
      created_by: userId,
    });

    return res.status(201).json({
      message: "Job created successfully",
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
