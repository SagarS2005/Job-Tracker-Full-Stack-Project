import mongoose, { Schema } from "mongoose"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

const recruiterSchema = new Schema(
    {
        name:{
            type: String,
            required : true,
            trim : true,
            index : true
        },
        email :{
            type :String,
            required: true,
            unique :true,
            lowercase : true,
            trim: true
        },
        password:{
            type :String,
            required: [true,"Password is required"],
        },
        companyName :{
            type: String,
            required : true,
            trim : true,
            index : true
        } , 
        refreshToken:{
            type : String
        }

    }


)

recruiterSchema.pre("save", async function () { // this middlewere is automatically invoke when we use .create() or .save() method
    if (!this.isModified("password")) return ;

    this.password = await bcrypt.hash(this.password,10);
})

recruiterSchema.methods.isPasswordCorrect = async function(password){
    return await bcrypt.compare(password, this.password)
}

recruiterSchema.methods.generateAccessToken = function(){
    return jwt.sign(
        {
            _id: this._id,
            email : this.email,
            name:this.name
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
           expiresIn: process.env.ACCESS_TOKEN_EXPIRY
        }
    )
}

recruiterSchema.methods.generateRefreshToken = function(){
    return jwt.sign(
        {
            _id: this._id, 
            /*This all data(payload) will be attach in your genrated token, so take it minimal becuase if user change their email, password, or userName then new token generated and mismatch ocuur, that required login  
            try to keep only _id in it*/
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY
        }
    )
}




export const Recruiter = mongoose.model("Recruiter",recruiterSchema)