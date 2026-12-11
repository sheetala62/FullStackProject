# 🎯 PartTime Job Portal

A full-stack web application connecting students and job seekers with flexible online part-time remote job opportunities.

## 📋 Features

### For Students
- Browse and search jobs without login
- Advanced filtering (category, location, salary, job type)
- Save/bookmark jobs
- Upload resume (PDF)
- Apply for jobs with cover letter
- Track application status
- Manage profile

### For Employers
- Post and manage jobs
- View applicants with skill matching
- Filter applicants by skills and status
- Shortlist candidates
- Approve/reject applications
- Company profile management

### For Admins
- User management
- Job oversight
- Platform statistics

## 🛠️ Tech Stack

### Frontend
- React.js with Vite
- Tailwind CSS
- React Router DOM
- Axios
- React Icons
- React Toastify

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- Multer (file uploads)
- bcryptjs

## 🚀 Installation

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas account or local MongoDB
- npm or yarn

### Backend Setup

1. Navigate to backend:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Copy the example env file and fill in your values:
```bash
cp .env.example .env
```

The only required fields to start locally are `MONGO_URI`, `JWT_SECRET_KEY`, and `FRONTEND_URL`. See `.env.example` for all variables.

4. Start the server:
```bash
node server.js
```

5. Seed sample jobs (creates a sample employer and 8 job listings):
```bash
node seedJobs.js
```

6. Create the admin account (the API cannot register admins — this script does it directly):
```bash
node createAdmin.js
```

The script reads `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`. It is safe to run more than once — it does nothing if the admin already exists.
### Frontend Setup

1. Navigate to frontend:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```env
VITE_API_URL=http://localhost:4000
```

4. Start development server:
```bash
npm run dev
```

## 🌐 Access

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:4000

## 👥 Default Credentials

### Student
- Email: `student@test.com`
- Password: `Student123!`

### Employer
- Email: `employer@jobportal.com`
- Password: `employer123`

## 📁 Project Structure

```
fullstack/
├── backend/
│   ├── config/          # Database configuration
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Auth & error handling
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API routes
│   ├── uploads/         # Uploaded files
│   └── server.js        # Entry point
│
└── frontend/
    ├── public/          # Static assets
    └── src/
        ├── components/  # Reusable components
        ├── context/     # React context
        ├── pages/       # Page components
        ├── utils/       # Utilities
        └── App.jsx      # Main component
```

## 🔑 Key Features

### Skill Matching
- Automatic calculation of skill match percentage
- Visual indicators for match quality
- Highlighted matched skills

### Smart Filtering
- Filter by status, skills, location
- Real-time search
- Shortlist functionality

### Resume Management
- PDF upload support
- 5MB file size limit
- Secure local storage
- Direct download for employers

## 📝 API Endpoints

### Public
- `GET /api/jobs` - Get all jobs
- `GET /api/jobs/:id` - Get job details
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login

### Student (Protected)
- `GET /api/student/my-profile` - Get profile
- `POST /api/student/upload-resume` - Upload resume
- `POST /api/student/apply/:jobId` - Apply for job
- `GET /api/student/my-applications` - Get applications

### Employer (Protected)
- `POST /api/employer/jobs` - Post job
- `GET /api/employer/my-jobs` - Get my jobs
- `GET /api/employer/jobs/:jobId/applicants` - Get applicants
- `PUT /api/employer/applications/:id` - Update application status

## 🎨 Design Features

- Responsive design (mobile, tablet, desktop)
- Modern UI with Tailwind CSS
- Smooth animations and transitions
- Toast notifications
- Loading states
- Error handling

## 📄 License

This project is for educational and portfolio purposes.

## 🤝 Contributing

This is a portfolio project. Feel free to fork and customize for your needs.

## 🧪 Testing

This project includes comprehensive testing artifacts in the `testing/` folder to demonstrate professional QA practices.

### What's Included

#### 1. **Test Cases** (`testing/test-cases.csv`)
- 20 manual test cases covering all core flows
- Covers Auth, Student, Employer, Admin, and Public modules
- Each test case includes: ID, module, title, preconditions, steps, test data, expected result, and priority
- Status tracked (Pass/Fail) for quick regression testing

#### 2. **Bug Log** (`testing/BUG_LOG.md`)
- 6 possible defects found during static code analysis (none confirmed against a running app yet)
- Each entry includes: severity, module, file reference, description, impact, reproduction steps, and suggested fix
- Update each entry's Status to "Confirmed" or "Not reproduced" after you run the tests

#### 3. **Postman Collection** (`testing/postman/`)
- **JobPortal.postman_collection.json**: 30+ API requests across 5 folders (Health, Auth, Public Jobs, Student, Employer, Admin)
- **JobPortal.postman_environment.json**: 15 environment variables with auto-population via test scripts
- Each request includes `pm.test()` assertions for status codes and response validation
- Tokens and IDs auto-extracted and chained across requests

**How to use:**
1. Import both files into Postman
2. Select the "Job Portal — Local" environment
3. Create an admin account by running `node createAdmin.js` inside the `backend/` folder (set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env` first)
4. Run the folders in order: Health → Auth → Public Jobs → Student → Employer → Admin
5. All tokens and IDs populate automatically — just watch the tests pass ✅

#### 4. **JMeter Load Test** (`testing/jmeter/JobPortal_LoadTest.jmx`)
- Simulates 10 concurrent users browsing jobs for 60 seconds
- Tests 3 endpoints: `/health`, `/api/jobs` (list), `/api/jobs/:id` (detail)
- Includes JSON extractor to chain the first job ID into the detail request
- Configured with 1-second think time and response assertions

**How to run:**
1. Install [Apache JMeter](https://jmeter.apache.org/download_jmeter.cgi)
2. Open JMeter GUI: `jmeter`
3. File → Open → `testing/jmeter/JobPortal_LoadTest.jmx`
4. Ensure the backend is running and has at least one active job in the database
5. Click the green "Start" button
6. View results in "Summary Report" and "View Results Tree" listeners

### Quick Start

**Run the backend and seed sample data:**
```bash
cd backend
npm install
node server.js
```

**Import and run the Postman collection** to verify all endpoints.

**Load test with JMeter** to check performance under concurrent load (10 users over 60s).

**Refer to `testing/BUG_LOG.md`** for known issues before deploying to production.

---

**Built with ❤️ for connecting job seekers with opportunities**
