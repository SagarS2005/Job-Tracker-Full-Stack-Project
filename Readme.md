# 🚀 JobTrackr — Placement & Job Tracker (MERN Full-Stack)

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-success?style=for-the-badge&logo=vercel)](https://job-tracker-delta-gold.vercel.app/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=flat&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-Media_Storage-3448C5?style=flat&logo=cloudinary&logoColor=white)](https://cloudinary.com/)
[![License](https://img.shields.io/badge/License-ISC-blue.svg)](LICENSE)

**Live Application:** 🌐 [https://job-tracker-delta-gold.vercel.app/](https://job-tracker-delta-gold.vercel.app/)

**JobTrackr** is a full-stack platform designed to streamline campus placements and job recruitment. It features dual role-based workflows for **Students** and **Recruiters**, offering application lifecycle tracking, resume parsing & streaming, interactive analytics dashboards, and secure JWT authentication.

---

## ✨ Features

### 🎓 Student Portal
* **Student Authentication & Profile:** Secure signup, login, and profile editing (branch, batch, skills).
* **Resume Management:** Upload, update, and securely preview PDF resumes powered by Cloudinary.
* **Job Discovery:** Browse active job listings with skill tags, salary ranges, deadlines, and company details.
* **1-Click Application:** Apply to jobs with attached profile credentials and resume.
* **Live Application Tracking:** Track real-time application stages (`applied` ➔ `shortlisted` ➔ `interview-scheduled` ➔ `interviewed` ➔ `offered` / `rejected`).
* **Application History & Withdrawal:** View chronological status change history or withdraw active applications.
* **Student Dashboard:** Interactive charts (via Recharts) displaying application conversion rates and status breakdown.

### 🏢 Recruiter Portal
* **Recruiter Authentication & Company Profile:** Manage company info and recruiter credentials.
* **Job Management:** Post new jobs/internships, edit job statuses (`open` / `closed`), and delete expired listings.
* **Candidate Review:** View all applicants per job with applicant profile details and viewable PDF resumes.
* **Status Pipeline Control:** Move applicants through hiring stages (`shortlisted`, `interview-scheduled`, `offered`, `rejected`).
* **Recruiter Analytics Dashboard:** Visualize hiring funnel, total applicants per job, and conversion stats.

### 🛡️ Core & Security Features
* **Dual-Role JWT Authentication:** Access & Refresh token system stored in HTTP-only cross-site cookies (`sameSite: "none"` / `"lax"` adaptive).
* **Password Encryption:** Salted bcrypt hashing.
* **Secure File Uploads:** Multer disk storage pipeline with Cloudinary cloud storage and stream viewing.
* **Modern UI & Theming:** Clean glassmorphism design with responsive navigation, notifications, and Dark / Light theme toggle.

---

## 🛠️ Tech Stack

| Domain | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, React Router v7, Zustand (State Management), Recharts, React Hook Form, Vanilla CSS |
| **Backend** | Node.js, Express.js (v5), Cookie-Parser, CORS, Dotenv |
| **Database** | MongoDB Atlas, Mongoose (with `mongoose-aggregate-paginate-v2`) |
| **Authentication** | JSON Web Tokens (JWT), Bcrypt |
| **Media & Storage** | Cloudinary API, Multer |
| **Deployment** | Vercel (Frontend), Render / Railway (Backend), MongoDB Atlas (Cloud DB) |

---

## 📁 Project Structure

```text
Job-Search/
├── frontend/                     # React + Vite Client
│   ├── public/                   # Static assets & icons
│   ├── src/
│   │   ├── api/                  # Axios instances & API modules
│   │   │   ├── axios.js
│   │   │   ├── studentApi.js
│   │   │   ├── recruiterApi.js
│   │   │   ├── jobApi.js
│   │   │   └── applicationApi.js
│   │   ├── components/           # Reusable UI components & navigation
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── JobCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── Landing.jsx       # Public landing page
│   │   │   ├── auth/             # Login & Register views (Student / Recruiter)
│   │   │   ├── student/          # Student Dashboard, Jobs, Applications, Profile
│   │   │   └── recruiter/        # Recruiter Dashboard, Post Job, My Jobs, Applicants
│   │   ├── store/                # Zustand global stores (auth, theme)
│   │   ├── App.jsx               # App routes & layout
│   │   ├── main.jsx              # Application entrypoint
│   │   └── index.css             # Global styles & theme variables
│   ├── package.json
│   └── vite.config.js
│
├── src/                          # Express.js Backend API
│   ├── controller/               # Business logic
│   │   ├── student.controller.js
│   │   ├── recruiter.controller.js
│   │   ├── job.controller.js
│   │   └── applications.controller.js
│   ├── db/                       # Database connection
│   │   └── index.js
│   ├── middlewares/              # Express middlewares
│   │   ├── auth.middleware.js    # JWT verification
│   │   ├── roles.middleware.js   # Role-based access control
│   │   └── uploadFiles.js        # Multer disk upload
│   ├── model/                    # Mongoose database schemas
│   │   ├── student.model.js
│   │   ├── recruiter.model.js
│   │   ├── job.model.js
│   │   └── application.model.js
│   ├── routes/                   # REST API routes
│   │   ├── student.routes.js
│   │   ├── recruiter.routes.js
│   │   ├── job.routes.js
│   │   └── application.routes.js
│   ├── utilities/                # Helper utilities (apiResponse, apiError, asyncHandler, cloudinary)
│   ├── app.js                    # Express app configuration & CORS
│   └── index.js                  # Server entrypoint
│
├── public/                       # Backend temp uploads folder
│   └── temp/
├── package.json
└── Readme.md
```

---

## 🗄️ Database Models

```text
Student                        Recruiter                     Job                           Application
├── name                       ├── name                      ├── recruiterId (Ref)         ├── jobId (Ref)
├── email                      ├── email                     ├── title                     ├── studentId (Ref)
├── password (hashed)          ├── password (hashed)         ├── description               ├── recruiterId (Ref)
├── branch                     ├── companyName               ├── location                  ├── status
├── batch                      ├── role ("recruiter")        ├── employmentType            ├── appliedDate
├── resume: {url, publicId}    ├── refreshToken              ├── salary                    ├── statusHistory: [
├── role ("student")           └── timestamps                ├── skills: []                │    { status, changedAt }
├── refreshToken                                             ├── deadline                  │   ]
└── timestamps                                               ├── status ("open"/"closed")  └── timestamps
                                                             └── timestamps
```

---

## 🔌 API Endpoints Reference

### 🧑‍🎓 Student Routes (`/api/v1/student`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/register` | Register new student account + upload resume | No |
| `POST` | `/login` | Authenticate student and issue tokens/cookies | No |
| `POST` | `/logout` | Clear auth cookies and invalidate token | Yes |
| `GET` | `/currentUser` | Fetch logged-in student profile | Yes |
| `PATCH` | `/updateUser` | Update student account details | Yes |
| `PATCH` | `/updateResume` | Upload replacement resume PDF | Yes |
| `GET` | `/resume-url` | Generate Cloudinary signed resume URL | Yes |
| `GET` | `/resume/view` | Stream resume PDF inline | Yes |

### 🏢 Recruiter Routes (`/api/v1/recruiter`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/register` | Register new recruiter account | No |
| `POST` | `/login` | Authenticate recruiter and issue tokens/cookies | No |
| `POST` | `/logout` | Clear recruiter session | Yes |
| `GET` | `/currentUser` | Fetch recruiter profile & company details | Yes |
| `PATCH` | `/updateUser` | Update recruiter company profile | Yes |

### 💼 Job Routes (`/api/v1/jobs`)
| Method | Endpoint | Description | Role / Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/getAllJobs` | Fetch all open job listings with filters | Student / Recruiter |
| `GET` | `/getJob/:jobId` | Fetch specific job details | Student / Recruiter |
| `POST` | `/postJob` | Create new job post | Recruiter Only |
| `GET` | `/myJobs` | Fetch jobs posted by logged-in recruiter | Recruiter Only |
| `PATCH` | `/update-status/:jobId/:status` | Toggle job status (`open`/`closed`) | Recruiter Only |
| `DELETE` | `/delete-job/:jobId` | Remove a job listing | Recruiter Only |

### 📝 Application Routes (`/api/v1/application`)
| Method | Endpoint | Description | Role / Auth |
| :--- | :--- | :--- | :--- |
| `POST` | `/apply/:jobId` | Submit job application | Student Only |
| `GET` | `/getAllApplications` | Get all applications of logged-in student | Student Only |
| `GET` | `/getApplication/:applicationId` | Get application details & timeline | Student |
| `PATCH` | `/withdrawApplication/:applicationId` | Withdraw application | Student |
| `DELETE` | `/deleteApplication/:applicationId` | Delete application record | Student |
| `GET` | `/getJobApplications/:jobId` | Get all candidate applicants for a job | Recruiter Only |
| `PATCH` | `/updateStatus/:jobId/:applicationId` | Update candidate hiring stage (Select, Shortlist, etc.) | Recruiter Only |
| `PATCH` | `/reject/:jobId/:applicationId` | Mark candidate application rejected | Recruiter Only |

---

## ⚙️ Local Development Setup

### 1. Prerequisites
* [Node.js](https://nodejs.org/) (v18 or higher)
* [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account
* [Cloudinary](https://cloudinary.com/) account for resume storage

### 2. Clone the Repository
```bash
git clone https://github.com/SagarS2005/Job-Search.git
cd Job-Search
```

### 3. Backend Setup
Create a `.env` file in the root directory:
```env
PORT=8000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
CORS_ORIGIN=http://localhost:5173

ACCESS_TOKEN_SECRET=your_access_token_secret_key
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your_refresh_token_secret_key
REFRESH_TOKEN_EXPIRY=10d

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Install backend dependencies and run:
```bash
npm install
npm run dev
```
Backend will start on `http://localhost:8000`.

### 4. Frontend Setup
In a new terminal, navigate to the `frontend` folder:
```bash
cd frontend
npm install
npm run dev
```
Frontend will start on `http://localhost:5173`.

---

## 🌐 Production Deployment

### Backend (Render / Railway)
1. Link your GitHub repository to a new **Web Service**.
2. **Build Command:** `npm install`
3. **Start Command:** `npm start`
4. Set Environment Variables (`NODE_ENV=production`, `MONGO_URI`, `ACCESS_TOKEN_SECRET`, `CLOUDINARY_*`, and set `CORS_ORIGIN` to your deployed frontend domain).

### Frontend (Vercel / Netlify)
1. Import your GitHub repository.
2. **Root Directory:** `frontend`
3. **Framework Preset:** `Vite`
4. Set Environment Variable:
   * `VITE_API_BASE_URL` = `https://<YOUR_RENDER_BACKEND_URL>/api/v1`
5. Deploy!

---

## 👨‍💻 Author

**Sagar Sahu**
* GitHub: [@SagarS2005](https://github.com/SagarS2005)

---

## 📄 License

This project is licensed under the [ISC License](LICENSE).
