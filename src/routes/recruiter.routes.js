import { Router } from "express"
import { verifyJWT } from "../middlewares/auth.middleware.js"
import 
    {  
    registerUser,
    loginUser,
    logOutUser,
    getUser,
    updateUser,
} from "../controller/recruiter.controller.js"


const router = Router();

router.route("/register").post(registerUser)
router.route("/login").post(loginUser)
router.route("/logout").post(verifyJWT,logOutUser)
router.route("/currentUser").get(verifyJWT,getUser)
router.route("/updateUser").patch(verifyJWT,updateUser)

export default router