import { Router } from "express";
import { upload } from "../middlewares/uploadFiles.js";
// import { verifyJWT } from "../middlewares/auth.middleware.js";
import multer from "multer";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { registerStudent,
         logIn,
         loggedOut,
         getUser,
         updateAccountDetails,
         updateResume,
         getSignedResumeUrl,
         viewResumeStream
    } from "../controller/student.controller.js";

const router = Router();

router.route("/register").post(
    upload.fields([
        {
            name: "resume",
            maxCount:1
        }
    ]),
    registerStudent
)

router.route("/login").post(logIn)
router.route("/logout").post(verifyJWT,loggedOut)
router.route("/currentUser").get(verifyJWT,getUser)
router.route("/updateUser").patch(verifyJWT,updateAccountDetails)
router.route("/updateResume").patch(
                                verifyJWT,
                                upload.single("resume"),
                                updateResume
                            )
router.route("/resume-url").get(verifyJWT, getSignedResumeUrl)
router.route("/resume-url/:studentId").get(verifyJWT, getSignedResumeUrl)
router.route("/resume/view").get(verifyJWT, viewResumeStream)
router.route("/resume/view/:studentId").get(verifyJWT, viewResumeStream)

export default router
