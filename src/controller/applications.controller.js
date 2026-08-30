import { asyncHandler } from "../utilities/asyncHandler.js";
import { apiError } from "../utilities/apiError.js";
import { apiResponse } from "../utilities/apiResponse.js";
import { Application } from "../model/application.model.js"
// import { Student } from "../model/student.model.js";
import { Job } from "../model/job.model.js";
import { isValidObjectId } from "mongoose";
import mongoose from "mongoose";


const sendApplicaton = asyncHandler(async (req, res) => {
    if (req.userRole !== "student") {
        throw new apiError(403, " Only students can apply for jobs")
    }
    const { jobId } = req.params;
    if (!isValidObjectId(jobId)) {
        throw new apiError(400, "Invalid jobId")
    }

    const job = await Job.findById(jobId)
    if (!job) {
        throw new apiError(404, "Job not exist")
    }

    if (Date.now() > job.deadline) {
        throw new apiError(400, "This job is not accepting applications!, deadline has passed")
    }

    // Prevent duplicate applications 
    const existingApplication = await Application.findOne({
        userId: req.user._id,
        jobId: job._id
    });
    if (existingApplication) {
        throw new apiError(409, "You have already applied for this job");
    }
    const { coverLetter } = req.body || {};

    const application = await Application.create(
        {
            userId: req.user._id,
            jobId: jobId,
            coverLetter
        }
    )

    if (!application) {
        throw new apiError(500, "Something went wrong, please try again!")
    }
    return res
        .status(201)
        .json(new apiResponse(201, application, "Applied for job successfully"))
})

const withdrawnApplication = asyncHandler(async (req, res) => {
    if (req.userRole !== "student") {
        throw new apiError(403, " Only students can apply for jobs")
    }
    const { applicationId } = req.params;
    if (!isValidObjectId(applicationId)) {
        throw new apiError(400, "Invalid application ID");
    }

    // Find only the current student's application
    const application = await Application.findOne(
        {
            _id: applicationId,
            userId: req.user._id        // this works as && operator
        }
    );

    if (!application) {
        throw new apiError(404, "Application not found");
    }

    const nonWithdrawableStatuses = [
        "rejected",
        "offered",
        "withdrawn"
    ];

    if (nonWithdrawableStatuses.includes(application.status)) {
        throw new apiError(400, `Cannot withdraw an application with status: ${application.status}`);
    }

    if (application.status === "withdrawn") {
        throw new apiError(400, "Application is already withdrawn");
    }

    // The student cannot choose the status — always force "withdrawn"
    application.status = "withdrawn";
    await application.save(); // triggers the pre-save hook above

    return res
        .status(200)
        .json(new apiResponse(200, application, "Withdrawn successfully"));
});

const getApplication = asyncHandler(async (req, res) => {
    if (req.userRole !== "student") {
        throw new apiError(403, " Only students can view their application")
    }
    const { applicationId } = req.params;

    if (!isValidObjectId(applicationId)) {
        throw new apiError(400, "Invalid ApplicationId")
    }

    const existApplication = await Application.findOne({ _id: applicationId, userId: req.user._id });
    if (!existApplication) {
        throw new apiError(404, "Application not found")
    }

    return res
        .status(200)
        .json(new apiResponse(200, existApplication, "Application fetched successfully"))
})

const getAllApplications = asyncHandler(async (req, res) => {
    if (req.userRole !== "student") {
        throw new apiError(403, "Only students can view their applications")
    }
    const { page = 1, limit = 10, sortBy, sortType, status } = req.query;
    const pipeline = [];

    // scope to the current student first — must come before pagination
    pipeline.push({ $match: { userId: req.user._id } }); // all applied jobs of user are here


    if (status) {
        pipeline.push({ $match: { status } });
    }

    const allowedSortFields = [
        "createdAt",
        "updatedAt",
        "status"
    ];

    const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
    pipeline.push({
        $sort: {
            [sortField]: sortType === "asc" ? 1 : -1
        }
    });

    pipeline.push({
        $lookup: {
            from: "jobs",      // Job model will store as jobs(pluaral with in small letter) in db
            localField: "jobId",
            foreignField: "_id",
            as: "jobDescription",
            pipeline: [
                {
                    $project: {
                        title: 1,
                        description: 1,
                        location: 1,
                        employmentType: 1,
                        salary: 1,
                        deadline: 1,
                        skills: 1
                    }
                }
            ]
        }
    },
        {
            $unwind: "$jobDescription"
        }
    )

    const applicationAggregate = Application.aggregate(pipeline);

    const options = {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
    };

    const result = await Application.aggregatePaginate(applicationAggregate, options);

    return res
        .status(200)
        .json(new apiResponse(200, result, "Applications fetched successfully"));
});

// const updateApplication = asyncHandler(async (req, res) => {
//     const { applicationId } = req.params;
//     const { companyName, role, type, appliedDate, deadline, salary } = req.body;

//     if (!isValidObjectId(applicationId)) {
//         throw new apiError(400, "Invalid Application Id");
//     }

//     const application = await Application.findOne({ _id: applicationId, userId: req.user._id });

//     if (!application) {
//         throw new apiError(404, "Application not found");
//     }

//     // only touch fields that were actually sent — avoids wiping existing
//     // values with `undefined` on a partial update
//     if (companyName !== undefined) application.companyName = companyName;
//     if (role !== undefined) application.role = role;
//     if (type !== undefined) application.type = type;
//     if (appliedDate !== undefined) application.appliedDate = appliedDate;
//     if (deadline !== undefined) application.deadline = deadline;
//     if (salary !== undefined) application.salary = salary;

//     await application.save();

//     return res
//         .status(200)
//         .json(new apiResponse(200, application, "Application updated successfully"));
// });

// @desc   Delete an application
// @route  DELETE /api/applications/:id
const deleteApplication = asyncHandler(async (req, res) => {
    if (req.userRole!== "student") {
        throw new apiError(403, " Only students can remove their applications")
    }
    const { applicationId } = req.params;

    if (!isValidObjectId(applicationId)) {
        throw new apiError(400, "Invalid Application Id");
    }

    const application = await Application.findOneAndDelete({
        _id: applicationId,
        userId: req.user._id,
    });

    if (!application) {
        throw new apiError(404, "Application not found");
    }

    return res
        .status(200)
        .json(new apiResponse(200, {}, "Application deleted successfully"));
});


// For recruiters 
const getJobApplications = asyncHandler(async (req, res) => {
    if (req.userRole !== 'recruiter') {
        throw new apiError(403, " Only recruiters can view job applications")
    }

    const { jobId } = req.params;

    if (!isValidObjectId(jobId)) {
        throw new apiError(400, "Invalid jobId")
    }

    const job = await Job.findById(jobId);
    if (!job) {
        throw new apiError(404, "Job not found");
    }

    if (job.recruiterId.toString() !== req.user._id.toString()) {
        throw new apiError(403, "You are not authorized to view applications for this job");
    }

    const applications = await Application.aggregate([
        {
            $match: {
                jobId: new mongoose.Types.ObjectId(jobId)  // converted jobId into object type
            }
        },
        {
            $lookup: {
                from: "students",
                localField: "userId",
                foreignField: "_id",  // students._id
                as: "Applicants",
                pipeline: [
                    {
                        $project: {
                            _id: 1,
                            name: 1,
                            email: 1,
                            branch: 1,
                            resume: 1
                        }
                    }
                ]
            }
        },
        {
            $unwind: {
                path: "$Applicants",
                preserveNullAndEmptyArrays: true
            }
        },
        {
            $sort: { createdAt: -1 }
        }
    ])

    return res
        .status(200)
        .json(
            new apiResponse(200, applications, "Job applications fetched successfully")
        );
})

const getRecruiterApplications = asyncHandler(async (req, res) => {
    if (req.userRole !== 'recruiter') {
        throw new apiError(403, "Only recruiters can view their applications");
    }

    const jobs = await Job.find({ recruiterId: req.user._id }).select('_id');
    const jobIds = jobs.map(j => j._id);

    const applications = await Application.aggregate([
        {
            $match: {
                jobId: { $in: jobIds }
            }
        },
        {
            $lookup: {
                from: "jobs",
                localField: "jobId",
                foreignField: "_id",
                as: "job",
                pipeline: [
                    {
                        $project: {
                            _id: 1,
                            title: 1,
                            companyName: 1,
                            location: 1,
                            employmentType: 1
                        }
                    }
                ]
            }
        },
        {
            $unwind: {
                path: "$job",
                preserveNullAndEmptyArrays: true
            }
        },
        {
            $lookup: {
                from: "students",
                localField: "userId",
                foreignField: "_id",
                as: "Applicants",
                pipeline: [
                    {
                        $project: {
                            _id: 1,
                            name: 1,
                            email: 1,
                            branch: 1,
                            resume: 1
                        }
                    }
                ]
            }
        },
        {
            $unwind: {
                path: "$Applicants",
                preserveNullAndEmptyArrays: true
            }
        },
        {
            $sort: { createdAt: -1 }
        }
    ]);

    return res
        .status(200)
        .json(new apiResponse(200, applications, "Recruiter applications fetched successfully"));
});

const updateApplicationStatus = asyncHandler(async (req, res) => {
    if (req.userRole !== 'recruiter') {
        throw new apiError(403, " Only recruiters can update applications")
    }

    const { jobId, applicationId } = req.params;
    const { status } = req.body;

    if (!isValidObjectId(jobId) || !isValidObjectId(applicationId)) {
        throw new apiError(400, "Invalid jobId or applicationId")
    }

    if (!status || typeof status !== "string") {
        throw new apiError(400, "Application status is required");
    }

    const validStatuses = ["applied", "shortlisted", "interview-scheduled", "interviewed", "selected", "rejected"];
    if (!validStatuses.includes(status)) {
        throw new apiError(400, `Invalid status. Must be one of: ${validStatuses.join(", ")}`);
    }

    const job = await Job.findById(jobId);

    if (!job) {
        throw new apiError(404, "Job not found");
    }

    if (job.recruiterId.toString() !== req.user._id.toString()) {
        throw new apiError(403, "You are not authorized to view applications for this job");
    }

    const application = await Application.findOne({
        _id: applicationId,
        jobId: job._id
    });

    if (!application) {
        throw new apiError(404, "Application not found for this job");
    }

    // Update the status
    application.status = status;

    // Runs the pre-save hook (statusHistory will maintained by this hook)
    await application.save();

    return res
        .status(200)
        .json(new apiResponse(200, application, "Status updated successfully"))

})

const rejectApplication = asyncHandler(async (req, res) => {
    if (req.userRole !== 'recruiter') {
        throw new apiError(403, "Only recruiters can reject applications");
    }

    const { jobId, applicationId } = req.params;

    if (!isValidObjectId(jobId) || !isValidObjectId(applicationId)) {
        throw new apiError(400, "Invalid jobId or applicationId");
    }

    const job = await Job.findById(jobId);
    if (!job) {
        throw new apiError(404, "Job not found");
    }

    if (job.recruiterId.toString() !== req.user._id.toString()) {
        throw new apiError(403, "You are not authorized to manage applications for this job");
    }

    const application = await Application.findOne({
        _id: applicationId,
        jobId: job._id
    });

    if (!application) {
        throw new apiError(404, "Application not found for this job");
    }

    if (application.status === "rejected") {
        throw new apiError(400, "Application is already rejected");
    }

    application.status = "rejected";
    await application.save();

    return res
        .status(200)
        .json(new apiResponse(200, application, "Application rejected successfully"))
})

export {
    sendApplicaton,
    withdrawnApplication,
    getApplication,
    getAllApplications,
    deleteApplication,
    getJobApplications,
    updateApplicationStatus,
    rejectApplication
};