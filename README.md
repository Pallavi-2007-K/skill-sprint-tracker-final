# Skill Sprint Tracker

A full-stack MERN (MongoDB, Express.js, React with Vite, Node.js) application to plan, track, filter, search, and update learning sprint topics cleanly in one place.

---

## Features & Functionality

- **Create & Manage Sprint Topics:** Add learning topics with category, target date, priority, status (`Not Started`, `In Progress`, `Completed`), progress percentage, notes, and reference resource URLs.
- **Search & Multi-Criteria Filtering:** Real-time search across topics alongside status/category filters for fast tracking.
- **Progress Tracking & Inline Updates:** Update topic status, completion percentage, or details with immediate MongoDB persistence.
- **Input Validation & Error Handling:** Backend validation for safe regex search escaping, HTTP/HTTPS resource URLs, non-negative finite numbers, whitelisted update fields, and MongoDB `ObjectId` checks.

---

## Technologies Used

- **Frontend:** React.js (Vite), Axios, CSS3
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas (Mongoose ODM)
- **AI Development Tool:** Code0 VS Code Extension (`frigga.code0`)

---

## Application Architecture

```text
skill-sprint-tracker/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB Atlas connection setup
│   ├── models/
│   │   └── Topic.js           # Mongoose schema & field constraints
│   ├── routes/
│   │   └── topicRoutes.js     # RESTful CRUD, search, filter & validation endpoints
│   ├── .env                   # Environment variables (MONGO_URI, PORT - gitignored)
│   ├── package.json
│   └── server.js              # Express server initialization & middleware
└── frontend/
    ├── src/
    │   ├── api.js             # Axios HTTP client configuration
    │   ├── App.jsx            # Main dashboard UI, state management & CRUD workflows
    │   ├── App.css            # Application styling
    │   └── main.jsx           # React entry point
    ├── index.html
    └── package.json
