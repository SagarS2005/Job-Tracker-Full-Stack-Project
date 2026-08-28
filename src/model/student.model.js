import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

const studentSchema = new Schema (
    {
        name :{
            type : String,
            required: true,
            index : true,
            trim : true
        },

        email :{
            type :String,
            required: true,
            unique :true,
            lowercase : true,
            trim: true
        },

        branch:{
            type :String,
            required: true,
            lowercase : true,
            trim: true
        },
        batch:{
            type :Number,
            required: true,
            trim: true
        },
        resume :{
            url: {
                type: String,
                required: true
            },

            publicId: {
                type: String,
                required: true
            }
        },
        password:{
            type :String,
            required: [true,"Password is required"],
        },
        
        refreshToken:{
            type : String
        }

    },
    {timestamps:true}
)

studentSchema.pre("save", async function () {
    if (!this.isModified("password")) return ;

    this.password = await bcrypt.hash(this.password,10);
})

studentSchema.methods.isPasswordCorrect = async function(password){
    return await bcrypt.compare(password, this.password)
}

studentSchema.methods.generateAccessToken = function(){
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

studentSchema.methods.generateRefreshToken = function(){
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




export const Student = mongoose.model("Student",studentSchema)