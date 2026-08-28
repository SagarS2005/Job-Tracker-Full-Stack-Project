import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";

import { 
        sendApplicaton,
        withdrawnApplication,
        getApplication,
        getAllApplications,
        deleteApplication, 
        getJobApplications,
        updateApplicationStatus,
        rejectApplication
    } from "../controller/applications.controller.js";

const router = Router();
router.use(verifyJWT);

// Student routes
router.route("/apply/:jobId").post(sendApplicaton);
router.route("/getAllApplications").get(getAllApplications);
router.route("/getApplication/:applicationId").get(getApplication);
router.route("/deleteApplication/:applicationId").delete(deleteApplication);
router.route("/withdrawApplication/:applicationId").patch(withdrawnApplication);

// Recruiter routes
router.route("/getJobApplications/:jobId").get(getJobApplications);
router.route("/updateStatus/:jobId/:applicationId").patch(updateApplicationStatus);
router.route("/reject/:jobId/:applicationId").patch(rejectApplication);

export default router