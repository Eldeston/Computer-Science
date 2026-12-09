require("dotenv").config();

const path = require("path");
const express = require("express");
const { ObjectId, MongoClient } = require("mongodb");

const app = express();
const port = process.env.PORT || 3000;
const mongoUri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME;

if (!mongoUri) {
    console.error("MONGODB_URI is not set. Please configure your .env file.");
    process.exit(1);
}

const client = new MongoClient(mongoUri);

function isValidTimeZone(timeZone) {
    if (typeof timeZone !== "string" || !timeZone.trim()) {
        return false;
    }

    try {
        Intl.DateTimeFormat(undefined, { timeZone: timeZone.trim() });
        return true;
    } catch {
        return false;
    }
}

function normalizeLocation(rawLocation) {
    if (rawLocation === undefined || rawLocation === null) {
        return {
            valid: true,
            location: {
                city: "",
                state: "",
                country: "",
                address: "",
                latitude: null,
                longitude: null,
                updatedAt: null
            }
        };
    }

    if (typeof rawLocation !== "object" || Array.isArray(rawLocation)) {
        return { valid: false, message: "Location must be an object." };
    }

    const city = typeof rawLocation.city === "string" ? rawLocation.city.trim() : "";
    const state = typeof rawLocation.state === "string" ? rawLocation.state.trim() : "";
    const country = typeof rawLocation.country === "string" ? rawLocation.country.trim() : "";
    const address = typeof rawLocation.address === "string" ? rawLocation.address.trim() : "";

    let latitude = null;
    if (rawLocation.latitude !== undefined && rawLocation.latitude !== null && rawLocation.latitude !== "") {
        const parsedLat = Number(rawLocation.latitude);
        if (!Number.isFinite(parsedLat) || parsedLat < -90 || parsedLat > 90) {
            return { valid: false, message: "Latitude must be a number between -90 and 90." };
        }
        latitude = Number(parsedLat.toFixed(6));
    }

    let longitude = null;
    if (rawLocation.longitude !== undefined && rawLocation.longitude !== null && rawLocation.longitude !== "") {
        const parsedLon = Number(rawLocation.longitude);
        if (!Number.isFinite(parsedLon) || parsedLon < -180 || parsedLon > 180) {
            return { valid: false, message: "Longitude must be a number between -180 and 180." };
        }
        longitude = Number(parsedLon.toFixed(6));
    }

    if ((latitude === null) !== (longitude === null)) {
        return {
            valid: false,
            message: "Both latitude and longitude are required when providing coordinates."
        };
    }

    const hasAnyValue = Boolean(city || state || country || address || latitude !== null);

    return {
        valid: true,
        location: {
            city,
            state,
            country,
            address,
            latitude,
            longitude,
            updatedAt: hasAnyValue ? new Date() : null
        }
    };
}

function formatUserProfile(user) {
    return {
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email,
        gender: user.gender || "",
        major: user.major || "",
        bio: user.bio || "",
        timezone: user.timezone || "UTC",
        location: user.location || {
            city: "",
            state: "",
            country: "",
            address: "",
            latitude: null,
            longitude: null,
            updatedAt: null
        },
        createdAt: user.createdAt || null,
        updatedAt: user.updatedAt || null
    };
}

// Give an explicit route for the default pages
app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "html", "index.html")
    );
});

app.get("/planner", (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "html", "planner.html")
    );
});

app.get("/sign-up", (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "html", "sign-up.html")
    );
});

app.get("/profile", (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "html", "profile.html")
    );
});

app.use(express.json());
app.use(express.static("public"));

async function startServer() {
    await client.connect();
    console.log("Successfully connected to MongoDB.");

    const db = client.db(dbName);

    app.post("/api/signup", async (req, res) => {
        try {
            const {
                firstName,
                lastName,
                email,
                gender,
                password,
                major,
                bio,
                timezone,
                location
            } = req.body;

            const cleanFirstName = typeof firstName === "string" ? firstName.trim() : "";
            const cleanLastName = typeof lastName === "string" ? lastName.trim() : "";
            const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
            const cleanGender = typeof gender === "string" ? gender.trim() : "";

            if (
                !cleanFirstName ||
                !cleanLastName ||
                !cleanEmail ||
                !cleanGender ||
                !password
            ) {
                return res.status(400).json({
                    success: false,
                    message: "All required fields must be filled in."
                });
            }

            if (typeof password !== "string" || password.length < 8) {
                return res.status(400).json({
                    success: false,
                    message: "Password must be at least 8 characters."
                });
            }

            const chosenTimezone = typeof timezone === "string" && timezone.trim()
                ? timezone.trim()
                : "UTC";

            if (!isValidTimeZone(chosenTimezone)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid IANA timezone."
                });
            }

            const locationCheck = normalizeLocation(location);
            if (!locationCheck.valid) {
                return res.status(400).json({
                    success: false,
                    message: locationCheck.message
                });
            }

            const existingUser = await db
                .collection("Users")
                .findOne({ email: cleanEmail });

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: "An account with this email already exists."
                });
            }

            const now = new Date();

            await db.collection("Users").insertOne({
                firstName: cleanFirstName,
                lastName: cleanLastName,
                email: cleanEmail,
                gender: cleanGender,
                password,
                major: typeof major === "string" ? major.trim() : "",
                bio: typeof bio === "string" ? bio.trim() : "",
                timezone: chosenTimezone,
                location: locationCheck.location,
                createdAt: now,
                updatedAt: now
            });

            res.json({
                success: true,
                message: "Account created successfully."
            });
        } catch (error) {
            console.error("Signup error:", error);
            res.status(500).json({
                success: false,
                message: "Server error while creating account."
            });
        }
    });

    app.post("/api/login", async (req, res) => {
        try {
            const email = typeof req.body.email === "string"
                ? req.body.email.trim().toLowerCase()
                : "";
            const password = req.body.password;

            const user = await db.collection("Users").findOne({
                email,
                password
            });

            if (user) {
                res.json({
                    success: true,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    timezone: user.timezone || "UTC",
                    location: user.location || null
                });
            } else {
                res.status(401).json({
                    success: false,
                    message: "Invalid email or password"
                });
            }
        } catch (error) {
            console.error("Login error:", error);
            res.status(500).json({
                success: false,
                message: "Server error during login."
            });
        }
    });

    app.get("/api/profile/:email", async (req, res) => {
        try {
            const email = decodeURIComponent(req.params.email).trim().toLowerCase();
            const user = await db.collection("Users").findOne(
                { email },
                { projection: { password: 0 } }
            );

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Student profile not found."
                });
            }

            res.json({
                success: true,
                profile: formatUserProfile(user)
            });
        } catch (error) {
            console.error("Get profile error:", error);
            res.status(500).json({
                success: false,
                message: "Failed to load student profile."
            });
        }
    });

    app.put("/api/profile/:email", async (req, res) => {
        try {
            const currentEmail = decodeURIComponent(req.params.email).trim().toLowerCase();
            const user = await db.collection("Users").findOne({ email: currentEmail });

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Student profile not found."
                });
            }

            const {
                firstName,
                lastName,
                email: nextEmailRaw,
                gender,
                major,
                bio,
                timezone,
                location,
                currentPassword,
                newPassword
            } = req.body;

            const cleanFirstName = typeof firstName === "string" ? firstName.trim() : user.firstName;
            const cleanLastName = typeof lastName === "string" ? lastName.trim() : user.lastName;
            const cleanGender = typeof gender === "string" ? gender.trim() : user.gender;
            const nextEmail = typeof nextEmailRaw === "string" && nextEmailRaw.trim()
                ? nextEmailRaw.trim().toLowerCase()
                : currentEmail;

            if (!cleanFirstName || !cleanLastName || !cleanGender || !nextEmail) {
                return res.status(400).json({
                    success: false,
                    message: "First name, last name, email, and gender are required."
                });
            }

            const chosenTimezone = typeof timezone === "string" && timezone.trim()
                ? timezone.trim()
                : (user.timezone || "UTC");

            if (!isValidTimeZone(chosenTimezone)) {
                return res.status(400).json({
                    success: false,
                    message: "Please select a valid IANA timezone."
                });
            }

            const locationCheck = location !== undefined
                ? normalizeLocation(location)
                : normalizeLocation(user.location);

            if (!locationCheck.valid) {
                return res.status(400).json({
                    success: false,
                    message: locationCheck.message
                });
            }

            if (nextEmail !== currentEmail) {
                const emailOwner = await db.collection("Users").findOne({ email: nextEmail });
                if (emailOwner) {
                    return res.status(409).json({
                        success: false,
                        message: "Another account already uses that email."
                    });
                }
            }

            const updateFields = {
                firstName: cleanFirstName,
                lastName: cleanLastName,
                email: nextEmail,
                gender: cleanGender,
                major: typeof major === "string" ? major.trim() : (user.major || ""),
                bio: typeof bio === "string" ? bio.trim() : (user.bio || ""),
                timezone: chosenTimezone,
                location: locationCheck.location,
                updatedAt: new Date()
            };

            if (typeof newPassword === "string" && newPassword.length > 0) {
                if (!currentPassword || currentPassword !== user.password) {
                    return res.status(401).json({
                        success: false,
                        message: "Current password is incorrect."
                    });
                }

                if (newPassword.length < 8) {
                    return res.status(400).json({
                        success: false,
                        message: "New password must be at least 8 characters."
                    });
                }

                updateFields.password = newPassword;
            }

            await db.collection("Users").updateOne(
                { _id: user._id },
                { $set: updateFields }
            );

            if (nextEmail !== currentEmail) {
                await db.collection("Tasks").updateMany(
                    { email: currentEmail },
                    { $set: { email: nextEmail } }
                );
            }

            const updatedUser = await db.collection("Users").findOne(
                { _id: user._id },
                { projection: { password: 0 } }
            );

            res.json({
                success: true,
                message: "Profile updated successfully.",
                profile: formatUserProfile(updatedUser)
            });
        } catch (error) {
            console.error("Update profile error:", error);
            res.status(500).json({
                success: false,
                message: "Failed to update student profile."
            });
        }
    });

    app.put("/api/profile/:email/location", async (req, res) => {
        try {
            const email = decodeURIComponent(req.params.email).trim().toLowerCase();
            const user = await db.collection("Users").findOne({ email });

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Student profile not found."
                });
            }

            const locationCheck = normalizeLocation(req.body.location || req.body);
            if (!locationCheck.valid) {
                return res.status(400).json({
                    success: false,
                    message: locationCheck.message
                });
            }

            const updateFields = {
                location: locationCheck.location,
                updatedAt: new Date()
            };

            if (typeof req.body.timezone === "string" && req.body.timezone.trim()) {
                if (!isValidTimeZone(req.body.timezone.trim())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid IANA timezone."
                    });
                }
                updateFields.timezone = req.body.timezone.trim();
            }

            await db.collection("Users").updateOne(
                { _id: user._id },
                { $set: updateFields }
            );

            const updatedUser = await db.collection("Users").findOne(
                { _id: user._id },
                { projection: { password: 0 } }
            );

            res.json({
                success: true,
                message: "Location updated successfully.",
                profile: formatUserProfile(updatedUser)
            });
        } catch (error) {
            console.error("Update location error:", error);
            res.status(500).json({
                success: false,
                message: "Failed to update location."
            });
        }
    });

    app.get("/api/geocode/reverse", async (req, res) => {
        const lat = Number(req.query.lat);
        const lon = Number(req.query.lon);

        if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
            return res.status(400).json({
                success: false,
                message: "Valid lat and lon query parameters are required."
            });
        }

        try {
            const url = new URL("https://nominatim.openstreetmap.org/reverse");
            url.searchParams.set("format", "jsonv2");
            url.searchParams.set("lat", String(lat));
            url.searchParams.set("lon", String(lon));
            url.searchParams.set("addressdetails", "1");

            const response = await fetch(url, {
                headers: {
                    "User-Agent": "StudentTaskPlanner/1.0",
                    "Accept": "application/json"
                },
                signal: AbortSignal.timeout(7000)
            });

            if (!response.ok) {
                throw new Error(`Nominatim responded with status ${response.status}`);
            }

            const data = await response.json();
            const addr = data.address || {};

            res.json({
                success: true,
                location: {
                    city: addr.city || addr.town || addr.village || addr.suburb || addr.county || "",
                    state: addr.state || addr.region || "",
                    country: addr.country || "",
                    address: data.display_name || "",
                    latitude: Number(lat.toFixed(6)),
                    longitude: Number(lon.toFixed(6))
                }
            });
        } catch (error) {
            console.error("Reverse geocode error:", error);
            res.status(502).json({
                success: false,
                message: "Could not look up address automatically. Coordinates are kept; please enter city/country manually."
            });
        }
    });

    app.get("/api/geocode/search", async (req, res) => {
        const q = typeof req.query.q === "string" ? req.query.q.trim() : "";

        if (!q) {
            return res.status(400).json({
                success: false,
                message: "Search query 'q' is required."
            });
        }

        try {
            const url = new URL("https://nominatim.openstreetmap.org/search");
            url.searchParams.set("format", "jsonv2");
            url.searchParams.set("q", q);
            url.searchParams.set("addressdetails", "1");
            url.searchParams.set("limit", "1");

            const response = await fetch(url, {
                headers: {
                    "User-Agent": "StudentTaskPlanner/1.0",
                    "Accept": "application/json"
                },
                signal: AbortSignal.timeout(7000)
            });

            if (!response.ok) {
                throw new Error(`Nominatim responded with status ${response.status}`);
            }

            const results = await response.json();
            if (!Array.isArray(results) || results.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "No matching location found."
                });
            }

            const match = results[0];
            const addr = match.address || {};

            res.json({
                success: true,
                location: {
                    city: addr.city || addr.town || addr.village || addr.suburb || addr.county || "",
                    state: addr.state || addr.region || "",
                    country: addr.country || "",
                    address: match.display_name || q,
                    latitude: Number(Number(match.lat).toFixed(6)),
                    longitude: Number(Number(match.lon).toFixed(6))
                }
            });
        } catch (error) {
            console.error("Geocode search error:", error);
            res.status(502).json({
                success: false,
                message: "Location search service is unavailable right now."
            });
        }
    });

    app.get("/api/tasks/:email", async (req, res) => {
        try {
            const email = decodeURIComponent(req.params.email).trim().toLowerCase();
            const tasks = await db
                .collection("Tasks")
                .find({ email })
                .toArray();

            res.json(tasks);
        } catch (error) {
            console.error("Get tasks error:", error);
            res.status(500).json({
                success: false,
                message: "Failed to load tasks."
            });
        }
    });

    app.post("/api/tasks/:email", async (req, res) => {
        try {
            const email = decodeURIComponent(req.params.email).trim().toLowerCase();
            if (!req.body.title?.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Task title required"
                });
            }

            const task = {
                id: req.body.id,
                email,
                title: req.body.title.trim(),
                createdAt: req.body.createdAt || new Date().toISOString()
            };

            if (req.body.dueAt) {
                task.dueAt = req.body.dueAt;
            }

            await db.collection("Tasks").updateOne(
                {
                    email: task.email,
                    id: task.id
                },
                {
                    $set: task
                },
                {
                    upsert: true
                }
            );

            res.json({ success: true });
        } catch (error) {
            console.error("Save task error:", error);
            res.status(500).json({
                success: false,
                message: "Failed to save task."
            });
        }
    });

    app.delete("/api/tasks/:email/:id", async (req, res) => {
        try {
            const email = decodeURIComponent(req.params.email).trim().toLowerCase();
            const taskId = req.params.id;
            const filter = ObjectId.isValid(taskId)
                ? { _id: new ObjectId(taskId), email }
                : { id: taskId, email };

            await db.collection("Tasks").deleteOne(filter);

            res.json({
                success: true
            });
        } catch (error) {
            console.error("Delete task error:", error);
            res.status(500).json({
                success: false,
                message: "Failed to delete task."
            });
        }
    });

    app.listen(port, () => {
        console.log(`Server running at http://localhost:${port}`);
    });
}

// Catch any errors
startServer().catch((error) => {
    console.error(error);
});
