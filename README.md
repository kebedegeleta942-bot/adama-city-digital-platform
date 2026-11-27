# Adama City Digital Platform

### A Digital Civic Case Management and Public Service Platform

**Connecting Citizens, Government Departments, and City Administrators Through Technology.**

The **Adama City Digital Platform** is a full-stack civic technology solution designed to improve how public service requests and administrative cases are submitted, managed, assigned, and monitored within Adama City.

The platform provides a centralized digital environment where citizens can submit service-related cases, while government administrators, supervisors, and field officers can coordinate operations, manage assignments, track progress, and improve service delivery.

By digitizing case management workflows, the platform aims to enhance administrative efficiency, transparency, accountability, and communication between citizens and public institutions.

---

## 🌍 Project Overview

Traditional public service management can involve fragmented communication, manual documentation, and difficulties tracking the progress of citizen requests.

The Adama City Digital Platform addresses these challenges through a centralized case management system that connects citizens with relevant city administration departments.

It supports multiple administrative roles, allowing each user to access functionality according to their responsibilities.

### Key Objectives

- **Digital Service Delivery:** Enable citizens to submit service requests digitally.
- **Centralized Case Management:** Manage public service cases through one platform.
- **Administrative Coordination:** Improve collaboration between administrators, supervisors, and field officers.
- **Transparency:** Provide visibility into case status and progress.
- **Accountability:** Support assignment, monitoring, and tracking of administrative responsibilities.
- **Improved Communication:** Facilitate communication through comments and notifications.

---

## ✨ Key Features

### 👥 User Management and Authentication

- Secure user authentication.
- Role-based access control.
- User profile and account management.
- Role-aware navigation and dashboards.
- Authentication session management through `/auth/me`.

### 📝 Citizen Case Management

- Digital citizen case submission.
- Case listing and searching.
- Detailed case information.
- Case status tracking.
- Comments and communication.
- File attachments and supporting documents.

### 🏢 Administrative Management

- Centralized administration dashboard.
- Dashboard statistics and monitoring.
- Case assignment and reassignment.
- Case status transitions.
- User administration.
- Sub-city and kebele information display.
- Department-oriented administrative workflows.

### 🔔 Notifications

- In-platform notifications.
- Individual notification reading.
- Mark-all-as-read functionality.
- Updates related to case management activities.

### 📱 Responsive Interface

- Responsive desktop and mobile layouts.
- Role-aware navigation.
- Organized dashboards.
- Accessible case management interfaces.

---

## 🏗️ System Architecture

The platform follows a full-stack client-server architecture. The frontend communicates with the backend through REST API endpoints, while the backend handles authentication, authorization, business logic, and database operations.

### Architecture Diagram

```mermaid
flowchart TD
    U[Platform Users]

    U --> C[Citizens]
    U --> A[Administrators]
    U --> S[Supervisors]
    U --> F[Field Officers]

    C --> FE[React Frontend]
    A --> FE
    S --> FE
    F --> FE

    FE -->|REST API| API[Node.js / Express Backend]

    API --> AUTH[Authentication & Authorization]
    API --> CASE[Case Management]
    API --> ASSIGN[Case Assignment]
    API --> COMMENT[Comments & Attachments]
    API --> NOTIFY[Notification Management]
    API --> USER[User Administration]

    AUTH --> DB[(PostgreSQL Database)]
    CASE --> DB
    ASSIGN --> DB
    COMMENT --> DB
    NOTIFY --> DB
    USER --> DB
```

### How It Works

1. **User Interaction:** Citizens and authorized government personnel access the platform through the web interface.
2. **Frontend Processing:** The React application handles navigation, forms, dashboards, and user interactions.
3. **API Communication:** The frontend communicates with the Express backend through REST API requests.
4. **Authentication and Authorization:** The backend verifies user identity and role-based permissions.
5. **Business Logic:** The backend processes case submissions, assignments, status updates, comments, and notifications.
6. **Database Operations:** Prisma ORM communicates with the database to store and retrieve application data.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| API Architecture | REST API |
| Authentication | Role-based authentication |
| Development Tools | npm, Git, GitHub |

---

## 📂 Project Structure

The project is organized into two main applications: the frontend and backend.

```text
adama-city-digital-platform/
│
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Application pages
│   │   ├── services/         # Backend API integration
│   │   ├── contexts/         # Global application state
│   │   ├── hooks/            # Custom React hooks
│   │   ├── assets/           # Images and static assets
│   │   └── styles/           # Application styling
│   │
│   ├── public/
│   ├── .env.example
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── routes/           # REST API endpoints
│   │   ├── middleware/       # Authentication and authorization
│   │   ├── services/         # Business logic
│   │   └── ...
│   │
│   ├── prisma/
│   │   ├── schema.prisma     # Database schema
│   │   └── seed.ts           # Initial database data
│   │
│   ├── .env.example
│   └── package.json
│
└── README.md
```
---

## 🚀 Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- npm
- [PostgreSQL](https://www.postgresql.org/)
- [Git](https://git-scm.com/)

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL

cd adama-city-digital-platform
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create the environment configuration file:

```bat
copy .env.example .env
```

Configure the following variables in `backend/.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/DATABASE_NAME"
SEED_ADMIN_PASSWORD=your_secure_password
```

Generate the Prisma client:

```bash
npx prisma generate
```

Synchronize the database schema:

```bash
npx prisma db push
```

Seed the database:

```bash
npx tsx prisma/seed.ts
```

Run type checking:

```bash
npm run typecheck
```

Start the backend development server:

```bash
npm run dev
```

Backend:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create the frontend environment file:

```bat
copy .env.example .env
```

Start the frontend:

```bash
npm run dev
```

Frontend:

`http://localhost:5173`

---

## 🔑 Development Seed Accounts

The database seed process provides initial administrative accounts for development and testing.

| Account | Email |
|---|---|
| Main Administrator | `admin@adama.local` |
| Infrastructure Administrator | `infrastructure.admin@adama.local` |
| Roads Supervisor | `roads.supervisor@adama.local` |

**Password:** All accounts use the password configured through `SEED_ADMIN_PASSWORD` when the database seed runs.

These are development accounts. Configure secure credentials before deploying to a production environment.

---

## 🔄 Core Case Management Workflow

The platform supports a digital workflow for handling citizen service requests.

```mermaid
flowchart TD
    A[Citizen Submits a Case]
    B[Case Stored in the System]
    C[Administrator Reviews Case]
    D[Case Assigned to Responsible Team]
    E[Supervisor Coordinates Work]
    F[Field Officer Handles Assignment]
    G[Case Status Updated]
    H[Citizen and Relevant Users Notified]
    I[Case Progress Monitored]

    A --> B --> C --> D --> E --> F --> G --> H --> I
```

*The diagram illustrates the intended high-level workflow; actual status transitions and permissions are controlled by the backend implementation.*

---

## 🔐 Security and Access Control

The platform uses authentication and role-aware functionality to help protect administrative operations and citizen information.

Key considerations include:

- Protected API endpoints.
- Authentication verification.
- Role-based authorization.
- Controlled administrative access.
- Secure environment configuration.
- Database access through Prisma ORM.
- Responsible handling of citizen-submitted information and attachments.

---

## 🎯 Target Users

- **Citizens:** Submit and monitor public service cases.
- **Administrators:** Manage users, cases, and administrative operations.
- **Supervisors:** Coordinate case assignments and monitor departmental activities.
- **Field Officers:** Handle assigned cases and provide progress updates.

---

## 🚧 Future Development Opportunities

Potential areas for future enhancement include:

- Dedicated Android and iOS applications.
- SMS-based citizen notifications.
- Interactive geographical case mapping.
- Advanced administrative analytics and reporting.
- Case prioritization and automated routing.
- Citizen feedback and satisfaction tracking.
- Multilingual support.
- Integration with other government digital services.

---

## 🤝 Contribution

Contributions, suggestions, and feedback are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement and test your changes.
4. Commit your changes with descriptive messages.
5. Submit a pull request.

---

## 👨‍💻 Developer

**Geleta Kebede**

Computer Science and Engineering Student  
Adama Science and Technology University (ASTU)

Interested in full-stack software engineering, backend development, civic technology, and building practical digital solutions that address real-world challenges.

---

## 📜 License

Refer to the repository's license file for licensing and usage permissions.

---

<p align="center">

**Adama City Digital Platform**

*Digitizing Public Services. Improving City Management. Connecting Communities.*

</p>
