import { asyncHandler } from "../utilities/asyncHandler.js";
import { apiError } from "../utilities/apiError.js";
import { apiResponse } from "../utilities/apiResponse.js";
import { uploadOnCloudinary, deleteFromCloudinary } from "../utilities/cloudinary.js";
import { v2 as cloudinary } from "cloudinary";
import { Student } from "../model/student.model.js";

const generateAccessAndRefreshTokens = async(userId) =>{
    try{
        const user =await Student.findById(userId)
        const accessToken =user.generateAccessToken () // Coming from userModel
        const refreshToken=user.generateRefreshToken ()

        user.refreshToken = refreshToken    // refresh token updated
        await user.save({validateBeforeSave : false}) // save method is come from mongoDB since user is mongoDB object
        
        return {accessToken, refreshToken}
    }
    catch(error){
        throw new apiError(500, "Something went wrong while generating Access and Refresh Tokens")
    }
}

const registerStudent = asyncHandler( async(req, res) =>{
    const {name, email, password, branch, batch} = req.body
    

    if(
        [name.trim(), email.trim(), password, branch].some( (field) => field.trim() === "")
    ){
        throw new apiError(400, "All fields are required")
    }

    const Email = email.trim().toLowerCase();

    const existedStudent = await Student.findOne({email:Email});

    if (existedStudent) {
        throw new apiError( 409, "Student already exists with this email" )
    
    }
    // console.log(req.files)
    const resume = req.files?.resume?.[0]?.path;
    console.log(resume)
    if(!resume){
        throw new apiError(400, "Resume is required")
    }

    const resumeLink = await uploadOnCloudinary(resume, "raw")
    // console.log(resumeLink)
    if(!resumeLink){
        throw new apiError(500, "Something Went Wrong")
    }

    const student = await Student.create({
        name,
        email:Email,
        branch,
        password,
        batch,
        resume: {
            url: resumeLink.secure_url,
            publicId: resumeLink.public_id
        }
    })

    const createdUser = await Student.findById(student._id).select("-password -refreshToken")

    if(!createdUser){
        throw new apiError(500, "Something went wrong while registring user")
    }

    return res.status(201).json(
        new apiResponse(200,createdUser,"User Registered SuccessFully") 
    )
})

const logIn = asyncHandler ( async (req, res) =>{
    const{email,password} = req.body;
    if(!email || !password){
        throw new apiError(400, "Email & password both required")
    }

    const normalizedEmail =email.trim().toLowerCase();
    
    
    const user = await Student.findOne({email: normalizedEmail })
    if(!user){
        throw new apiError(404, "User doesn't exist")
    }

    const isPasswordValid = await user.isPasswordCorrect(password)

    if(!isPasswordValid){
        throw new apiError(401, "Incorrect Password")
    }

    const {accessToken, refreshToken} = await generateAccessAndRefreshTokens(user._id);

    const loggedInUser = await Student.findById(user._id).select("-password -refreshToken")
    const isProduction = process.env.NODE_ENV === "production";
    const options = {   // for the cookies
        httpOnly : true,
        secure : isProduction,
        sameSite: isProduction ? "none" : "lax"
    }

    // send cookies
    return res.status(200)
    .cookie("accessToken",accessToken, options) // key : value
    .cookie("refreshToken",refreshToken,options)        // .cookie is used to set cookie for browser while. json is used to passed data for mobile user
    .json(        // this is used for mobile app, becuase mobile app don't handle cookies the same automatic way browsers do; many mobile HTTP clients need to manually grab the token from the JSON response and store it themselves
        new apiResponse(
            200,    // status code 
            {
                user:loggedInUser, accessToken,
                refreshToken
            },      // data {key : value pair}
            "User logged In Successfully"   // message
        ) 
    )
})

const loggedOut = asyncHandler ( async (req, res) =>{
    await Student.findByIdAndUpdate(req.user._id,
        {
            $unset:{
                refreshToken : 1
            }
        },
        {
            new:true
        }
    )

    const isProduction = process.env.NODE_ENV === "production";
    const options = {   // for the cookies
        httpOnly : true,
        secure : isProduction,
        sameSite: isProduction ? "none" : "lax"
    } 

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(new apiResponse(200,{},"User Logged Out Successfully"))
    
})

const getUser = asyncHandler ( async (req, res) =>{
    return res
        .status(200)
        .json(new apiResponse(
            200,
            req.user,
            "User fetched successfully"
        ))
})

const updateAccountDetails = asyncHandler(async(req, res) => {
    const {name, email,branch, batch} = req.body

    if (
        !name?.trim() ||
        !email?.trim() ||
        !branch?.trim() ||
        batch === undefined || batch === null || batch === ''
    ) {
        throw new apiError(400,"All fields are required");
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Ignore the currently logged-in student while checking for duplicate emails.
    const existingStudent = 
        await Student.findOne(
            {
                email: normalizedEmail,
                _id: {$ne: req.user._id}    // ne : not equal
            }
        );

    if (existingStudent) {
        throw new apiError(409,"Another student already uses this email");
    }

    const user = await Student.findByIdAndUpdate(
        req.user?._id,
        {
            $set: {
                name,
                email: email,        //(we can set by giving only by key value or can use user key : pair both)
                branch,
                batch
            }
        },
        {new: true}
        
    ).select("-password")

    return res
    .status(200)
    .json(new apiResponse(200, user, "Account details updated successfully"))
});

const updateResume = asyncHandler (async (req,res) =>{
    const resumePath = req.file?.path
    if(!resumePath){
        throw new apiError(400, "Resume file is missing")
    }
    
    const student = await Student.findById(req.user._id);
    if (!student) {
        throw new apiError(
            404,
            "Student not found"
        );
    }

    const oldResumePublicId = student.resume?.publicId;

    const newResume = await uploadOnCloudinary(resumePath, "raw")

    if (!newResume?.secure_url) {
    throw new apiError(500,"Failed to upload new resume");
    }


    const user = await Student.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                resume: {
                    url: newResume.secure_url,
                    publicId: newResume.public_id
                }
            }
        },
        { new: true }
    ).select("-password -refreshToken")

    // delete old resume from cloudinary

    if (oldResumePublicId) {
        await deleteFromCloudinary(oldResumePublicId);
    }


    return res
    .status(200)
    .json( new apiResponse(200, user, "Resume updated SuccssFully"))
})

const getSignedResumeUrl = asyncHandler(async (req, res) => {
    const studentId = req.params.studentId || req.user._id;

    if (req.userRole === "student" && req.params.studentId && req.params.studentId.toString() !== req.user._id.toString()) {
        throw new apiError(403, "You can only view your own resume");
    }

    const student = await Student.findById(studentId);

    if (!student?.resume?.publicId) {
        throw new apiError(404, "No resume found for this student");
    }

    // Generate authenticated private download URL using API credentials
    const signedUrl = cloudinary.utils.private_download_url(student.resume.publicId, null, {
        resource_type: "raw",
        type: "upload",
        expires_at: Math.floor(Date.now() / 1000) + 3600 // valid 1 hour
    });

    return res.status(200).json(
        new apiResponse(200, { url: signedUrl }, "Signed resume URL generated")
    );
});

const viewResumeStream = asyncHandler(async (req, res) => {
    const studentId = req.params.studentId || req.user._id;

    if (req.userRole === "student" && req.params.studentId && req.params.studentId.toString() !== req.user._id.toString()) {
        throw new apiError(403, "You can only view your own resume");
    }

    const student = await Student.findById(studentId);

    if (!student?.resume?.publicId) {
        throw new apiError(404, "No resume found for this student");
    }

    const signedUrl = cloudinary.utils.private_download_url(student.resume.publicId, null, {
        resource_type: "raw",
        type: "upload",
        expires_at: Math.floor(Date.now() / 1000) + 3600
    });

    return res.redirect(signedUrl);
});

export{
    registerStudent,
    logIn,
    loggedOut,
    getUser,
    updateAccountDetails,
    updateResume,
    getSignedResumeUrl,
    viewResumeStream
}