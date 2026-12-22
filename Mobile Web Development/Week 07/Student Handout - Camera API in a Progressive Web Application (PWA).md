# Student Handout: Camera API in a Progressive Web Application (PWA)

[Open Page on Moodle](https://lms.uca.feuc.ae/mod/page/view.php?id=1593) · *Updated 25 Nov 2026*

---

**Module:** Mobile Application Development  
**Topic:** Accessing the Device Camera using getUserMedia()  
**Practical Project:** Student Profile Manager

## 1. Learning Objectives

After completing this practical, you should be able to:

- Understand the Camera API.

- Access a device camera using `getUserMedia()`.

- Request camera permission.

- Display a live camera stream.

- Capture a still photograph using Canvas.

- Display the photograph on a webpage.

- Save the photograph in IndexedDB.

- Send the photograph to a server using [Fetch API](https://lms.uca.feuc.ae/mod/url/view.php?id=1379 "Fetch API").

- Store the photograph in MongoDB.

## 2. What is the Camera API?

The Camera API allows a web application to access the camera of a device.

For example, we can use it to:

- Capture a student profile photograph.

- Scan documents.

- Take photographs inside a web application.

- Capture images for an [attendance](https://lms.uca.feuc.ae/mod/attendance/view.php?id=648 "Attendance") system.

In JavaScript, we use the `getUserMedia()` method to request access to the camera.

## 3. Understanding getUserMedia()

The basic syntax is:

```
navigator.mediaDevices.getUserMedia({
    video: true
});
```

Component

Description

`navigator`

Browser-provided object

`mediaDevices`

Provides access to media devices

`getUserMedia()`

Method used to request camera or microphone access

`video: true`

Requests access to the camera

**Important:** The browser asks the user for permission before accessing the camera.

### Requesting camera permission

```
const stream =
    await navigator.mediaDevices.getUserMedia({
        video: true
    });
```

The method returns a Promise.

- If permission is granted, it provides a MediaStream.

- If permission is denied, an error is returned.

## 4. What is a MediaStream?

A MediaStream represents a stream of media data from a device.

It can contain:

- Video from a camera.

- Audio from a microphone.

In our project, we use the video stream to display the live camera.

## 5. Project Folder Structure

Create the following project in Visual Studio Code:

```
StudentProfileManager/
│
├── public/
│   ├── index.html
│   ├── app.js
│   ├── indexeddb-demo.js
│   ├── style.css
│   └── manifest.json
│
└── server.js
```

## 6. Step 1: Create the HTML Interface

**File:** `**public/index.html**`

Add the following code inside the body:

```
<h1>Student Profile Manager</h1>

<h2>Student Profile</h2>

<img id="profilePreview"
     class="profile-photo"
     alt="Student Profile">

<h2>Camera Preview</h2>

<video id="camera"
       autoplay
       playsinline></video>

<br>

<button id="startCamera">Start Camera</button>

<button id="takePhoto">Take Photo</button>

<button id="stopCamera">Stop Camera</button>

<button id="syncPhoto">Synchronise Photo</button>

<p id="photoStatus"></p>

<script type="module" src="app.js"></script>
```

**What do these elements do?**

- `<video>` displays the live camera stream.

- `<img>` displays the captured photograph.

- Start Camera requests camera access.

- Take Photo captures a still image.

- Stop Camera stops the camera.

- Synchronise Photo sends the saved photograph to the server.

## 7. Step 2: Style the Interface

**File:** `**public/style.css**`

```
body {
    font-family: Arial, sans-serif;
    padding: 20px;
}

video {
    width: 300px;
    max-width: 100%;
    border: 2px solid black;
}

.profile-photo {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid blue;
}
```

**Remember:**

`border-radius: 50%` makes the profile image circular.

`object-fit: cover` ensures the photograph fills the circular area without stretching.

## 8. Step 3: Connect HTML Elements to JavaScript

**File:** `**public/app.js**`

At the top of the file, add:

```
const camera =
    document.getElementById("camera");

const startCamera =
    document.getElementById("startCamera");

const stopCamera =
    document.getElementById("stopCamera");

const takePhoto =
    document.getElementById("takePhoto");

const profilePreview =
    document.getElementById("profilePreview");

const photoStatus =
    document.getElementById("photoStatus");

let cameraStream = null;

let capturedPhoto = null;
```

These variables allow JavaScript to access and control the HTML elements.

## 9. Step 4: Start the Camera

**File:** `**public/app.js**`

Add:

```
startCamera.addEventListener("click",
    async function () {

        try {

            cameraStream =
                await navigator.mediaDevices.getUserMedia({
                    video: true
                });

            camera.srcObject = cameraStream;

            photoStatus.textContent =
                "Camera started successfully.";

        } catch (error) {

            console.error(error);

            photoStatus.textContent =
                "Unable to access camera.";

        }
    }
);
```

**How does it work?**

1.  The user clicks Start Camera.

2.  The browser requests permission.

3.  The user allows camera access.

4.  The browser provides a MediaStream.

5.  `srcObject` displays the stream in the video element.

## 10. Step 5: Capture a Still Photograph

We use the Canvas API to capture one frame from the live video.

**File:** `**public/app.js**`

Add:

```
takePhoto.addEventListener("click",
    async function () {

        if (!cameraStream || camera.videoWidth === 0) {
            photoStatus.textContent =
                "Start the camera first.";
            return;
        }

        const canvas =
            document.createElement("canvas");

        const context =
            canvas.getContext("2d");

        canvas.width = camera.videoWidth;

        canvas.height = camera.videoHeight;

        context.drawImage(
            camera,
            0,
            0,
            canvas.width,
            canvas.height
        );

        capturedPhoto =
            canvas.toDataURL("image/jpeg", 0.7);

        profilePreview.src = capturedPhoto;

        photoStatus.textContent =
            "Photo captured successfully.";
    }
);
```

### Understanding the important Canvas methods

Method or property

Purpose

`createElement("canvas")`

Creates a canvas element

`getContext("2d")`

Provides drawing functions

`videoWidth`

Gets the camera video's width

`videoHeight`

Gets the camera video's height

`drawImage()`

Draws the current video frame

`toDataURL()`

Converts the captured image into a data URL

**Remember:** The Camera API provides the live stream. Canvas captures a still image from that stream.

## 11. Step 6: Stop the Camera

**File:** `**public/app.js**`

Add:

```
stopCamera.addEventListener("click",
    function () {

        if (cameraStream) {

            cameraStream.getTracks().forEach(
                track => track.stop()
            );

            camera.srcObject = null;

            cameraStream = null;

            photoStatus.textContent =
                "Camera stopped.";
        }
    }
);
```

Stopping the camera releases the camera resources.

## 12. Step 7: Save the Photograph in IndexedDB

IndexedDB is browser-based storage. It allows our application to store data locally.

We will save one student profile photograph in IndexedDB.

**File:** `**public/indexeddb-demo.js**`

Create the file and add:

```
let db;

function openDatabase() {

    return new Promise((resolve, reject) => {

        const request =
            indexedDB.open("StudentProfileDB", 1);

        request.onupgradeneeded = function (event) {

            db = event.target.result;

            if (!db.objectStoreNames.contains("profiles")) {

                db.createObjectStore("profiles", {
                    keyPath: "id"
                });
            }
        };

        request.onsuccess = function () {

            db = request.result;

            resolve(db);
        };

        request.onerror = function () {

            reject(request.error);
        };
    });
}
```

### Save the photograph

In the same file, add:

```
function saveProfilePhoto(photo) {

    return new Promise((resolve, reject) => {

        const transaction =
            db.transaction(["profiles"], "readwrite");

        const store =
            transaction.objectStore("profiles");

        store.put({
            id: "student-profile",
            photo: photo,
            synced: false
        });

        transaction.oncomplete = resolve;

        transaction.onerror = function () {
            reject(transaction.error);
        };
    });
}
```

The photograph is now stored in the browser's IndexedDB database.

## 13. Step 8: Retrieve the Photograph

**File:** `**public/indexeddb-demo.js**`

Add:

```
function getProfilePhoto() {

    return new Promise((resolve, reject) => {

        const transaction =
            db.transaction(["profiles"], "readonly");

        const store =
            transaction.objectStore("profiles");

        const request =
            store.get("student-profile");

        request.onsuccess = function () {
            resolve(request.result);
        };

        request.onerror = function () {
            reject(request.error);
        };
    });
}
```

This function retrieves the saved photograph from IndexedDB.

## 14. Step 9: Connect IndexedDB with app.js

**File:** `**public/app.js**`

At the top, add:

```
import {
    openDatabase,
    saveProfilePhoto,
    getProfilePhoto,
    markProfilePhotoSynced
} from "./indexeddb-demo.js";
```

Inside the Take Photo event listener, after displaying the photograph, add:

```
try {

    await saveProfilePhoto(capturedPhoto);

    photoStatus.textContent =
        "Photo saved in IndexedDB.";

} catch (error) {

    console.error(error);

    photoStatus.textContent =
        "Unable to save photo.";
}
```

Now the photograph is automatically saved in IndexedDB after capture.

### Load the photograph after refreshing

In `app.js`, add:

```
async function loadProfilePhoto() {

    const profile = await getProfilePhoto();

    if (profile) {

        profilePreview.src = profile.photo;

        capturedPhoto = profile.photo;

        photoStatus.textContent =
            "Saved profile photo loaded.";
    }
}
```

Add this initialisation code at the bottom of `app.js`:

```
async function startApp() {

    await openDatabase();

    await loadProfilePhoto();

}

startApp();
```

## 15. Step 10: Export the IndexedDB Functions

**File:** `**public/indexeddb-demo.js**`

Add this function to mark the photo as synchronised:

```
function markProfilePhotoSynced() {

    return new Promise((resolve, reject) => {

        const transaction =
            db.transaction(["profiles"], "readwrite");

        const store =
            transaction.objectStore("profiles");

        const request =
            store.get("student-profile");

        request.onsuccess = function () {

            const profile = request.result;

            if (profile) {

                profile.synced = true;

                store.put(profile);
            }
        };

        transaction.oncomplete = resolve;

        transaction.onerror = function () {
            reject(transaction.error);
        };
    });
}
```

At the bottom of the same file, export the functions:

```
export {
    openDatabase,
    saveProfilePhoto,
    getProfilePhoto,
    markProfilePhotoSynced
};
```

## 16. Step 11: Send the Photograph Using [Fetch API](https://lms.uca.feuc.ae/mod/url/view.php?id=1379 "Fetch API")

[Fetch API](https://lms.uca.feuc.ae/mod/url/view.php?id=1379 "Fetch API") allows the browser to send a request to the server.

**File:** `**public/app.js**`

Add:

```
async function syncProfilePhoto() {

    try {

        const profile = await getProfilePhoto();

        if (!profile) {
            photoStatus.textContent =
                "No profile photo found.";
            return;
        }

        if (profile.synced) {
            photoStatus.textContent =
                "Photo already synchronised.";
            return;
        }

        const response = await fetch(
            "/api/profile-photo",
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    photo: profile.photo
                })
            }
        );

        if (!response.ok) {
            throw new Error("Synchronisation failed.");
        }

        await markProfilePhotoSynced();

        photoStatus.textContent =
            "Photo synchronised with MongoDB.";

    } catch (error) {

        console.error(error);

        photoStatus.textContent = error.message;
    }
}
```

Connect the button:

```
document.getElementById("syncPhoto")
    .addEventListener("click", syncProfilePhoto);
```

**Remember:**

- Fetch sends the request from the browser.

- `body` contains the photograph data.

- Express receives the data through `req.body`.

## 17. Step 12: Prepare the Backend

**File:** `**server.js**`

At the beginning of the file, add:

```
const express = require("express");

const { MongoClient } = require("mongodb");

const app = express();

const PORT = 3000;

const client = new MongoClient(
    "mongodb://127.0.0.1:27017"
);

app.use(express.json({ limit: "5mb" }));

app.use(express.static("public"));
```

## 18. Step 13: Connect to MongoDB

**File:** `**server.js**`

Add:

```
async function startServer() {

    await client.connect();

    console.log("Connected to MongoDB");

    const db =
        client.db("StudentProfileManager");

    const profiles =
        db.collection("Profiles");

    // Add the API route here.

    app.listen(PORT, function () {

        console.log(
            `Server running at http://localhost:3000`
        );
    });
}

startServer().catch(console.error);
```

## 19. Step 14: Receive and Store the Photograph

**File:** `**server.js**`

Replace the comment `// Add the API route here.` with:

```
app.put("/api/profile-photo", async (req, res) => {

    try {

        const { photo } = req.body;

        if (typeof photo !== "string" ||
            !photo.startsWith("data:image/jpeg;base64,")) {

            return res.status(400).json({
                message: "Valid JPEG photo is required."
            });
        }

        await profiles.updateOne(

            { profileId: "student-profile" },

            {
                $set: {
                    photo: photo,
                    updatedAt: new Date()
                }
            },

            { upsert: true }
        );

        res.json({
            message: "Profile photo saved successfully."
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Unable to save photo."
        });
    }
});
```

The server receives the image through `req.body` and stores it in MongoDB.

## 20. Understanding the Complete Workflow

The application follows this sequence:

1.  **Camera API:** Access the device camera.

2.  **getUserMedia():** Request camera permission and obtain the live stream.

3.  **Canvas API:** Capture a still photograph.

4.  **IndexedDB:** Store the photograph in the browser.

5.  **[Fetch API](https://lms.uca.feuc.ae/mod/url/view.php?id=1379 "Fetch API"):** Send the photograph to the server.

6.  **Express:** Receive the photograph through `req.body`.

7.  **MongoDB:** Store the photograph in the database.

## 21. Testing the Application

Follow these steps:

1.  Start MongoDB.

2.  Open the project in VS Code.

3.  Run `node server.js`.

4.  Open `http://localhost:3000`.

5.  Click Start Camera.

6.  Allow camera permission.

7.  Check the live camera stream.

8.  Click Take Photo.

9.  Check the circular profile image.

10.  Refresh the page and check whether the photo remains.

11.  Click Synchronise Photo.

12.  Open MongoDB Compass.

13.  Check the `StudentProfileManager` database.

14.  Open the `Profiles` collection.

## 22. Practical Activity

**Task: Build a Student Profile Manager**

Complete the following:

- Create a camera interface.

- Access the device camera.

- Display the live stream.

- Capture a still photograph.

- Display the photograph in a circular profile image.

- Save the photograph in IndexedDB.

- Retrieve it after refreshing the page.

- Send it to the server using [Fetch API](https://lms.uca.feuc.ae/mod/url/view.php?id=1379 "Fetch API").

- Store it in MongoDB.

### Challenge

Add a student name and student ID to the profile.

## 23. Important Notes

- Camera access requires user permission.

- Use HTTPS or localhost for camera access.

- The camera may not work if the user denies permission.

- `getUserMedia()` returns a Promise.

- Canvas captures a still image; it does not record a video.

- IndexedDB stores data in the browser.

- Fetch sends data to the server.

- MongoDB stores data on the server side.

**Key takeaway:** Camera API captures the live stream, Canvas captures a still image, IndexedDB stores it locally, and Fetch sends it to the server.

Last modified: Wednesday, 25 November 2026, 4:05 AM
