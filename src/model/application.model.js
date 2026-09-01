import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2"; // It allows to write aggregation queries
const applicationSchema =
    new Schema(
        {
            userId: {
                type: Schema.Types.ObjectId,

                ref: "Student",

                required: true,

                index: true
            },

            jobId: {
                type: Schema.Types.ObjectId,

                ref: "Job",

                required: true,

                index: true
            },

            status: {
                type: String,

                enum: [
                    "applied",
                    "shortlisted",
                    "interview-scheduled",
                    "interviewed",
                    "selected",
                    "rejected",
                    "withdrawn"
                ],

                default:
                    "applied"
            },

            statusHistory: [
                {
                    status: {
                        type: String,
                        required: true
                    },

                    changedAt: {
                        type: Date,
                        default:
                            Date.now
                    }
                }
            ],

            coverLetter: {
                type: String,
                default: ""
            },

            isDeletedByStudent: {
                type: Boolean,
                default: false
            }
        },
        {
            timestamps: true
        }
    );


applicationSchema.pre('save', function (next) {
  if (this.isNew) { // for the first time creation
    // first save — seed history with the initial status
    this.statusHistory.push({ status: this.status });
  } else if (this.isModified('status')) {
    // status changed on an existing doc — log the new value
    this.statusHistory.push({ status: this.status });
  }
  return;
});

applicationSchema.plugin(mongooseAggregatePaginate);

export const Application = mongoose.model("Application", applicationSchema)