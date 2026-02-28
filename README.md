# ⚡ CipherSQLStudio

A browser-based SQL learning platform where students practice SQL queries against pre-configured assignments with real-time execution and AI-powered hints.

---

## 📁 Project Structure

```
ciphersqlstudio/
├── backend/
│   ├── models/
│   │   ├── Assignment.js        # MongoDB schema for assignments
│   │   └── UserProgress.js      # MongoDB schema for user progress
│   ├── routes/
│   │   ├── assignments.js       # GET/POST /api/assignments
│   │   ├── execute.js           # POST /api/execute (run SQL)
│   │   ├── hint.js              # POST /api/hint (AI hints)
│   │   └── progress.js          # GET /api/progress
│   ├── services/
│   │   ├── postgresService.js   # Sandbox setup + query execution
│   │   └── llmService.js        # OpenAI / Gemini hint generation
│   ├── server.js                # Express app entry point
│   ├── seed.js                  # Seed MongoDB with sample assignments
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Header.jsx
    │   │   ├── AssignmentCard.jsx
    │   │   ├── SQLEditor.jsx        # Monaco Editor wrapper
    │   │   ├── SampleDataViewer.jsx
    │   │   ├── ResultsPanel.jsx
    │   │   └── HintPanel.jsx
    │   ├── pages/
    │   │   ├── AssignmentsPage.jsx  # Assignment listing
    │   │   └── WorkspacePage.jsx    # Assignment attempt
    │   ├── services/
    │   │   ├── api.js               # Axios API calls
    │   │   └── session.js           # Session ID management
    │   ├── styles/
    │   │   └── main.css             # All vanilla CSS (BEM, mobile-first)
    │   ├── App.jsx
    │   └── index.js
    ├── package.json
    └── .env.example
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ running locally or remote
- MongoDB Atlas account (or local MongoDB)
- OpenAI API key OR Gemini API key

---

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Fill in your .env values (see Environment Variables below)
```

Create the PostgreSQL sandbox database:
```sql
-- In psql:
CREATE DATABASE ciphersqlstudio_sandbox;
```

Seed sample assignments into MongoDB:
```bash
node seed.js
```

Start the server:
```bash
npm run dev     # development (nodemon)
npm start       # production
```

Server runs on `http://localhost:5000`

---

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
# Set REACT_APP_API_URL=http://localhost:5000/api
npm start
```

App runs on `http://localhost:3000`

---


---

## 🔄 Data Flow Diagram

```
USER CLICKS "RUN QUERY"
        │
        ▼
[React Frontend]
SQLEditor captures SQL text
onClick → handleExecute()
        │
        ▼ HTTP POST /api/execute
        │ { assignmentId, sql, sessionId }
        │
        ▼
[Express Backend - execute.js]
1. Validate request body
2. Fetch assignment from MongoDB
        │
        ▼ MongoDB query
[MongoDB Atlas]
Returns assignment (sampleTables, etc.)
        │
        ▼
[postgresService.js]
3. Check workspace cache (Map<assignmentId, schema>)
   - If MISS: setupWorkspace()
     → CREATE SCHEMA workspace_asgn_<id>
     → CREATE TABLE + INSERT rows from sampleTables
   - If HIT: use cached schema name
4. validateQuery(sql)
   - Reject non-SELECT statements
   - Block dangerous patterns
5. SET search_path TO workspace_<id>
6. SET statement_timeout = 5000ms
7. Execute user SQL via pg pool
        │
        ▼
[PostgreSQL Sandbox]
Executes query in isolated schema
Returns { rows, fields, rowCount }
        │
        ▼
[Express Backend]
8. (optional) UserProgress.findOneAndUpdate()
   → Save attempt to MongoDB
9. Respond with { success, data: { rows, fields, rowCount } }
        │
        ▼ HTTP 200 JSON
[React Frontend]
ResultsPanel receives data
State update: setQueryResult(result)
        │
        ▼
[UI] Results table renders ✅


USER CLICKS "GET HINT"
        │
        ▼
[React Frontend - HintPanel]
onClick → POST /api/hint
{ assignmentId, userQuery, errorMessage }
        │
        ▼ Rate limited: 5 req/min
[Express Backend - hint.js]
1. Fetch assignment from MongoDB
2. Build prompt with:
   - Assignment question
   - Table schemas
   - User's current SQL
   - Any error message
3. Call LLM API (OpenAI or Gemini)
   System prompt: "Give hints only, NEVER the full solution"
        │
        ▼
[OpenAI / Gemini API]
Returns 2-4 sentence hint
        │
        ▼
[React Frontend]
hint state updated → HintPanel renders hint box
```

---

## UI OVERVIEW : 
<img width="1918" height="940" alt="Screenshot 2026-02-28 225038" src="https://github.com/user-attachments/assets/e91a3d5e-a958-4b25-9937-002d3b423848" />


---

## DEMO VIDEO :


https://github.com/user-attachments/assets/2cece8a5-d662-4fa4-9015-2ce72f3ed507


---


## 📦 Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React 18 | Component model, state management |
| Code Editor | Monaco Editor | VS Code-quality SQL editing |
| Styling | Vanilla CSS (BEM) | Assignment requirement, full control |
| Backend | Express.js | Minimal, fast, Node.js standard |
| Sandbox DB | PostgreSQL + Schemas | True SQL isolation per assignment |
| Persistence | MongoDB Atlas | Flexible schema for assignments |
| LLM | OpenAI GPT-4o-mini / Gemini Flash | Cost-effective hint generation |
| HTTP Client | Axios | Interceptors, timeout, clean API |

---

## 🌱 Seeded Assignments

| # | Title | Difficulty | Concept |
|---|---|---|---|
| 1 | Find All Employees | Easy | SELECT * |
| 2 | Count Engineers | Easy | WHERE + COUNT |
| 3 | Top Earners by Department | Medium | GROUP BY + MAX |
| 4 | Orders with Customer Names | Medium | JOIN |
| 5 | Students Above Average Score | Hard | Subquery + AVG |

---

## 🔮 Optional Extensions

- **Auth**: Add JWT login/signup, tie progress to userId
- **Query History**: Show past attempts per assignment
- **Expected Output Comparison**: Auto-check if result matches expectedOutput
- **Admin Panel**: UI for inserting new assignments without seed script
- **Collaborative**: Share workspace sessions

---

## 📝 Adding New Assignments

Use the seed script or POST directly:

```bash
curl -X POST http://localhost:5000/api/assignments \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Find Top 3 Products",
    "difficulty": "Medium",
    "description": "Use LIMIT to get top products by price.",
    "question": "Write a query to get the top 3 most expensive products.",
    "sampleTables": [{
      "tableName": "products",
      "columns": [
        {"columnName": "id", "dataType": "INTEGER"},
        {"columnName": "name", "dataType": "TEXT"},
        {"columnName": "price", "dataType": "REAL"}
      ],
      "rows": [
        {"id": 1, "name": "Widget A", "price": 29.99},
        {"id": 2, "name": "Widget B", "price": 99.99},
        {"id": 3, "name": "Widget C", "price": 49.99},
        {"id": 4, "name": "Widget D", "price": 149.99}
      ]
    }],
    "expectedOutput": {"type": "table", "value": [...]}
  }'
```

---

##  @Mysteriork --- RACHIT KUMAR

### License

This project is open-source and available under the MIT License.
