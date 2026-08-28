import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors"

const app = express();
app.use(cors({      // allowing access
    origin: process.env.CORS_ORIGIN,
    credentials:true
}))

app.use(express.json({ limit: "16kb" }));    // allowing json files request
app.use(express.urlencoded({ extended: true, limit : "16kb" }));   // allowing url requests
app.use(express.static("public"))   // it tells that to store user information on public folder
app.use(cookieParser())

        // Router
import studentRouter from "./routes/student.routes.js"
import applicationRouter from "./routes/application.routes.js"
import recruiter from "./routes/recruiter.routes.js"
import jobRouter from "./routes/job.routes.js"
app.use("/api/v1/student", studentRouter)       // student auth & profile
app.use("/api/v1/application", applicationRouter)  // applications
app.use("/api/v1/recruiter", recruiter)           // recruiter auth & profile
app.use("/api/v1/jobs", jobRouter)                // job listings


// ─── Global Error Handler ────────────────────────────────────────────────────
// Must have 4 params (err, req, res, next) for Express to treat it as an error
// handler. Converts apiError instances into a consistent JSON shape so the
// frontend's `err.response?.data?.message` always contains the real message.
app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message    = err.message    || "Something went wrong";

    res.status(statusCode).json({
        success: false,
        statusCode,
        message,
        errors: err.errors || []
    });
});

export {app}