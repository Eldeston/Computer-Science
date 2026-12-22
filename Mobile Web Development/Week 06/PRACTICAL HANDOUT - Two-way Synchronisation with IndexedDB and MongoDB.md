# PRACTICAL HANDOUT: Two-way Synchronisation with IndexedDB and MongoDB

[Open Page on Moodle](https://lms.uca.feuc.ae/mod/page/view.php?id=1390) · *Updated 17 Nov 2026*

---

**PRACTICAL HANDOUT**

Student Task Planner PWA

Two-way Synchronisation with IndexedDB and MongoDB

Course: Mobile Application Development

Technologies: HTML, JavaScript, Node.js, Express, MongoDB and IndexedDB

*A step-by-step [practical guide](https://lms.uca.feuc.ae/mod/page/view.php?id=1804 "Practical Guide") to storing tasks locally, uploading them to MongoDB, downloading existing server tasks, and displaying them in a Progressive Web App.*

# 1. Learning outcomes

By completing this practical, students should be able to:

·         Create and store tasks in IndexedDB.

·         Connect a Node.js application to MongoDB.

·         Retrieve tasks from MongoDB using a GET request.

·         Send locally stored tasks to MongoDB using a POST request.

·         Download existing MongoDB tasks into IndexedDB.

·         Display tasks from the local database in the PWA.

·         Explain how data is synchronised between a browser and a server.

# 2. Understand the application

IndexedDB stores data inside the user's browser and supports local use when the internet is unavailable.

MongoDB stores data on the server and provides central storage that can be accessed by different devices.

Direction 1 — Browser to server: IndexedDB → [Fetch API](https://lms.uca.feuc.ae/mod/url/view.php?id=1379 "Fetch API") → Express → MongoDB

Direction 2 — Server to browser: MongoDB → Express → [Fetch API](https://lms.uca.feuc.ae/mod/url/view.php?id=1379 "Fetch API") → IndexedDB

The PWA displays tasks stored locally in IndexedDB.

# 3. Project folder structure

StudentPlanner/

|

|-- public/

|   |-- index.html

|   |-- app.js

|   |-- indexeddb-demo.js

|   |-- sw.js

|   |-- register-sw.js

|

|-- server.js

|-- package.json

# 4. Install the required packages

Open a terminal in the project folder and initialise the Node.js project:

npm init -y

Install Express and MongoDB:

npm install express mongodb

Express creates the web server and API routes. The MongoDB package connects Node.js to MongoDB. Make sure your local MongoDB server is running at:

mongodb://127.0.0.1:27017

# 5. Create the MongoDB database

1.     Open MongoDB Compass and connect to your local MongoDB server.

2.     Create a database named StudentPlanner.

3.     Create a collection named Tasks.

Example documents in the Tasks collection:

{

    "title": "Complete Week 2 workshop",

    "completed": false

}

{

    "title": "Read chapter 2",

    "completed": true

}

MongoDB automatically creates an \_id field for each document.

# 6. Create the HTML page

Create public/index.html:

<!DOCTYPE html>

<html>

<head>

    <title>Student Task Planner</title>

</head>

<body>

    <h1>Student Task Planner</h1>

    <form id="taskForm">

        <input type="text" id="taskInput"

               placeholder="Enter a task">

        <button type="submit">Add Task</button>

    </form>

    <button type="button" id="syncButton">

        Sync with MongoDB

    </button>

    <p id="syncStatus"></p>

    <h2>My Tasks</h2>

    <ul id="taskList"></ul>

    <script type="module" src="app.js"></script>

    <script src="register-sw.js"></script>

</body>

</html>

The page contains an input field, an Add Task button, a synchronisation button, a status message, and a task list.

# 7. Create the IndexedDB database

Create public/indexeddb-demo.js. This file manages the browser's local database.

## Step 1: Open or create the database

let db;

function openDatabase() {

    return new Promise((resolve, reject) => {

        const request = indexedDB.open(

            "StudentPlannerDB", 1

        );

        request.onupgradeneeded = function(event) {

            db = event.target.result;

            db.createObjectStore("tasks", {

                keyPath: "id",

                autoIncrement: true

            });

        };

        request.onsuccess = function(event) {

            db = event.target.result;

            console.log("Database opened");

            resolve(db);

        };

        request.onerror = function(event) {

            reject(event.target.error);

        };

    });

}

The database is named StudentPlannerDB. The object store is named tasks. The id field is generated automatically.

## Step 2: Add a task

function addTask(task) {

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(

            \["tasks"\], "readwrite"

        );

        const store = transaction.objectStore("tasks");

        const request = store.add({

            ...task,

            synced: task.synced === true

        });

        request.onsuccess = function() {

            resolve(request.result);

        };

        request.onerror = function() {

            reject(request.error);

        };

    });

}

The synced property records whether a task has been synchronised: false means it needs uploading; true means it has been synchronised.

## Step 3: Retrieve all tasks

function getAllTasks() {

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(

            \["tasks"\], "readonly"

        );

        const store = transaction.objectStore("tasks");

        const request = store.getAll();

        request.onsuccess = function() {

            resolve(request.result);

        };

        request.onerror = function() {

            reject(request.error);

        };

    });

}

## Step 4: Update a task

function updateTask(task) {

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(

            \["tasks"\], "readwrite"

        );

        const store = transaction.objectStore("tasks");

        const request = store.put(task);

        request.onsuccess = function() {

            resolve();

        };

        request.onerror = function() {

            reject(request.error);

        };

    });

}

## Step 5: Delete a task

function deleteTask(id) {

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(

            \["tasks"\], "readwrite"

        );

        const store = transaction.objectStore("tasks");

        const request = store.delete(id);

        request.onsuccess = function() {

            resolve();

        };

        request.onerror = function() {

            reject(request.error);

        };

    });

}

## Step 6: Get tasks waiting for synchronisation

async function getPendingTasks() {

    const tasks = await getAllTasks();

    return tasks.filter(task => task.synced !== true);

}

## Step 7: Mark a task as synchronised

async function markTaskSynced(id, mongoId) {

    const tasks = await getAllTasks();

    const task = tasks.find(item => item.id === id);

    if (task) {

        task.synced = true;

        task.mongoId = mongoId;

        await updateTask(task);

    }

}

## Step 8: Export the functions

export {

    openDatabase,

    addTask,

    getAllTasks,

    updateTask,

    deleteTask,

    getPendingTasks,

    markTaskSynced

};

# 8. Create the Node.js server

Create server.js in the main StudentPlanner folder.

## Step 1: Import packages and configure Express

const express = require("express");

const { MongoClient } = require("mongodb");

const app = express();

const PORT = 3000;

const client = new MongoClient(

    "mongodb://127.0.0.1:27017"

);

app.use(express.json());

app.use(express.static("public"));

## Step 2: Connect to MongoDB

async function startServer() {

    await client.connect();

    console.log("Connected to MongoDB");

    const db = client.db("StudentPlanner");

    const tasks = db.collection("Tasks");

The application connects to the StudentPlanner database and accesses its Tasks collection.

## Step 3: Retrieve tasks from MongoDB

// GET: Retrieve all tasks

app.get("/api/tasks", async (req, res) => {

    try {

        const allTasks = await tasks.find({}).toArray();

        res.json(allTasks);

    } catch (error) {

        console.error(error);

        res.status(500).json({

            message: "Unable to retrieve tasks"

        });

    }

});

GET retrieves data. find({}) selects all documents, toArray() converts the results into an array, and res.json() sends the array to the browser.

## Step 4: Add a new task to MongoDB

// POST: Add a new task

app.post("/api/tasks", async (req, res) => {

    try {

        const title = req.body.title;

        if (!title || !title.trim()) {

            return res.status(400).json({

                message: "Please enter a task title"

            });

        }

        const newTask = {

            title: title.trim(),

            completed: false

        };

        const result = await tasks.insertOne(newTask);

        res.status(201).json({

            \_id: result.insertedId,

            ...newTask

        });

    } catch (error) {

        console.error(error);

        res.status(500).json({

            message: "Unable to add task"

        });

    }

});

## Step 5: Synchronise offline tasks with MongoDB

// POST: Synchronise IndexedDB tasks with MongoDB

app.post("/api/sync-tasks", async (req, res) => {

    try {

        const offlineTasks = req.body;

        if (!Array.isArray(offlineTasks)) {

            return res.status(400).json({

                message: "Tasks must be sent as an array"

            });

        }

        const savedTasks = \[\];

        for (const task of offlineTasks) {

            if (

                typeof task.title !== "string" ||

                !task.title.trim() ||

                task.id === undefined ||

                task.id === null

            ) {

                continue;

            }

            const localId = String(task.id);

            await tasks.updateOne(

                { localId: localId },

                {

                    $set: {

                        title: task.title.trim(),

                        completed: Boolean(task.completed)

                    },

                    $setOnInsert: {

                        localId: localId

                    }

                },

                { upsert: true }

            );

            const savedTask = await tasks.findOne({

                localId: localId

            });

            savedTasks.push({

                localId: localId,

                mongoId: savedTask.\_id.toString()

            });

        }

        res.json({

            message: "Synchronisation successful",

            savedTasks: savedTasks

        });

    } catch (error) {

        console.error("Sync error:", error);

        res.status(500).json({

            message: "Synchronisation failed"

        });

    }

});

The server checks the request, uses the IndexedDB id as localId, and uses upsert so that a matching task is updated rather than inserted again. The response includes the MongoDB ID for each processed task.

## Step 6: Start the server

app.listen(PORT, () => {

    console.log(

        \`Server running at http://localhost:${PORT}\`

    );

});

}

startServer().catch(error => {

    console.error("Server startup failed:", error);

});

Keep all API routes inside startServer(), after the MongoDB connection and collection declarations, and before app.listen().

# 9. Connect the frontend to IndexedDB and MongoDB

Create or update public/app.js.

## Step 1: Import IndexedDB functions

import {

    openDatabase,

    addTask,

    getAllTasks,

    updateTask,

    deleteTask,

    getPendingTasks,

    markTaskSynced

} from "./indexeddb-demo.js";

## Step 2: Connect the HTML elements

const taskList = document.getElementById("taskList");

const taskForm = document.getElementById("taskForm");

const taskInput = document.getElementById("taskInput");

const syncButton = document.getElementById("syncButton");

const syncStatus = document.getElementById("syncStatus");

## Step 3: Display tasks from IndexedDB

async function displayTasks() {

    const tasks = await getAllTasks();

    taskList.innerHTML = "";

    tasks.forEach(function(task) {

        const li = document.createElement("li");

        li.textContent = task.title;

        if (task.completed) {

            li.textContent += " (Completed)";

        }

        const updateButton = document.createElement("button");

        updateButton.textContent = task.completed

            ? "Mark Incomplete"

            : "Mark Complete";

        updateButton.addEventListener("click", async function() {

            task.completed = !task.completed;

            task.synced = false;

            await updateTask(task);

            await displayTasks();

        });

        li.appendChild(updateButton);

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async function() {

            if (!confirm("Are you sure you want to delete this task?")) {

                return;

            }

            await deleteTask(task.id);

            await displayTasks();

        });

        li.appendChild(deleteButton);

        taskList.appendChild(li);

    });

}

This function reads tasks from IndexedDB and creates a list item for each task. The buttons allow the user to update or delete local tasks.

## Step 4: Add tasks to IndexedDB

taskForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const title = taskInput.value.trim();

    if (title === "") {

        alert("Please enter a task");

        return;

    }

    try {

        await addTask({

            title: title,

            completed: false

        });

        taskInput.value = "";

        await displayTasks();

    } catch (error) {

        console.error(error);

        alert("Could not add task.");

    }

});

## Step 5: Upload tasks to MongoDB

syncButton.addEventListener("click", async function() {

    try {

        const pendingTasks = await getPendingTasks();

        if (pendingTasks.length === 0) {

            syncStatus.textContent =

                "All tasks are already synchronised.";

            return;

        }

        syncStatus.textContent = "Synchronising...";

        const response = await fetch("/api/sync-tasks", {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify(pendingTasks)

        });

        const result = await response.json();

        if (!response.ok) {

            throw new Error(

                result.message || "Synchronisation failed"

            );

        }

        // Mark only tasks confirmed by the server

        for (const savedTask of result.savedTasks) {

            const localTask = pendingTasks.find(

                task => String(task.id) === savedTask.localId

            );

            if (localTask) {

                await markTaskSynced(

                    localTask.id,

                    savedTask.mongoId

                );

            }

        }

        syncStatus.textContent =

            result.savedTasks.length +

            " task(s) synchronised successfully!";

        await displayTasks();

    } catch (error) {

        console.error(error);

        syncStatus.textContent = error.message;

    }

});

## Step 6: Download existing tasks from MongoDB

async function loadTasksFromMongoDB() {

    try {

        const response = await fetch("/api/tasks");

        if (!response.ok) {

            throw new Error("Could not retrieve MongoDB tasks");

        }

        const mongoTasks = await response.json();

        const localTasks = await getAllTasks();

        for (const mongoTask of mongoTasks) {

            // Check whether the task already exists locally

            const alreadyExists = localTasks.some(task => {

                return task.mongoId === mongoTask.\_id ||

                    (

                        mongoTask.localId &&

                        String(task.id) === mongoTask.localId

                    );

            });

            if (!alreadyExists) {

                await addTask({

                    title: mongoTask.title,

                    completed: mongoTask.completed,

                    mongoId: mongoTask.\_id,

                    synced: true

                });

            }

        }

        console.log("MongoDB tasks loaded into IndexedDB");

    } catch (error) {

        console.error("MongoDB download error:", error);

    }

}

This function requests tasks from MongoDB, checks whether each task is already stored locally, and adds missing tasks to IndexedDB. For this simple exercise, each MongoDB task should have a unique ID and be downloaded once.

## Step 7: Start the application

async function startApp() {

    try {

        await openDatabase();

        // Download existing MongoDB tasks

        await loadTasksFromMongoDB();

        // Display tasks from IndexedDB

        await displayTasks();

    } catch (error) {

        console.error(error);

        alert("Unable to start the application.");

    }

}

startApp();

When the application starts, it downloads existing MongoDB tasks into IndexedDB and then displays the local task list.

# 10. Run and test the application

## Step 1: Start MongoDB

Make sure your local MongoDB server is running.

## Step 2: Start the Node.js server

Open a terminal in the project folder and run:

node server.js

Expected terminal output:

Connected to MongoDB

Server running at http://localhost:3000

## Step 3: Open the application

http://localhost:3000

Do not open index.html directly from the file system or use a different server port.

## Step 4: Test downloading existing tasks

·         Add sample documents directly to the MongoDB Tasks collection using MongoDB Compass.

·         Open the PWA.

·         Check whether the existing MongoDB tasks appear.

·         Refresh the page and check that the same tasks are not added repeatedly.

## Step 5: Test uploading new tasks

·         Add a new task through the PWA.

·         Open the browser's IndexedDB storage and find StudentPlannerDB.

·         Open the tasks object store and check that the new task has synced: false.

·         Click Sync with MongoDB.

·         Refresh the Tasks collection in MongoDB Compass and check that the task was inserted.

·         Return to IndexedDB and check that the task has synced: true.

## Step 6: Test updating a task

Mark a task as complete, click Sync with MongoDB, and check whether its completion status is updated in MongoDB.

# 11. Important API routes

**HTTP method**

**API endpoint**

**Purpose**

GET

/api/tasks

Retrieve all tasks

POST

/api/tasks

Add a new task

POST

/api/sync-tasks

Synchronise local tasks

Remember: GET retrieves data, POST sends data to the server, PUT updates existing data, and DELETE removes data.

# 12. Troubleshooting

**Problem**

**Possible reason**

**What to check**

Cannot connect to MongoDB

MongoDB is not running

Start MongoDB

Cannot GET /api/tasks

GET route is missing

Check server.js

Cannot POST /api/sync-tasks

POST route is missing or inactive

Check route position and restart server

HTTP 500

Server-side error

Check terminal output

Tasks do not appear

Data has not been downloaded

Check loadTasksFromMongoDB()

Duplicate tasks

Duplicate checking is incorrect

Check mongoId and localId

IndexedDB is empty

Database has not opened or tasks have not been added

Check browser Console

# 13. Practical activities

**Activity 1: Add and store tasks —** Add three tasks through the PWA. Check whether they appear in IndexedDB.

**Activity 2: Upload tasks —** Click Sync with MongoDB. Check whether the three tasks appear in MongoDB Compass.

**Activity 3: Download existing tasks —** Add two different tasks directly through MongoDB Compass. Refresh the PWA and check whether they appear.

**Activity 4: Avoid duplicates —** Refresh the PWA several times. Check whether the same tasks are added repeatedly.

**Activity 5: Update task status —** Mark a task as completed. Synchronise it and check the result in MongoDB.

# 14. Review questions

4.     What is the difference between IndexedDB and MongoDB?

5.     Why does a PWA use IndexedDB?

6.     What is the purpose of the synced property?

7.     What does fetch() do?

8.     What is the difference between GET and POST?

9.     Why do we use JSON.stringify() when sending tasks?

10.  What is the purpose of response.json()?

11.  What does upsert: true mean in MongoDB?

12.  Why do we check whether a task already exists before downloading it?

13.  How does two-way synchronisation help an offline-capable application?

# 15. Expected outcome

At the end of this practical, the Student Task Planner should be able to:

·         Store new tasks locally in IndexedDB.

·         Retrieve existing tasks from MongoDB.

·         Upload unsynchronised local tasks to MongoDB.

·         Download missing MongoDB tasks into IndexedDB.

·         Display tasks in the PWA.

·         Avoid repeated uploads and downloads of the same task.

**Remember:** IndexedDB provides local browser storage, while MongoDB provides central server-side storage. Synchronisation connects the two databases so that the application can work with data stored in both places.

**Further development:** This practical demonstrates basic two-way synchronisation. A production application also needs to handle offline deletions, conflicting changes from different devices, authentication, and reliable retry mechanisms.

Last modified: Tuesday, 17 November 2026, 5:03 AM
