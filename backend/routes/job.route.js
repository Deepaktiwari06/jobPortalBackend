import express from "express";
import isAuthenticated from "../middleware/isAuthenticated.js";
import {
  postJob,
  getAllJobs,
  getAdminJobs,
  getJobById,
} from "../controllers/job.controller.js";

const router = express.Router();

router.post("/", isAuthenticated, postJob);
router.get("/", isAuthenticated, getAllJobs);
router.get("/recruiter", isAuthenticated, getAdminJobs);
router.get("/:id", isAuthenticated, getJobById);


export default router;
