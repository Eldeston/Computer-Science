/* Database Functions */

import {
    openDatabase,
    addTask,
    getAllTasks,
    clearTasks
} from "./indexed-db.js";

import {
    detectBrowserTimeZone,
    getTimeZoneOffsetLabel,
    formatDateTimeInTimeZone,
    formatLocationSummary,
    detectCurrentCoordinates,
    reverseGeocode,
    getActiveEmail,
    clearActiveSession
} from "./profile-utils.js";

/* Planner Core */

const form = document.getElementById("taskForm");
const input = document.getElementById("taskInput");
const syncBtn = document.getElementById("syncBtn");
const taskList = document.getElementById("taskList");
const logoutBtn = document.getElementById("logoutBtn");
const profileBtn = document.getElementById("profileBtn");

const studentGreeting = document.getElementById("studentGreeting");
const studentLocation = document.getElementById("studentLocation");
const studentTimezone = document.getElementById("studentTimezone");
const localClock = document.getElementById("localClock");
const quickLocateBtn = document.getElementById("quickLocateBtn");
const quickLocateStatus = document.getElementById("quickLocateStatus");

const email = getActiveEmail();
let activeTimeZone = detectBrowserTimeZone();

if (!email) {
    taskList.innerHTML = "<li>No user specified.</li>";
    throw new Error("Missing email");
}

function updateClockDisplay() {
    const now = new Date();
    localClock.textContent = formatDateTimeInTimeZone(now, activeTimeZone, {
        dateStyle: undefined,
        timeStyle: "medium"
    });
    const offset = getTimeZoneOffsetLabel(activeTimeZone, now);
    studentTimezone.textContent = offset ? `${activeTimeZone} (${offset})` : activeTimeZone;
}

async function loadStudentProfile() {
    try {
        const response = await fetch(`/api/profile/${encodeURIComponent(email)}`);
        if (!response.ok) {
            throw new Error("Failed to load profile");
        }

        const data = await response.json();
        const profile = data.profile;
        const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(" ");

        studentGreeting.textContent = fullName ? `${fullName}'s Planner` : "Student Task Planner";
        studentLocation.textContent = `Location: ${formatLocationSummary(profile.location)}`;
        activeTimeZone = profile.timezone || detectBrowserTimeZone();
        updateClockDisplay();
    } catch (error) {
        console.error("Profile load error:", error);
        studentGreeting.textContent = email;
        updateClockDisplay();
    }
}

async function loadTasks() {
    try {
        const response = await fetch(`/api/tasks/${encodeURIComponent(email)}`);

        if (!response.ok) {
            throw new Error("Failed to load tasks");
        }

        const tasks = await response.json();

        taskList.innerHTML = "";

        if (tasks.length === 0) {
            const emptyLi = document.createElement("li");
            emptyLi.className = "muted-text";
            emptyLi.textContent = "No tasks yet. Add your first study task above.";
            taskList.appendChild(emptyLi);
            return;
        }

        tasks.forEach(task => {
            const li = document.createElement("li");
            li.className = "task-item";

            const taskInfo = document.createElement("div");
            taskInfo.className = "columnContainer";

            const taskText = document.createElement("span");
            taskText.textContent = task.title;
            taskInfo.appendChild(taskText);

            if (task.createdAt) {
                const timestamp = document.createElement("small");
                timestamp.className = "muted-text";
                timestamp.textContent = `Added ${formatDateTimeInTimeZone(task.createdAt, activeTimeZone)}`;
                taskInfo.appendChild(timestamp);
            }

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";
            deleteBtn.className = "delete-btn";

            deleteBtn.addEventListener("click", async () => {
                try {
                    const response = await fetch(
                        `/api/tasks/${encodeURIComponent(email)}/${encodeURIComponent(task._id || task.id)}`,
                        {
                            method: "DELETE"
                        }
                    );

                    if (!response.ok) {
                        throw new Error("Delete failed");
                    }

                    await loadTasks();
                } catch (err) {
                    console.error(err);
                    alert("Failed to delete task.");
                }
            });

            li.appendChild(taskInfo);
            li.appendChild(deleteBtn);

            taskList.appendChild(li);
        });
    } catch (error) {
        console.error(error);
        taskList.innerHTML = "<li>Failed to load tasks.</li>";
    }
}

async function initPlanner() {
    try {
        await openDatabase();
    } catch (error) {
        console.error("IndexedDB initialization failed:", error);
    }

    await loadStudentProfile();
    await loadTasks();
    setInterval(updateClockDisplay, 1000);
}

initPlanner();

profileBtn.addEventListener("click", () => {
    window.location.href = `/profile?email=${encodeURIComponent(email)}`;
});

logoutBtn.addEventListener("click", () => {
    clearActiveSession();
    window.location.replace("/");
});

quickLocateBtn.addEventListener("click", async () => {
    quickLocateBtn.disabled = true;
    quickLocateStatus.textContent = "Detecting location...";

    try {
        const coords = await detectCurrentCoordinates();
        let locationPayload = {
            city: "",
            state: "",
            country: "",
            address: "",
            latitude: coords.latitude,
            longitude: coords.longitude
        };

        try {
            locationPayload = await reverseGeocode(coords.latitude, coords.longitude);
        } catch {
            // Keep coordinates even if reverse geocoding is unavailable
        }

        const response = await fetch(`/api/profile/${encodeURIComponent(email)}/location`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                location: locationPayload
            })
        });

        const data = await response.json();
        if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to save location");
        }

        studentLocation.textContent = `Location: ${formatLocationSummary(data.profile.location)}`;
        quickLocateStatus.textContent = "Location updated!";
    } catch (error) {
        quickLocateStatus.textContent = error.message || "Could not update location.";
    } finally {
        quickLocateBtn.disabled = false;
    }
});

form.addEventListener("submit", async event => {
    event.preventDefault();

    const task = input.value.trim();

    if (!task) return;

    try {
        const response = await fetch(
            `/api/tasks/${encodeURIComponent(email)}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    id: crypto.randomUUID(),
                    title: task,
                    createdAt: new Date().toISOString()
                })
            }
        );

        if (!response.ok) {
            throw new Error("Failed to create task");
        }

        input.value = "";
        await loadTasks();
    } catch (error) {
        console.error("Add task failed:", error);
    }
});

syncBtn.addEventListener("click", async () => {
    try {
        syncBtn.disabled = true;
        await openDatabase();

        const localTasks = await getAllTasks();

        // Upload local tasks
        for (const task of localTasks) {
            await fetch(`/api/tasks/${encodeURIComponent(email)}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    id: task.id,
                    title: task.title,
                    createdAt: task.createdAt
                })
            });
        }

        // Download MongoDB copy
        const response = await fetch(
            `/api/tasks/${encodeURIComponent(email)}`
        );

        const mongoTasks =
            await response.json();

        await clearTasks();

        for (const task of mongoTasks) {
            await addTask(task);
        }

        await loadTasks();

        alert("Sync complete!");
    }
    catch (err) {
        console.error(err);
        alert("Sync failed.");
    }
    finally {
        syncBtn.disabled = false;
    }
});
