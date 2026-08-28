import { asyncHandler } from "../utilities/asyncHandler.js";
import { apiError } from "../utilities/apiError.js";
import { apiResponse } from "../utilities/apiResponse.js";
import { Recruiter } from "../model/recruiter.model.js";

const generateAccessAndRefreshTokens = async(userId) =>{
    try{
        const user =await Recruiter.findById(userId)
        const accessToken =user.generateAccessToken () // Coming from userModel
        const refreshToken=user.generateRefreshToken ()

        user.refreshToken = refreshToken    // refresh token updated but in memory only not in mongoDb
        await user.save({validateBeforeSave : false}) // save method is come from mongoDB since user is mongoDB object . updation complete
        
        return {accessToken, refreshToken}
    }
    catch(error){
        throw new apiError(500, "Something went wrong while generating Access and Refresh Tokens")
    }
}

const registerUser = asyncHandler ( async ( req, res) =>{
    const {name, email, password, companyName} = req.body;
    console.log(req.body)
    if(
        [name.trim(), email.trim(), password, companyName].some( (field) => field.trim() === "")
    ){
        throw new apiError(400, "All fields are required")
    }

    const exitstedUser = await Recruiter.findOne({email});

    if(exitstedUser){
        throw new apiError( 409, "Recruiter already exists with this email" )
    }

    const user = await Recruiter.create(
        {
            name,
            email,
            password,
            companyName
        }
    )

    const newUser =  await Recruiter.findById(user._id).select("-password -refreshToken");

    if(!newUser){
        throw new apiError(500, "Something went wrong while registring user")
    }

    return res.status(201).json(
        new apiResponse(200,newUser," Recruiter Registered SuccessFully") 
    )

})

const loginUser = asyncHandler (async (req, res) =>{
    const{email,password} = req.body;
    if(!email || !password){
        throw new apiError(400, "Email & password both required")
    }

    const normalizedEmail =email.trim().toLowerCase();
    
    
    const user = await Recruiter.findOne({email: normalizedEmail })
    if(!user){
        throw new apiError(404, "Recruiter doesn't exist")
    }

    const isPasswordValid = await user.isPasswordCorrect(password)

    if(!isPasswordValid){
        throw new apiError(401, "Incorrect Password")
    }

    const {accessToken, refreshToken} = await generateAccessAndRefreshTokens(user._id);

    const loggedInUser = await Recruiter.findById(user._id).select("-password -refreshToken")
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

const logOutUser = asyncHandler (async (req, res) =>{
    await Recruiter.findByIdAndUpdate(req.user._id,
            {
                $unset:{
                    refreshToken : 1
                }
            },
            {
               returnDocument: 'after'  
               // new:true  // new version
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

const updateUser = asyncHandler (async (req, res) =>{
    const {name, email,companyName} = req.body

    if (
        !name?.trim() ||
        !email?.trim() ||
        !companyName?.trim()        
    ) {
        throw new ApiError(400, "All fields are required");
    }

    const normalizedEmail = email.trim().toLowerCase();


    // Ignore the currently logged-in user while checking for duplicate emails.
    const existingUser =
        await Recruiter.findOne(
            {
                email: normalizedEmail, 
                _id: {$ne: req.user._id}
            }
        );

    if (existingUser) {
        throw new apiError(409,"Another Recruiter already uses this email");
    }

    const user = await Student.findByIdAndUpdate(
        req.user?._id,
        {
            $set: {
                name,
                email: email,        //(we can set by giving only by key value or can use user key : pair both)
                companyName
            }
        },
        {new: true}
        
    ).select("-password")

    return res
    .status(200)
    .json(new apiResponse(200, user, "Account details updated successfully"))

})
const getUser = asyncHandler (async (req, res) =>{
    console.log(req.user)
    return res
        .status(200)
        .json(new apiResponse(200,req.user, "User fetched successfully"))
})


export{
    registerUser,
    logOutUser,
    loginUser,
    updateUser,
    getUser
}