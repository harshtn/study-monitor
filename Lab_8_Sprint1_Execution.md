# Lab Experiment 8: Sprint 1 Execution (Design, Development & Testing)

## 1. Review of Sprint 1 Goals and Committed User Stories
**Sprint Goal:** Establish the foundational architecture of the "StudyPulse" system and implement core functionalities necessary for users to access the platform and begin creating their study subjects.

**Committed User Stories:**
- **US01 (Authentication):** As a student, I want to register and log in securely so that my study data remains private and secure.
- **US02 (Subject Management):** As a student, I want to create and manage my subjects so that I can track study time allocated to each course effectively.
- **US03 (Dashboard Base):** As a student, I want to view a dashboard greeting and basic statistics widget so that I have a quick overview of my progress when I log in.

---

## 2. Discussion on Design Approach for Selected User Stories
- **Architecture:** Client-Server architecture utilizing the MERN stack (MongoDB, Express, React, Node).
- **Database Design:** Created non-relational document schemas for `User` and `Subject` using Mongoose. The `Subject` schema references the object ID of the `User` schema to maintain data isolation.
- **Security & Auth:** Utilized JSON Web Tokens (JWT) for stateless authentication. Passwords are encrypted in the database using the bcrypt library at 10 salt rounds.
- **UI/UX Design:** Dark-themed responsive UI using React. The `AuthContext.js` handles global state so that navigation automatically protects private routes (`/dashboard`, `/subjects`).

---

## 3. Mapping UI Screens / UML Elements to Sprint 1 Stories

- **US01 (Authentication):**
  - **UI Screens:** `/login` and `/register` pages.
  - **UML Elements:** 
    - *Use Case Diagram:* "Authenticate User" use case.
    - *Sequence Diagram:* Shows the HTTP POST interaction to `/api/auth/login`, validation by controller, and rendering of the JWT payload to the client.

- **US02 (Subject Management):**
  - **UI Screens:** `/subjects` page showing a list/grid of subjects with a "Create Subject" modal.
  - **UML Elements:** 
    - *Class Diagram:* Highlights the 1-to-many relationship between the `User` class and `Subject` class.

- **US03 (Dashboard Base):**
  - **UI Screens:** `/dashboard` route with the baseline 4-stat summary widget.
  - **UML Elements:** 
    - *Component Diagram:* Shows `App.js` calling the `Dashboard.js` container, which imports the `Layout.js` and stats widgets.

---

## 4. Coding Approach / Framework Selection
- **Frontend Framework:** **React 18** was chosen for a highly responsive, component-based UI design. We utilized Context API (`AuthContext.js`) to manage session states without prop drilling.
- **Routing:** **React Router v6** for seamless client-side routing.
- **Backend Framework:** **Node.js** coupled with **Express.js** allowed us to construct RESTful APIs efficiently using JavaScript on the backend. Routes and models were kept in separate directories for clean MVC-like architecture.
- **Database:** **MongoDB & Mongoose** were selected for flexible JSON-like document storage.

---

## 5. Demonstration of Test Case Preparation from Acceptance Criteria

**User Story:** US01 - Register & Login
**Acceptance Criteria 1:** Application must not allow registration without a valid email and a password of minimum 6 characters.
- **TC01:** *Input:* Valid email, 8-char password. *Expected Result:* Registration successful, HTTP 201 Created. User logged in.
- **TC02:** *Input:* Invalid email format (`user.com`). *Expected Result:* Frontend form validation catches error, prevents submission.
- **TC03:** *Input:* Password of "123". *Expected Result:* Backend API rejects with HTTP 400 Bad Request, UI alerts "Password too short".

**User Story:** US02 - Subject Management
**Acceptance Criteria 1:** A logged-in user can define a subject with a name and a target study duration.
- **TC04:** *Input:* Subject Name = "Mathematics", Target Hours = 15. *Expected Result:* Subject is saved to DB and appears instantly on the UI without page reload.

---

## 6. Testing and Validation of Features (Manual Test Execution)
| Test Case ID | Test Scenario | Steps Executed | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| **TC01** | Valid Registration | 1. Navigate to `/register`.<br>2. Fill all fields.<br>3. Submit. | User redirected to Dashboard. Token in LocalStorage. | Redirected, token present. | **PASS** |
| **TC02** | Invalid Email Reg | 1. Enter "user.test" in email.<br>2. Click Register. | UI shows "Invalid Email Address". | UI validation error displayed. | **PASS** |
| **TC03** | Short Password | 1. Enter valid email, password "123".<br>2. Click Register. | Alert: "Password must be >= 6 characters". | Backend responded 400, UI showed alert. | **PASS** |
| **TC04** | Create Subject | 1. Login. Go to Subjects.<br>2. Enter details. Save. | API returns 200, row appended in UI table. | Subject saved and displayed correctly. | **PASS** |

---

## 7. Monitoring Task Progress on Agile Board & Task Movement
*(Note to Student: Insert screenshots of your MS Planner / Jira / Trello Agile board here showing tasks configured in columns like "To Do", "In Progress", and "Done" during Sprint 1.)*

**Sprint 1 Summary of Task Movement:**
- [x] **Setup Backend Server & DB Connection** -> Moved to DONE
- [x] **Create User Model & Auth Routes** -> Moved to DONE
- [x] **Create React App & Setup Routing** -> Moved to DONE
- [x] **Implement Login/Register Pages (UI + API linkage)** -> Moved to DONE
- [x] **Subject Model and CRUD API Endpoints** -> Moved to DONE
- [x] **Dashboard Layout skeleton** -> Moved to DONE

---

## 8. Validation Against Acceptance Criteria
All Sprint 1 committed features successfully matched the acceptance criteria. Registration strictly secures weak passwords, and token-based state restricts unauthorized access. Subject management correctly isolates user-specific data from the backend to the frontend.

## 9. Instructor Feedback on Task Movement & Sprint Execution
*(Space allocated for instructor remarks on Agile methodology adherence and pacing.)*
