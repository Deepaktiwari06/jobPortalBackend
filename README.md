# Job Portal Backend API (MERN Stack)

A production-ready backend system for a Job Portal application built using Node.js, Express.js, and MongoDB. This project provides secure RESTful APIs for authentication, job management, company management, and job application tracking using JWT-based authentication and role-based access control.


##  Key Features

- JWT Based Authentication & Authorization
- Role-Based Access Control (Admin / User)
- Job Posting and Management System
- Company Management Module
- Job Application System
- Application Status Update (Pending / Accepted / Rejected)
- Protected Routes using Middleware
- MongoDB Relationships using Mongoose
- RESTful API Architecture
- Secure Environment Configuration


## Technology Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- REST APIs
- Postman (API Testing)
- MVC Architecture
- Git & GitHub


##  Project Structure

backend/
├── controllers/
├── models/
├── routes/
├── middleware/
├── config/
├── utils/
├── index.js
├── package.json
└── .env.example

##  Environment Setup

Create a `.env` file in the root directory and add:

PORT=9000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key

##  How To Run Project Locally

Clone the repository:

git clone https://github.com/Deepaktiwari06/job-portal-backend.git

Install dependencies:

npm install

Run the server:

npm run dev

Server will start at:

http://localhost:9000

##  API Endpoints

### Authentication

| Method | Endpoint       | Description       |
| ------ | -------------- | ----------------- |
| POST   | /user/register | Register new user |
| POST   | /user/login    | Login user        |


### Job Management

| Method | Endpoint          | Description        |
| ------ | ----------------- | ------------------ |
| POST   | /job/post         | Create job (Admin) |
| GET    | /job/get          | Get all jobs       |
| GET    | /job/get/:id      | Get job by ID      |
| GET    | /job/getadminjobs | Get admin jobs     |


### Application Management

| Method | Endpoint           | Description               |
| ------ | ------------------ | ------------------------- |
| POST   | /apply/:jobId      | Apply for job             |
| POST   | /status/:id/update | Update application status |

##  Authorization Header Format

For protected routes add:

Authorization: Bearer your_token_here

##  API Testing

All APIs have been tested using Postman to ensure correct request handling and response validation.


##  Future Improvements

- Frontend Integration using React
- Admin Dashboard UI
- Resume Upload Feature
- Email Notification System
- Pagination and Advanced Filters

---

## Developer

Deepak Tiwari  
GitHub: https://github.com/Deepaktiwari06
