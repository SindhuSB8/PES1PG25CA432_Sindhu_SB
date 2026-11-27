# JobConnect – Job Portal Web Application

## 1. Project Overview

**JobConnect** is a full-stack job portal web application developed using Next.js and PostgreSQL. It connects job seekers with employers through an online platform where job seekers can explore job opportunities, apply for jobs, and upload resumes, while employers can post jobs and manage applications.

The application provides role-based access for job seekers and employers, secure authentication, job listings, resume uploads, and application management.

## 2. Objectives

- Develop a web-based platform for job seekers and employers.
- Implement secure user authentication and role-based access.
- Allow employers to post and manage job vacancies.
- Allow job seekers to browse and apply for jobs.
- Enable resume uploads during job applications.
- Allow employers to view applicants and manage application statuses.
- Store application and user information in PostgreSQL.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| Next.js | Full-stack web application framework |
| React | Frontend user interface |
| TypeScript | Type-safe application development |
| PostgreSQL | Relational database |
| Node.js | Server-side runtime |
| Tailwind CSS | UI styling |
| JWT | Authentication and session token verification |
| Git & GitHub | Version control and source code management |
| Vercel | Deployment platform |

## 4. Features

### Job Seeker

- User registration and login
- Browse available jobs
- View job details
- Apply for jobs
- Upload resumes (PDF, DOC, DOCX)
- Submit application details and cover letters
- Track submitted applications

### Employer

- Employer registration and login
- Create and post job vacancies
- Manage posted jobs
- View job applicants
- View applicant details and resumes
- Update application status

### Security

- Authentication using JWT
- Role-based authorization
- Protected API routes
- Password-based login
- Resume file validation
- Restricted resume uploads to job seekers

## 5. Project Structure

```text
job-portal/
│
├── app/
│   ├── api/
│   │   ├── auth/
│   │   ├── jobs/
│   │   ├── applications/
│   │   └── resumes/
│   │
│   ├── jobs/
│   │   ├── [id]/
│   │   │   └── apply/
│   │   └── page.tsx
│   │
│   ├── login/
│   ├── register/
│   ├── employer/
│   ├── dashboard/
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│
├── lib/
│   ├── db.ts
│   └── auth.ts
│
├── public/
│
├── .env.local
├── package.json
├── tsconfig.json
└── README.md
```

*Note: The exact folder structure may differ depending on the implemented pages and API routes.*

## 6. Database

The application uses PostgreSQL.

### Database Name

```text
jobconnect
```

### Users Table

Stores registered users.

| Column | Description |
|---|---|
| id | Unique user ID |
| full_name | User's full name |
| email | Email address |
| password | Hashed password |
| role | job_seeker or employer |
| created_at | Account creation timestamp |

### Jobs Table

Stores job vacancies posted by employers.

### Applications Table

Stores job applications submitted by job seekers, including applicant information, resume details, cover letter, status, and application date.

## 7. Installation and Setup

### Prerequisites

Install the following:

- Node.js
- npm
- PostgreSQL
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/SindhuSB8/PES1PG25CA432-Sindhu_S_B.git
```

### Step 2: Navigate to the Project

```bash
cd job-portal
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment Variables

Create a `.env.local` file in the project root.

Configure the PostgreSQL connection and authentication secrets according to the variable names used in `lib/db.ts` and `lib/auth.ts`.

Example:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_postgresql_password
DB_NAME=jobconnect

JWT_SECRET=your_secure_secret
```

Replace the example values with your actual configuration. Never commit `.env.local` or actual passwords to GitHub.

### Step 5: Create the PostgreSQL Database

Open PostgreSQL:

```bash
psql -U postgres
```

Create the database:

```sql
CREATE DATABASE jobconnect;
```

Connect to it:

```sql
\c jobconnect
```

Create the tables using the SQL schema files provided in the project, or the database setup queries used during development.

### Step 6: Run the Application

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:3000
```

## 8. Application Workflow

### Job Seeker Workflow

1. Register as a job seeker.
2. Login to the application.
3. Browse available jobs.
4. Select a job and view its details.
5. Click Apply.
6. Enter application details.
7. Upload a resume.
8. Submit the application.
9. Track the application status.

### Employer Workflow

1. Register as an employer.
2. Login to the application.
3. Post a new job vacancy.
4. Manage posted jobs.
5. View applicants.
6. Review applicant details and resumes.
7. Update application status.

## 9. API Routes

The application uses Next.js API routes for backend functionality.

| API | Method | Purpose |
|---|---|---|
| `/api/auth/register` | POST | Register a new user |
| `/api/auth/login` | POST | Authenticate user |
| `/api/jobs` | GET | Retrieve job listings |
| `/api/jobs` | POST | Create a job |
| `/api/jobs/[id]` | GET | Retrieve job details |
| `/api/resumes` | POST | Upload a resume |
| `/api/applications` | POST | Submit a job application |
| `/api/applications` | GET | Retrieve applications |

*The routes and methods listed above represent the application's intended functionality. Refer to the actual source code for the final implemented API list.*

## 10. Deployment

The application can be deployed using Vercel.

### Deployment Steps

1. Push the project source code to GitHub.
2. Login to Vercel.
3. Import the GitHub repository.
4. Configure the environment variables in Vercel project settings.
5. Deploy the application.
6. Test the deployed website and API routes.

**Important:** Resume uploads currently use server-side file storage. Local filesystem storage is not persistent or reliable across Vercel serverless deployments. For production deployment, configure persistent storage such as Cloudinary, Supabase Storage, AWS S3, or another storage service.

## 11. Future Enhancements

- Job search by title, location, and category
- Advanced filtering and sorting
- Email notifications for application updates
- Employer analytics dashboard
- Resume storage using cloud storage
- Profile management
- Password reset functionality
- Improved mobile responsive UI
- Job recommendations

## 12. Conclusion

JobConnect provides a platform for connecting job seekers and employers through a digital recruitment system. It demonstrates full-stack web development using Next.js, React, TypeScript, PostgreSQL, authentication, API development, and deployment concepts.

The project simplifies job discovery, application submission, recruitment, and application management through a centralized web application.

---

**Developed as an academic project.**

"# PES1PG25CA432_Sindhu_SB" 
