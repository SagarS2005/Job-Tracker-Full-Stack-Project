import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2"; // It allows to write aggregation queries

const jobSchema = new Schema(
    {
        recruiterId: {
            type:
                Schema.Types.ObjectId,

            ref: "Recruiter",

            required: true,

            index: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        location: {
            type: String,
            required: true,
            trim: true
        },

        employmentType: {
            type: String,

            enum: [
                "full-time",
                "part-time",
                "internship",
                "contract"
            ],

            required: true
        },

        salary: {
            min: {
                type: Number,
                min: 0
            },

            max: {
                type: Number,
                min: 0
            },

            currency: {
                type: String,
                default: "INR"
            }
        },

        skills: [
            {
                type: String,
                trim: true,
                required :true
            }
        ],

        deadline: {
            type: Date,
            required: true
        },

        status: {
            type: String,

            enum: [
                "open",
                "closed"
            ],

            default: "open"
        }
    },
    {
        timestamps: true
    }
);

jobSchema.plugin(mongooseAggregatePaginate);

export const Job = mongoose.model("Job", jobSchema);