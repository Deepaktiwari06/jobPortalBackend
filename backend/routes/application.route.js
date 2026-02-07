import express from "express";
import isAuthenticated from "../middleware/isAuthenticated.js";
import {
  applyJob,
  getApplicants,
  getAppliedJobs,
  updateStatus,
} from "../controllers/application.controller.js";

const router = express.Router();
router.post("/apply/:jobId", isAuthenticated, applyJob);
router.get("/applied", isAuthenticated, getAppliedJobs);
router.get("/:jobId/applicants", isAuthenticated, getApplicants);
router.patch("/status/:applicationId", isAuthenticated, updateStatus);


export default router;
