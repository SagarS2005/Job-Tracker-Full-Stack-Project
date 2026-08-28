import { asyncHandler } from "../utilities/asyncHandler.js";
import { apiError } from "../utilities/apiError.js";
import { apiResponse } from "../utilities/apiResponse.js";
import { Application } from "../model/application.model.js"
import { Job } from "../model/job.model.js";
import { isValidObjectId } from "mongoose";

const postJob = asyncHandler(async (req, res) => {

    if (req.userRole !== "recruiter") {
        throw new apiError(403, "Only recruiters can post jobs");
    }
    const { title, description, location, employmentType, salary, skills, deadline, status } = req.body

    if (
        [title, description, location, employmentType, deadline].some(
            (field) => field === undefined || field === null || (typeof field === "string" && field.trim() === "")
        )
    ) {
        throw new apiError(400, "All fields are required")
    }

    if (!Array.isArray(skills) || skills.length === 0) {
        throw new apiError(400, "At least one skill is required");
    }

    if (deadline <= new Date()) { throw new apiError(400, "Deadline must be in the future"); }

    const newJob = await Job.create(
        {
            recruiterId: req.user._id,
            title,
            description,
            location,
            employmentType,
            salary,
            skills,
            deadline,
        }
    )

    return res
        .status(201)
        .json(new apiResponse(201, newJob, "Job added successfully"))

})

const updateJobStatus = asyncHandler(async (req, res) => {
    if (req.userRole !== "recruiter") {
        throw new apiError(403, "Only recruiters can update this jobs");
    }

    const { jobId, status } = req.params;

    const job = await Job.findById(jobId);
    if (!job) {
        throw new apiError(404, "Job not found");
    }

    if (job.recruiterId.toString() !== req.user._id.toString()) {
        throw new apiError(403, "You are not authorized to update this job");
    }

    job.status = status;    // copy of job.status will store in memory untill you don't save by .save()
    await job.save();

    return res
        .status(200)
        .json(new apiResponse(200, job, "Job Status updated SuccssFully"))

})

const removeJob = asyncHandler(async (req, res) => {
    if (req.userRole !== "recruiter") {
        throw new apiError(403, "Only recruiter can delete job");
    }

    const { jobId } = req.params;

    const job = await Job.findById(jobId);
    if (!job) {
        throw new apiError(404, "Job not found");
    }

    if (job.recruiterId.toString() !== req.user._id.toString()) {
        throw new apiError(403, "You are not authorized to delete this job");
    }

    await job.deleteOne()

    return res
        .status(200)
        .json(new apiResponse(200, {}, "Job deleted successfully"))
})

const recruiterPostedJobs = asyncHandler(async (req, res) => {
    if (req.userRole !== "recruiter") {
        throw new apiError(403, "Only recruiter can view posted jobs");
    }
    
    const jobs = await Job.find({ recruiterId: req.user._id }).sort({ createdAt: -1 }); 
    return res
        .status(200)
        .json(new apiResponse(200, jobs, "Recruiter's posted jobs fetched successfully"))
})



// For students
const getAllJobs = asyncHandler(async (req, res) => {
    const jobs = await Job.find({
        status: "open",
        deadline: {
            $gte: new Date()
        }
    })
        .select("-recruiterId")
        .sort({
            createdAt: -1
        });

    return res
        .status(200)
        .json(new apiResponse(200, jobs, "All available jobs fetched successfully"));

});


const getJob = asyncHandler(async (req, res) => {
    const { jobId } = req.params;

    // Validate job ID
    if (!isValidObjectId(jobId)) {
        throw new apiError(400, "Invalid job ID");
    }

    const job = await Job.findById(jobId)
        .select("-recruiterId");

    if (!job) {
        throw new apiError(404, "Job not found");
    }

    return res
        .status(200)
        .json(new apiResponse(200, job, "Job fetched successfully"));
});

export { postJob, updateJobStatus, removeJob, getAllJobs, getJob, recruiterPostedJobs };

