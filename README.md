# TaskManager - Intelligent Task Management System

TaskManager is a modern, full-stack application designed to streamline task allocation and management using an intelligent candidate selection process. Built with a robust React frontend and a scalable Node.js/Express backend, it offers real-time updates and a premium user experience.

## 🚀 Features
- **Intelligent Allocation**: Advanced logic to identify and assign tasks to the best candidates.
- **Real-time Updates**: Powered by Socket.io for instantaneous task status changes and notifications.
- **Secure Authentication**: Robust user authentication using JWT and bcrypt for password hashing.
- **Premium UI/UX**: A beautiful, responsive interface built with Tailwind CSS 4, Framer Motion for animations, and Lucide icons.
- **Task Analytics**: Comprehensive task tracking and status management.
- **Responsive Design**: Fully optimized for desktops, tablets, and mobile devices.

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19 with Vite
- **State Management**: Zustand
- **Styling**: Tailwind CSS 4
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Routing**: React Router Dom 7
- **HTTP Client**: Axios
- **Notifications**: React Hot Toast

### Backend
- **Runtime**: Node.js
- **Framework**: Express 5
- **Database**: MongoDB with Mongoose
- **Real-time**: Socket.io
- **Security**: JWT (JSON Web Tokens), Helmet, BcryptJS
- **Logging**: Morgan

## 📂 Project Structure
```
├── Backend/          # Node.js/Express API
│   ├── config/       # Configuration files
│   ├── controllers/  # Request handlers
│   ├── middlewares/  # Custom Express middlewares
│   ├── models/       # Mongoose schemas
│   ├── routes/       # API endpoints
│   ├── services/     # Business logic
│   └── server.js     # Entry point
├── Frontend/         # React Application
│   ├── src/
│   │   ├── api/      # Axios instances and API calls
│   │   ├── features/ # Modular feature folder (Allocation, etc.)
│   │   ├── pages/    # Main page components
│   │   ├── components/# Reusable UI components
│   │   └── main.tsx  # App entry point
└── README.md         # Project documentation
```

## 🚥 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (Local or Atlas)
- npm or yarn

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/Ved10ant/AiTaskManager.git
   cd TaskManager
   ```

2. **Backend Setup**:
   ```bash
   cd Backend
   npm install
   cp .env.example .env
   # Set MONGO_URI and replace JWT_SECRET with a strong random value.
   npm run dev
   ```

3. **Frontend Setup**:
   ```bash
   cd ../Frontend
   npm install
   cp .env.example .env
   npm run dev
   ```

### Environment variables

The backend reads `MONGO_URI`, `JWT_SECRET`, `PORT`, `NODE_ENV`, and `FRONTEND_URL`.
`GEMINI_API_KEY` enables Gemini task analysis; without it, recommendations require
manually entered task skills and use the stored/default difficulty estimate.
`LEGITEMATE_USER` is the configured administrator email; administrator registration
also requires the separately configured `ADMIN_REGISTRATION_SECRET`. The frontend
reads `VITE_API_URL` and optionally `VITE_SOCKET_URL`.
Use the `.env.example` files as templates only; never commit real environment files.

For production, set `NODE_ENV=production`, configure `FRONTEND_URL` to the deployed
frontend origin, set `VITE_API_URL` to the deployed API base ending in `/api`, and
set `VITE_SOCKET_URL` to the API host origin. The backend exposes `/health` for
database-aware health checks. The production build and live database/API workflows
must be verified in the target hosting environment before deployment.
For this deployment, set Render's `FRONTEND_URL` to
`https://ai-task-manager-tawny.vercel.app` (without a trailing slash or route path). Multiple
allowed origins can be comma-separated.

### Checks

Run the backend unit tests with `cd Backend && npm test`. Run frontend checks with
`cd Frontend && npm run build` and `npm run lint`.

## 📝 License
This project is licensed under the ISC License.

## 👥 Contributors
Developed by **Ved10ant**.
