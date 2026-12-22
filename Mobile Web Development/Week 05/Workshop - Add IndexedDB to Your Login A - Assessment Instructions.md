# Workshop: Add IndexedDB to Your Login App

[Open Assignment on Moodle](https://lms.uca.feuc.ae/mod/assign/view.php?id=1265) · *Updated 12 Nov 2026*

---

## Deadlines
- **Opened:** Thursday, 12 November 2026, 1:00 AM
- **Due:** Saturday, 14 November 2026, 1:00 AM
- **Time remaining:** Assignment is overdue by: 38 days 16 hours

## Instructions

**PRACTICAL WORKSHOP**

Using IndexedDB for Offline Data Storage

**Continue with the Existing Login Application**

HTML  •  JavaScript  •  IndexedDB  •  Existing Node.js / Express / MongoDB application

# Workshop details

**Item**

**Details**

Starting point

Continue with the LoginApp project developed in previous workshops. Do not create a new application.

Duration

Approximately 3 hours

Main task

Add an Offline Personal Notes feature using IndexedDB.

Tools

VS Code, Node.js, existing LoginApp, Chrome or Edge browser and Developer Tools.

Storage

IndexedDB in the browser on the user's device.

# 1. Learning objectives

By the end of this workshop, students should be able to:

·         Explain the difference between MongoDB and IndexedDB.

·         Explain why a mobile-friendly PWA can use IndexedDB for local data storage.

·         Create a database and object store using JavaScript.

·         Add, retrieve, update and delete records in IndexedDB.

·         Connect an IndexedDB helper file to the existing application.

·         Verify that locally stored data remains available after closing and reopening the application.

# 2. Understand where IndexedDB fits in your application

Your existing application already uses a backend and MongoDB to register and manage users. IndexedDB adds a separate storage area inside the browser.

**Technology**

**Where it stores data**

**Use in this application**

MongoDB

On the database server / local MongoDB server

Registered user accounts and server-side records.

IndexedDB

Inside the browser's storage on the user's device

Offline personal notes for this workshop.

localStorage

Inside the browser on the user's device

Small, simple key-value data; not the database used in this workshop.

Important: IndexedDB is not a second MongoDB server. It is a browser database. The installed PWA uses the browser storage associated with its web origin. It does not automatically synchronise data with MongoDB or with another device.

Do not store passwords, password hashes, authentication tokens or other secrets in IndexedDB. Keep the existing login and password-hashing functionality unchanged.

# 3. How the workshop feature will work

After opening the existing LoginApp, students will use a simple notes section. Each note contains an automatically generated ID, a title, some text and a creation date.

**Action**

**What happens**

Add

A new note is saved in the IndexedDB object store.

Read

The application retrieves saved notes and displays them.

Update

The selected note is changed without creating a duplicate.

Delete

The selected note is removed from IndexedDB.

The notes are stored locally in the browser. For this workshop, they are not sent to the Express backend or MongoDB.

# 4. Prepare the existing project

Open the LoginApp project from the previous workshop. Keep your existing server.js and MongoDB code.

LoginApp/

│

├── server.js

└── public/

    ├── index.html

    ├── style.css

    ├── app.js

    └── indexeddb.js

If your project already contains additional files, keep them. Create indexeddb.js inside the public folder.

Make sure your existing application runs before adding IndexedDB. Start the backend using the command you used in Week 4:

node server.js

Open the application through the local server address used in your project (for example, http://localhost:3000). Do not open index.html directly as a file.

# 5. Activity 1 – Create the IndexedDB database

Purpose: Create a browser database named LoginAppDB and an object store named notes.

Open public/indexeddb.js and add the following code:

const DB\_NAME = "LoginAppDB";

const DB\_VERSION = 1;

const STORE\_NAME = "notes";

let db;

export function openDatabase() {

    return new Promise((resolve, reject) => {

        const request = indexedDB.open(DB\_NAME, DB\_VERSION);

        request.onupgradeneeded = function (event) {

            db = event.target.result;

            if (!db.objectStoreNames.contains(STORE\_NAME)) {

                db.createObjectStore(STORE\_NAME, {

                    keyPath: "id",

                    autoIncrement: true

                });

            }

        };

        request.onsuccess = function (event) {

            db = event.target.result;

            resolve(db);

        };

        request.onerror = function () {

            reject(request.error);

        };

    });

}

## Understand the code

**Code**

**Purpose**

indexedDB.open()

Opens the database. If it does not exist, the browser creates it.

DB\_NAME

The name of the browser database.

DB\_VERSION

The database version. Increase it when you need a database structure change.

onupgradeneeded

Runs when the database is first created or its version is upgraded.

createObjectStore()

Creates a collection-like store for records.

keyPath: id

Uses the id property as the primary key.

autoIncrement: true

Automatically generates an ID for each new note.

In IndexedDB, an object store is similar to a collection in MongoDB. It stores JavaScript objects as records.

# 6. Activity 2 – Add a note (CREATE)

Purpose: Save a new note in the notes object store. Add this function below the code in indexeddb.js:

export function addNote(title, content) {

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(STORE\_NAME, "readwrite");

        const store = transaction.objectStore(STORE\_NAME);

        const note = {

            title: title,

            content: content,

            createdAt: new Date().toISOString()

        };

        const request = store.add(note);

        request.onsuccess = function () {

            resolve(request.result);

        };

        request.onerror = function () {

            reject(request.error);

        };

    });

}

Explanation:

**Code**

**Purpose**

db.transaction(..., 'readwrite')

Opens a transaction that allows changes to the data.

objectStore(STORE\_NAME)

Selects the notes store.

store.add(note)

Adds a new note. The ID is generated automatically.

request.result

Returns the generated ID.

A readwrite transaction is needed because this activity changes stored data.

# 7. Activity 3 – Retrieve and display notes (READ)

Purpose: Read all notes saved on this device. Add this function to indexeddb.js:

export function getNotes() {

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(STORE\_NAME, "readonly");

        const store = transaction.objectStore(STORE\_NAME);

        const request = store.getAll();

        request.onsuccess = function () {

            resolve(request.result);

        };

        request.onerror = function () {

            reject(request.error);

        };

    });

}

Explanation:

**Code**

**Purpose**

readonly

Opens a transaction for reading data only.

getAll()

Retrieves all notes from the object store.

request.result

Contains the retrieved note records.

The function returns an array of notes. The next activity will display this array on the webpage.

# 8. Activity 4 – Update a note (UPDATE)

Purpose: Change an existing note. Add this function to indexeddb.js:

export function updateNote(id, title, content) {

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(STORE\_NAME, "readwrite");

        const store = transaction.objectStore(STORE\_NAME);

        const request = store.get(Number(id));

        request.onsuccess = function () {

            const note = request.result;

            if (!note) {

                resolve(false);

                return;

            }

            note.title = title;

            note.content = content;

            const updateRequest = store.put(note);

            updateRequest.onsuccess = function () {

                resolve(true);

            };

            updateRequest.onerror = function () {

                reject(updateRequest.error);

            };

        };

        request.onerror = function () {

            reject(request.error);

        };

    });

}

The function first retrieves the note using its ID. It then changes the title and content and saves the updated record using put().

# 9. Activity 5 – Delete a note (DELETE)

Purpose: Remove one selected note. Add this function to indexeddb.js:

export function deleteNote(id) {

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(STORE\_NAME, "readwrite");

        const store = transaction.objectStore(STORE\_NAME);

        const request = store.delete(Number(id));

        request.onsuccess = function () {

            resolve(true);

        };

        request.onerror = function () {

            reject(request.error);

        };

    });

}

The delete() method removes the record whose key matches the supplied ID.

# 10. Activity 6 – Connect IndexedDB to the webpage

Purpose: Give users a simple interface to add, view, edit and delete notes.

Step 1 – Add the notes section to public/index.html. Place it inside the body of your existing page, below your existing login content. Keep your current login form and its IDs.

<hr>

<h2>My Offline Notes</h2>

<input type="hidden" id="noteId">

<label for="noteTitle">Note title</label>

<input type="text" id="noteTitle" placeholder="Enter note title">

<label for="noteContent">Note</label>

<textarea id="noteContent" placeholder="Write your note"></textarea>

<button id="saveNoteBtn">Save Note</button>

<button id="clearNoteBtn">Clear Form</button>

<h3>Saved Notes</h3>

<div id="notesList"></div>

<script type="module" src="app.js"></script>

Important: If index.html already loads app.js, replace the old script tag with the module script above. Do not load app.js twice. If you use inline onclick attributes elsewhere, those functions may not be available from a module; use the event-listener approach below for these notes controls.

Step 2 – At the top of public/app.js, import the IndexedDB functions:

import {

    openDatabase,

    addNote,

    getNotes,

    updateNote,

    deleteNote

} from "./indexeddb.js";

Step 3 – Add the following code below the import in app.js:

const titleInput = document.getElementById("noteTitle");

const contentInput = document.getElementById("noteContent");

const noteIdInput = document.getElementById("noteId");

const notesList = document.getElementById("notesList");

async function displayNotes() {

    const notes = await getNotes();

    notesList.innerHTML = "";

    notes.forEach(note => {

        const item = document.createElement("div");

        const title = document.createElement("h4");

        title.textContent = note.title;

        const content = document.createElement("p");

        content.textContent = note.content;

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.addEventListener("click", function () {

            noteIdInput.value = note.id;

            titleInput.value = note.title;

            contentInput.value = note.content;

        });

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async function () {

            await deleteNote(note.id);

            await displayNotes();

        });

        item.appendChild(title);

        item.appendChild(content);

        item.appendChild(editButton);

        item.appendChild(deleteButton);

        notesList.appendChild(item);

    });

}

document.getElementById("saveNoteBtn").addEventListener("click", async function () {

    const title = titleInput.value.trim();

    const content = contentInput.value.trim();

    const id = noteIdInput.value;

    if (title === "" || content === "") {

        alert("Please enter a title and a note.");

        return;

    }

    if (id === "") {

        await addNote(title, content);

        alert("Note saved.");

    } else {

        await updateNote(id, title, content);

        alert("Note updated.");

    }

    noteIdInput.value = "";

    titleInput.value = "";

    contentInput.value = "";

    await displayNotes();

});

document.getElementById("clearNoteBtn").addEventListener("click", function () {

    noteIdInput.value = "";

    titleInput.value = "";

    contentInput.value = "";

});

// Open the database before loading the notes.

async function startNotesApp() {

    try {

        await openDatabase();

        await displayNotes();

    } catch (error) {

        console.error("IndexedDB error:", error);

        alert("Could not open the local notes database.");

    }

}

startNotesApp();

If your existing app.js already contains login and registration code, keep that code. Add the import at the top and add the notes code without deleting your existing functions. Check that the notes element IDs are unique and that the notes section exists on the page.

# 11. Test the application

Run the application through your existing local server. Open the browser Developer Tools (F12) and use the Application or Storage section to inspect IndexedDB.

**Test**

**Action**

**Expected result**

1\. Create

Enter a title and note, then select Save Note.

A new note appears under Saved Notes.

2\. Read

Refresh the webpage.

The saved note appears again.

3\. Update

Select Edit, change the title or text, then select Save Note.

The existing note changes; a duplicate is not created.

4\. Delete

Select Delete for a note.

That note disappears from the list.

5\. Persistence

Add a note, close the tab, reopen the same application address.

The note remains available in the same browser profile.

To inspect the database in Chrome or Edge:

1.     Open Developer Tools by pressing F12.

2.     Select the Application tab (Chrome) or Storage tab (depending on browser).

3.     Expand IndexedDB.

4.     Select LoginAppDB, then notes.

5.     Inspect the stored records and their fields.

The exact browser menu labels may differ slightly. Make sure you reopen the application using the same origin (same protocol, host and port) and browser profile.

# 12. Troubleshooting

**Problem**

**What to check**

IndexedDB is not created.

Open the page through localhost, check the browser console and confirm openDatabase() runs.

The notes section is blank.

Check that the HTML IDs match the IDs used in app.js.

Import error.

Confirm indexeddb.js is in the public folder and the script tag uses type='module'.

Notes do not appear after saving.

Check the console for errors and confirm displayNotes() runs after the save.

Notes are missing in another browser or device.

This is expected: IndexedDB is local to the browser origin and profile; it does not automatically sync.

Old data structure does not match a changed store.

Use a planned database version upgrade. Do not casually delete the database because that removes local records.

Security and data note: This classroom notes feature is a demonstration of local browser storage, not a secure private vault. Do not enter sensitive personal information. In a real multi-user application, local records must be associated with the signed-in user and protected against access from other users of the same device.

# 13. Independent student challenge

Extend your existing LoginApp without creating a new project.

·         Add a category field to each note (for example: Study, Personal or Work).

·         Display the category with each note.

·         Add a search box to find notes by title.

·         Show a message when there are no saved notes.

·         Add a confirmation message before deleting a note.

Optional extension: Hide the notes section until the user has logged in. Remember that this is only a user-interface restriction; it is not a replacement for proper authentication and authorisation.

# 14. Submission requirements

·         Updated LoginApp project containing indexeddb.js and the integrated app.js / index.html.

·         Screenshot showing at least two notes saved on the webpage.

·         Screenshot of the IndexedDB database and notes object store in Developer Tools.

·         Evidence that an update and delete operation work.

·         A short explanation (3–5 sentences) of the difference between IndexedDB and MongoDB.

# 15. Check your understanding

**Question**

**Expected answer**

1\. Where is IndexedDB stored?

In the browser's local storage area on the user's device.

2\. Does IndexedDB connect directly to MongoDB?

No. It is a separate browser-side database.

3\. Which method adds a new record?

add().

4\. Which method retrieves all records?

getAll().

5\. Which method can save changes to an existing record?

put().

6\. Which method removes a record?

delete().

7\. Will IndexedDB automatically synchronise notes to another device?

No. Synchronisation requires additional application logic and a backend.

8\. Should passwords be stored in IndexedDB?

No. Passwords and authentication secrets must not be stored there.

# Final outcome

By the end of Week 5, you should have extended your existing LoginApp with a working Offline Personal Notes feature. The application will use MongoDB for server-side user records and IndexedDB for local notes stored in the browser. The same browser storage can be used when the PWA is installed on a mobile device, provided it is opened under the same application origin.

# Important note for the next workshop

This week focuses on saving and retrieving data locally with IndexedDB. Data synchronisation between IndexedDB and MongoDB when the internet connection returns is a separate topic and should be covered in a later workshop.

- ![4a512145-6f0b-4286-8b15-27fd9dad097b.png](https://lms.uca.feuc.ae/theme/image.php/boost/core/1788794393/f/image "4a512145-6f0b-4286-8b15-27fd9dad097b.png") [4a512145-6f0b-4286-8b15-27fd9dad097b.png](https://lms.uca.feuc.ae/pluginfile.php/3236/mod_assign/introattachment/0/4a512145-6f0b-4286-8b15-27fd9dad097b.png?forcedownload=1)

    12 November 2026, 4:15 AM
