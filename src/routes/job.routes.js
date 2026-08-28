import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    postJob,
    updateJobStatus,
    removeJob,
    getAllJobs,
    getJob,
    recruiterPostedJobs
} from "../controller/job.controller.js";

const router = Router();

// ── Public / Student routes (requires login but no role restriction) ──
router.route("/getAllJobs").get(verifyJWT, getAllJobs);
router.route("/getJob/:jobId").get(verifyJWT, getJob);

// ── Recruiter-only routes ─────────────────────────────────────────────
router.route("/postJob").post(verifyJWT, postJob);
router.route("/myJobs").get(verifyJWT, recruiterPostedJobs);
router.route("/update-status/:jobId/:status").patch(verifyJWT, updateJobStatus);
router.route("/delete-job/:jobId").delete(verifyJWT, removeJob);

export default router;