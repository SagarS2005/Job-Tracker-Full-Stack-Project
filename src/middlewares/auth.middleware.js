import { apiError } from "../utilities/apiError.js";
import { asyncHandler } from "../utilities/asyncHandler.js";
import jwt from "jsonwebtoken"
import {Student} from "../model/student.model.js"
import { Recruiter } from "../model/recruiter.model.js";



export const verifyJWT = asyncHandler (async (req, res, next) =>{
    try{
        const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer","") 

        if(!token) {
            throw new apiError(404, "Unauthorized Request")
        }
        const decodeToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)

        const student = await Student.findById(decodeToken?._id).select("-refreshToken -password")
        const recruiter = await Recruiter.findById(decodeToken?._id).select("-refreshToken -password")

        const user = student || recruiter;

        if(!user){
            
            throw new apiError(401,"Invalid Access Token")
        }

        req.user=  user;
        req.userRole = student? "student" :"recruiter"
        next()
    }
    catch (error) {
        throw new apiError(401, error?.message || "Invlaid Access Token")
    }
})