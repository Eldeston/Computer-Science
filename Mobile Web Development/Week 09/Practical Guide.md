# Practical Guide

[Open Page on Moodle](https://lms.uca.feuc.ae/mod/page/view.php?id=1804) · *Updated 16 Dec 2026*

---

# **Week 9 Practical – Step-by-Step Implementation Guide**

**FGCT6021: Mobile Application Development**

**Project:** Existing Student Task Planner PWA

In this practical, we will extend the Student Task Planner developed in previous weeks. We will add system notifications whenever a student successfully adds a new task.

We will work with our existing files. We will not create a new project or replace existing functionality.

## **1. What we are going to build**

[Appearance | Notifee](https://images.openai.com/static-rsc-4/Roen7cEG7GHleH7BJ1ElQHeRhJphNknQG36qbKydd7Y3uEehL3vP5z5MJXPL_EECFGjKA-nUFHVwvc-gSNofeX1yWnn6kR2jGhymQ4fQ8FabmaSlulBoGq3FddU_6-WEHPbHBUmvoheGhHX_o6Mf3fXgFXTZ2cCDCiGEhdh2QnE?purpose=inline)

[notifee.app](https://notifee.app/react-native/docs/android/appearance/?utm_source=chatgpt.com)

When a student adds a task, the application should:

1.  Receive the task details.

2.  Check notification permission.

3.  Save the task in IndexedDB.

4.  Refresh the task list.

5.  Display an in-app success message.

6.  Display a system notification if permission is granted.

7.  Open Student Planner when the notification is clicked.

## **2. Files we will modify**

File

Changes

`index.html`

Add a status message paragraph

`app.js`

Add permission and notification functions; connect them to task submission

`sw.js`

Add notification click handling

`register-sw.js`

No changes required

**Important:** Keep your existing IndexedDB, MongoDB, caching and background synchronisation code.

## **Step 1 – Open your existing project**

Open your Student Task Planner project in VS Code.

Your project should have a structure similar to this:

```
StudentTaskPlanner/
│
├── public/
│   ├── index.html
│   ├── app.js
│   ├── style.css
│   ├── register-sw.js
│   ├── sw.js
│   ├── manifest.json
│   └── indexeddb-demo.js
│
└── server.js
```

Make sure your application is running on localhost.

For example:

```
http://localhost:3000
```

Open the application in your browser before making changes.

## **Step 2 – Update index.html**

Open `public/index.html`.

Find your existing task form.

It might look similar to this:

```
<form id="taskForm">
    <input
        type="text"
        id="taskTitle"
        placeholder="Enter task"
        required
    >

    <button type="submit">Add Task</button>
</form>
```

Immediately after the closing `form` tag, add:

```
<p id="taskStatus" aria-live="polite"></p>
```

Your updated HTML should look similar to this:

```
<form id="taskForm">
    <input
        type="text"
        id="taskTitle"
        placeholder="Enter task"
        required
    >

    <button type="submit">Add Task</button>
</form>

<p id="taskStatus" aria-live="polite"></p>
```

**Why are we adding this?**

This paragraph will display messages inside our application.

For example:

`Task saved successfully!`

The `id="taskStatus"` allows JavaScript to find and update this paragraph.

The `aria-live="polite"` attribute helps screen readers announce the updated message.

Step 2 complete

## **Step 3 – Open app.js and add the permission function**

Open `public/app.js`.

Scroll to the bottom of the file and add this function:

```
// Check whether notification permission is available
async function checkNotificationPermission() {

    // Check browser support
    if (!("Notification" in window)) {
        return "unsupported";
    }

    // Check Service Worker support
    if (!("serviceWorker" in navigator)) {
        return "unsupported";
    }

    // Ask permission if the user has not decided yet
    if (Notification.permission === "default") {

        const permission =
            await Notification.requestPermission();

        return permission;
    }

    // Return existing permission
    return Notification.permission;
}
```

**Understanding the code**

- `Notification` checks browser notification support.

- `Notification.permission` checks the current permission.

- `Notification.requestPermission()` asks the user to allow or deny notifications.

- `default` means no decision has been made.

- `granted` means permission has been allowed.

- `denied` means permission has been refused.

For example, when a student submits their first task, the browser may display a permission prompt.

If the student allows notifications, the function returns `granted`.

If the student refuses, it returns `denied`.

## **Step 4 – Add the notification display function**

Remain in `app.js`.

Below the previous function, add:

```
// Display a notification after a task is saved
async function showTaskNotification(taskTitle) {

    // Check permission
    if (Notification.permission !== "granted") {
        return;
    }

    try {

        // Wait for the existing Service Worker
        const registration =
            await navigator.serviceWorker.ready;

        // Display system notification
        await registration.showNotification(
            "Student Planner",
            {
                body: "New task added: " + taskTitle,

                icon: "/icon.png",

                tag: "task-added",

                data: {
                    url: "/"
                }
            }
        );

    } catch (error) {

        console.error(
            "Notification error:",
            error
        );

    }
}
```

**Understanding the code**

Suppose the student adds:

`Complete Web Development Assignment`

The notification will contain:

- Title: Student Planner

- Body: New task added: Complete Web Development Assignment

- Icon: Application icon, if the supplied icon file exists.

- Tag: task-added

- Data: Homepage URL for notification click handling.

The important method here is:

```
registration.showNotification()
```

This method displays the notification through our existing Service Worker registration.

Step 4 complete

## **Step 5 – Connect notifications to task submission**

Most important step

Now we need to connect our new functions to the existing task submission process.

Open `app.js` and search for your existing task submission handler.

Look for something similar to:

```
document.getElementById("taskForm")
    .addEventListener("submit", async function(event) {
```

This is the code that runs when the student clicks the Add Task button.

We need to extend this existing function.

The correct sequence is:

**Student clicks Add Task**

**Check notification permission**

**Save task in IndexedDB**

**Refresh task list**

**Display success message**

**Display system notification if permission is granted**

### **What changes do we make?**

Inside your existing submit handler:

**A.** Before saving the task, check permission:

```
const permission = await checkNotificationPermission();
```

**B.** Keep your existing IndexedDB task-saving code unchanged.

For example, your existing code might use a function such as:

```
await addTask(task);
```

Do not replace this with a different database function. Keep the actual function already used in your project.

**C.** After the task has been saved successfully and the task list refreshed, add:

```
// Display in-app success message
document.getElementById("taskStatus").textContent =
    "Task saved successfully!";

// Display system notification if permission is granted
if (permission === "granted") {
    await showTaskNotification(task.title);
}
```

Use the actual task title variable from your existing code if it has a different name.

**Important:** Keep these statements inside the successful-save section, not before the IndexedDB operation.

If the database operation fails, the notification should not appear.

If permission is denied or unsupported, the task should still be saved.

## **Step 6 – Update sw.js to handle notification clicks**

Now open:

`public/sw.js`

Do not delete your existing code.

Scroll to the bottom of the file and add:

```
// Handle notification clicks
self.addEventListener("notificationclick", function(event) {

    // Get the URL stored in notification data
    const targetUrl =
        event.notification.data?.url || "/";

    // Close the notification
    event.notification.close();

    // Open Student Planner
    event.waitUntil(
        clients.openWindow(targetUrl)
    );

});
```

### **Understanding this code**

Imagine a student receives this notification:

**Student Planner**

Now

**New task added**

Complete Web Development Assignment

When the student clicks it:

1.  The `notificationclick` event runs.

2.  The notification closes.

3.  The browser opens Student Planner.

This makes the notification interactive rather than just displaying information.

## **Step 7 – Check the Service Worker registration**

Open `register-sw.js`.

You should already have code that registers your Service Worker, similar to:

```
navigator.serviceWorker.register("/sw.js");
```

You do not need to register another Service Worker.

Also, check that your existing Service Worker is active.

In Chrome:

1.  Open Student Planner.

2.  Press F12.

3.  Open Application.

4.  Select Service Workers.

5.  Check that your Service Worker is activated.

If it is already registered and active, continue.

## **Step 8 – Save all files and restart your application**

Save:

- `index.html`

- `app.js`

- `sw.js`

Restart your Node.js server if necessary.

Open:

`http://localhost:3000`

Refresh the page.

If the browser continues using an older Service Worker, check its update status in DevTools and reload after the new version activates.

## **Step 9 – Test the notification feature**

Now we are ready to test.

Follow these tests in order.

### **Test 1: First-time permission**

1.  Open Student Planner.

2.  Make sure notification permission is set to `default` in browser site settings.

3.  Enter a new task.

4.  Click Add Task.

[Enable Notifications in LenoChat — LenoChat Help Center | LenoChat](https://images.openai.com/static-rsc-4/o_lEnFajR-kXUXoGN5-LUuqOshAIVTVZ2_Ppklwy8oOEPGRbJy85w939HfY8ZHgUVOMizj_fMoNUrBnKswwoeYi2NJUq6eSHrq6YNXmMDOofCCy6k6TbpO78LtA4vl84AdMVILhxlnsajYpJrL1xTlSacZY5_GYUCyWjBM3-lZA?purpose=inline)

[lenochat.com](https://www.lenochat.com/help-center/enable-notifications?utm_source=chatgpt.com)

Expected result: The browser asks whether you want to allow notifications.

Click **Allow**.

### **Test 2: In-app success message**

After submitting the task, check your application.

Expected result:

Expected result

`Task saved successfully!`

The new task should also appear in your task list.

### **Test 3: System notification**

Check the notification area of your device.

Expected result:

[Customize Android push notification title](https://images.openai.com/static-rsc-4/gWUYXkmRAjhsOl_CJNMjlJcQWLs7KOsRnw1aqwu9Lx5pOLFC_3jEqD8CFaG3QzejIs2_ZvFCS1mUvHVLsNqB6nL9qWkDUH3_EfHHu2bkL3iwNgptxN82r2rVKk6CziIPfqj7K17T34zvtg3CfeTtwRO28lpruL_qJNGnVYZ_bDk?purpose=inline)

[docs.leanplum.com](https://docs.leanplum.com/docs/customize-push-notifications-for-android?utm_source=chatgpt.com)

You should see:

- Student Planner

- New task added: Your task title

### **Test 4: Click the notification**

Click the notification.

Expected result: Student Planner opens.

### **Test 5: Deny notification permission**

Test what happens when permission is denied.

1.  Open browser site settings.

2.  Change notification permission to Block.

3.  Return to Student Planner.

4.  Add another task.

Expected result:

- The task is saved.

- The task appears in the list.

- The success message appears.

- No system notification is displayed.

This confirms that notifications are optional and do not affect the main functionality.

## **Step 10 – Common troubleshooting**

Problem

What to check

Permission popup does not appear

Check existing browser permission settings

No system notification

Check `Notification.permission`

Task is saved but no notification

Check whether `showTaskNotification()` is called

Service Worker not ready

Check registration and activation

Clicking notification does nothing

Check `notificationclick` in sw.js

Application icon missing

Check that `/icon.png` actually exists; otherwise remove the icon property

**Useful debugging command:**

```
console.log(Notification.permission);
```

Possible results:

```
default
granted
denied
```

## **Step 11 – Final student checklist**

**Practical progress**

# **0****/****10**

Added taskStatus paragraph in index.html

Created checkNotificationPermission() in app.js

Created showTaskNotification() in app.js

Connected notification functionality to existing task submission

Confirmed task saves successfully in IndexedDB

Added notificationclick event in sw.js

Tested notification permission

Tested in-app success message

Tested system notification

Tested clicking the notification

Last modified: Wednesday, 16 December 2026, 4:10 AM
