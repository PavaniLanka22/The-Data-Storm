**The Data Storm API: Project Documentation**
The Data Storm API is a RESTful backend built with Node.js, Express, and MongoDB Atlas. It transitions from volatile in-memory arrays to cloud-hosted document storage using Mongoose for schema validation, relational referencing, and data aggregation.

**Key Engineering Features**
* Persistent Cloud Storage: Migrated from volatile variables to a secure MongoDB Atlas cluster.
* Relational Data Modeling: Connects posts to user profiles using Mongoose Object IDs (ref).
* Dynamic Payload Hydration: Utilizes .populate() to dynamically inject author details into post responses.
* Advanced Query Chaining: Employs sorting and pipeline limits to fetch the top 3 newest entries.
* Dashboard Filtering Optimization: Limits analytical data payloads to exactly 3 documents to maximize backend efficiency.

**Tech Stack**
* Runtime & Framework: Node.js, Express.js
* Database & ODM: MongoDB Atlas, Mongoose
* Utilities: CORS, Dotenv

**API Endpoints Reference**
**User Management:**
* POST /users : Registers a user. Requires name and email.
* GET /users : Fetches all registered users.

**Post Management:**
* POST /posts : Creates a post. Requires title, content, and authorId.
* GET /posts : Retrieves all posts, populated with author details.
* GET /posts/:id : Fetches a single post by ID with author details.
* PUT /posts/:id : Updates a post by ID and validates inputs.
* DELETE /posts/:id : Deletes a specific post by ID.

**Analytics & Core Requirements:**
* GET /posts/recent/top3 : Returns exactly the 3 newest posts, sorted by newest creation date.

**Local Installation**
1. Clone and Install: Clone the repository and run "npm install".
2. Environment Setup: Create a .env file in the root directory with:
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
3. Run: Launch the application using "npm start" or "npm run dev".

**Postman Testing Workflow**
To validate the relational schema properly, test the routes in this sequence:

1. Create a User: Send a POST request to /users.
2. Copy the ID: Copy the unique _id string from the response.
3. Create a Post: Send a POST request to /posts, using the copied ID for the authorId field.
4. Verify Hydration & Limit: Send a GET request to /posts/recent/top3 to confirm the response successfully populates author details and truncates the data payload to only the top 3 items.
