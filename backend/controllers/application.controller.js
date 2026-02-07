import Application from "../models/application.model.js";
import { Job } from "../models/job.model.js";


// ================= APPLY JOB =================

export const applyJob = async (req, res) => {
  try {

    // ROLE CHECK
    if (req.user.role !== "student") {
      return res.status(403).json({
        message: "Only job seekers can apply for jobs",
        success: false,
      });
    }

    const userId = req.user.userId;
    const jobId = req.params.jobId;

    if (!jobId) {
      return res.status(400).json({
        message: "Job ID is required",
        success: false,
      });
    }

    // CHECK JOB EXISTS
    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
        success: false,
      });
    }

    // CHECK DUPLICATE APPLICATION
    const existingApplication = await Application.findOne({
      job: jobId,
      applicant: userId,
    });

    if (existingApplication) {
      return res.status(400).json({
        message: "You already applied for this job",
        success: false,
      });
    }

    // CREATE APPLICATION
    const application = await Application.create({
      job: jobId,
      applicant: userId,
    });

    // PUSH APPLICATION TO JOB
    job.applications.push(application._id);
    await job.save();

    return res.status(201).json({
      message: "Job applied successfully",
      success: true,
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};


// ================= GET APPLIED JOBS =================

export const getAppliedJobs = async (req, res) => {
  try {

    // ROLE CHECK
    if (req.user.role !== "student") {
      return res.status(403).json({
        message: "Only job seekers can view applied jobs",
        success: false,
      });
    }

    const userId = req.user.userId;

    const applications = await Application.find({ applicant: userId })
      .sort({ createdAt: -1 })
      .populate({
        path: "job",
        populate: {
          path: "company",
        },
      });

    return res.status(200).json({
      applications,
      success: true,
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};


// ================= GET JOB APPLICANTS (RECRUITER) =================

export const getApplicants = async (req, res) => {
  try {

    // ROLE CHECK
    if (req.user.role !== "recruiter") {
      return res.status(403).json({
        message: "Only recruiter can view applicants",
        success: false,
      });
    }

    const jobId = req.params.jobId;

    const job = await Job.findById(jobId)
      .populate({
        path: "applications",
        options: { sort: { createdAt: -1 } },
        populate: {
          path: "applicant",
          select: "-password",
        },
      });

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
        success: false,
      });
    }

    // OWNERSHIP CHECK
    if (job.created_by.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "You are not authorized to view these applicants",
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
      success: false,
    });
  }
};


// ================= UPDATE APPLICATION STATUS =================

export const updateStatus = async (req, res) => {
  try {

    // ROLE CHECK
    if (req.user.role !== "recruiter") {
      return res.status(403).json({
        message: "Only recruiter can update status",
        success: false,
      });
    }

    const { status } = req.body;
    const applicationId = req.params.applicationId;

    if (!status) {
      return res.status(400).json({
        message: "Status is required",
        success: false,
      });
    }

    const application = await Application.findById(applicationId).populate("job");

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
        success: false,
      });
    }

    // JOB OWNERSHIP CHECK
    if (application.job.created_by.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "You are not authorized to update this application",
        success: false,
      });
    }

    application.status = status;
    await application.save();

    return res.status(200).json({
      message: "Application status updated successfully",
      success: true,
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};
