import {
    detectBrowserTimeZone,
    getSupportedTimeZones,
    getTimeZoneOffsetLabel,
    populateTimeZoneSelect,
    formatDateTimeInTimeZone,
    formatLocationSummary,
    detectCurrentCoordinates,
    reverseGeocode,
    forwardGeocode,
    getActiveEmail,
    clearActiveSession
} from "./profile-utils.js";

const backToPlannerBtn = document.getElementById("backToPlannerBtn");
const logoutBtn = document.getElementById("logoutBtn");
const profileForm = document.getElementById("profileForm");

const summaryName = document.getElementById("summaryName");
const summaryEmail = document.getElementById("summaryEmail");
const summaryTime = document.getElementById("summaryTime");
const summaryTimezone = document.getElementById("summaryTimezone");
const summaryLocation = document.getElementById("summaryLocation");

const firstNameInput = document.getElementById("firstName");
const lastNameInput = document.getElementById("lastName");
const emailInput = document.getElementById("email");
const genderInput = document.getElementById("gender");
const majorInput = document.getElementById("major");
const bioInput = document.getElementById("bio");

const timezoneFilterInput = document.getElementById("timezoneFilter");
const timezoneSelect = document.getElementById("timezone");
const detectTimezoneBtn = document.getElementById("detectTimezoneBtn");
const timezonePreview = document.getElementById("timezonePreview");

const locationSearchInput = document.getElementById("locationSearchInput");
const searchLocationBtn = document.getElementById("searchLocationBtn");
const detectLocationBtn = document.getElementById("detectLocationBtn");
const clearLocationBtn = document.getElementById("clearLocationBtn");
const locationStatus = document.getElementById("locationStatus");

const cityInput = document.getElementById("city");
const stateInput = document.getElementById("state");
const countryInput = document.getElementById("country");
const addressInput = document.getElementById("address");
const latitudeInput = document.getElementById("latitude");
const longitudeInput = document.getElementById("longitude");

const mapPreviewContainer = document.getElementById("mapPreviewContainer");
const mapFrame = document.getElementById("mapFrame");
const coordsText = document.getElementById("coordsText");
const openMapLink = document.getElementById("openMapLink");

const currentPasswordInput = document.getElementById("currentPassword");
const newPasswordInput = document.getElementById("newPassword");
const confirmNewPasswordInput = document.getElementById("confirmNewPassword");
const showPasswordCheckbox = document.getElementById("showPassword");

const saveProfileBtn = document.getElementById("saveProfileBtn");
const message = document.getElementById("message");

let activeEmail = getActiveEmail();
const allTimeZones = getSupportedTimeZones();

if (!activeEmail) {
    window.location.replace("/");
    throw new Error("Missing active student email");
}

function showMessage(text, isError = false) {
    message.textContent = text;
    message.style.color = isError ? "#dc2626" : "#15803d";
}

function getFormLocation() {
    return {
        city: cityInput.value.trim(),
        state: stateInput.value.trim(),
        country: countryInput.value.trim(),
        address: addressInput.value.trim(),
        latitude: latitudeInput.value.trim() === "" ? null : Number(latitudeInput.value),
        longitude: longitudeInput.value.trim() === "" ? null : Number(longitudeInput.value)
    };
}

function updateSummaryPreview() {
    const first = firstNameInput.value.trim();
    const last = lastNameInput.value.trim();
    const fullName = [first, last].filter(Boolean).join(" ") || "Student";
    const tz = timezoneSelect.value || detectBrowserTimeZone();

    summaryName.textContent = fullName;
    summaryEmail.textContent = emailInput.value.trim() || activeEmail;
    summaryTimezone.textContent = `${tz} (${getTimeZoneOffsetLabel(tz)})`;
    summaryLocation.textContent = `Location: ${formatLocationSummary(getFormLocation())}`;

    const now = new Date();
    summaryTime.textContent = formatDateTimeInTimeZone(now, tz, {
        dateStyle: undefined,
        timeStyle: "medium"
    });
    timezonePreview.textContent = `Local time: ${formatDateTimeInTimeZone(now, tz)}`;
}

function updateMapPreview() {
    const latRaw = latitudeInput.value.trim();
    const lonRaw = longitudeInput.value.trim();
    const lat = Number(latRaw);
    const lon = Number(lonRaw);

    if (
        latRaw === "" ||
        lonRaw === "" ||
        !Number.isFinite(lat) ||
        !Number.isFinite(lon) ||
        lat < -90 ||
        lat > 90 ||
        lon < -180 ||
        lon > 180
    ) {
        mapPreviewContainer.classList.add("hidden");
        mapFrame.removeAttribute("src");
        return;
    }

    const delta = 0.02;
    const minLon = (lon - delta).toFixed(6);
    const minLat = (lat - delta).toFixed(6);
    const maxLon = (lon + delta).toFixed(6);
    const maxLat = (lat + delta).toFixed(6);

    mapFrame.src = `https://www.openstreetmap.org/export/embed.html?bbox=${minLon},${minLat},${maxLon},${maxLat}&layer=mapnik&marker=${lat},${lon}`;
    coordsText.textContent = `Coordinates: ${lat.toFixed(5)}, ${lon.toFixed(5)}`;
    openMapLink.href = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=14/${lat}/${lon}`;
    mapPreviewContainer.classList.remove("hidden");
}

function applyLocationFields(location) {
    cityInput.value = location.city || "";
    stateInput.value = location.state || "";
    countryInput.value = location.country || "";
    addressInput.value = location.address || "";
    latitudeInput.value = location.latitude !== null && location.latitude !== undefined ? location.latitude : "";
    longitudeInput.value = location.longitude !== null && location.longitude !== undefined ? location.longitude : "";

    updateMapPreview();
    updateSummaryPreview();
}

function renderFilteredTimeZones(filterText, selectedTz) {
    const normalized = filterText.trim().toLowerCase();
    const currentSelection = selectedTz || timezoneSelect.value || detectBrowserTimeZone();

    const filtered = normalized
        ? allTimeZones.filter((tz) => tz.toLowerCase().includes(normalized))
        : allTimeZones;

    if (filtered.length === 0) {
        timezoneSelect.innerHTML = "";
        const emptyOpt = document.createElement("option");
        emptyOpt.value = currentSelection;
        emptyOpt.textContent = `No matches — keeping ${currentSelection}`;
        timezoneSelect.appendChild(emptyOpt);
        return;
    }

    const now = new Date();
    timezoneSelect.innerHTML = "";

    filtered.forEach((tz) => {
        const option = document.createElement("option");
        const offset = getTimeZoneOffsetLabel(tz, now);
        option.value = tz;
        option.textContent = offset ? `${tz} (${offset})` : tz;
        if (tz === currentSelection) {
            option.selected = true;
        }
        timezoneSelect.appendChild(option);
    });
}

async function loadProfile() {
    try {
        const response = await fetch(`/api/profile/${encodeURIComponent(activeEmail)}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to load profile");
        }

        const profile = data.profile;
        firstNameInput.value = profile.firstName || "";
        lastNameInput.value = profile.lastName || "";
        emailInput.value = profile.email || activeEmail;
        genderInput.value = profile.gender || "Prefer not to say";
        majorInput.value = profile.major || "";
        bioInput.value = profile.bio || "";

        populateTimeZoneSelect(timezoneSelect, profile.timezone || detectBrowserTimeZone());
        applyLocationFields(profile.location || {});
        updateSummaryPreview();
    } catch (error) {
        console.error(error);
        populateTimeZoneSelect(timezoneSelect, detectBrowserTimeZone());
        showMessage(error.message || "Could not load student profile.", true);
    }
}

backToPlannerBtn.addEventListener("click", () => {
    window.location.href = `/planner?email=${encodeURIComponent(activeEmail)}`;
});

logoutBtn.addEventListener("click", () => {
    clearActiveSession();
    window.location.replace("/");
});

timezoneFilterInput.addEventListener("input", () => {
    renderFilteredTimeZones(timezoneFilterInput.value, timezoneSelect.value);
    updateSummaryPreview();
});

timezoneSelect.addEventListener("change", updateSummaryPreview);

detectTimezoneBtn.addEventListener("click", () => {
    const detected = detectBrowserTimeZone();
    timezoneFilterInput.value = "";
    populateTimeZoneSelect(timezoneSelect, detected);
    updateSummaryPreview();
    showMessage(`Detected browser timezone: ${detected}`);
});

detectLocationBtn.addEventListener("click", async () => {
    detectLocationBtn.disabled = true;
    locationStatus.textContent = "Detecting your current location...";

    try {
        const coords = await detectCurrentCoordinates();
        latitudeInput.value = coords.latitude;
        longitudeInput.value = coords.longitude;
        updateMapPreview();

        try {
            const geocoded = await reverseGeocode(coords.latitude, coords.longitude);
            applyLocationFields(geocoded);
            locationStatus.textContent = "Location detected and address filled in. Click Save Profile Changes to store it.";
        } catch (geoError) {
            updateSummaryPreview();
            locationStatus.textContent = geoError.message;
        }
    } catch (error) {
        locationStatus.textContent = error.message;
    } finally {
        detectLocationBtn.disabled = false;
    }
});

searchLocationBtn.addEventListener("click", async () => {
    const query = locationSearchInput.value.trim();
    if (!query) {
        locationStatus.textContent = "Enter a city, campus, or address to search.";
        return;
    }

    searchLocationBtn.disabled = true;
    locationStatus.textContent = "Searching location...";

    try {
        const found = await forwardGeocode(query);
        applyLocationFields(found);
        locationStatus.textContent = `Found: ${found.address || formatLocationSummary(found)}. Click Save Profile Changes to store it.`;
    } catch (error) {
        locationStatus.textContent = error.message;
    } finally {
        searchLocationBtn.disabled = false;
    }
});

clearLocationBtn.addEventListener("click", () => {
    locationSearchInput.value = "";
    applyLocationFields({});
    locationStatus.textContent = "Location fields cleared. Save to persist.";
});

[cityInput, stateInput, countryInput, addressInput, firstNameInput, lastNameInput, emailInput]
    .forEach((el) => el.addEventListener("input", updateSummaryPreview));

[latitudeInput, longitudeInput].forEach((el) => {
    el.addEventListener("input", () => {
        updateMapPreview();
        updateSummaryPreview();
    });
});

showPasswordCheckbox.addEventListener("change", () => {
    const type = showPasswordCheckbox.checked ? "text" : "password";
    currentPasswordInput.type = type;
    newPasswordInput.type = type;
    confirmNewPasswordInput.type = type;
});

profileForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    message.textContent = "";

    const newPassword = newPasswordInput.value;
    const confirmNewPassword = confirmNewPasswordInput.value;
    const currentPassword = currentPasswordInput.value;

    if (newPassword || confirmNewPassword || currentPassword) {
        if (!currentPassword) {
            showMessage("Enter your current password to set a new password.", true);
            return;
        }
        if (newPassword.length < 8) {
            showMessage("New password must be at least 8 characters.", true);
            return;
        }
        if (newPassword !== confirmNewPassword) {
            showMessage("New passwords do not match.", true);
            return;
        }
    }

    const payload = {
        firstName: firstNameInput.value.trim(),
        lastName: lastNameInput.value.trim(),
        email: emailInput.value.trim(),
        gender: genderInput.value,
        major: majorInput.value.trim(),
        bio: bioInput.value.trim(),
        timezone: timezoneSelect.value,
        location: getFormLocation()
    };

    if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
    }

    saveProfileBtn.disabled = true;

    try {
        const response = await fetch(`/api/profile/${encodeURIComponent(activeEmail)}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to update profile.");
        }

        const updatedProfile = data.profile;
        if (updatedProfile.email !== activeEmail) {
            activeEmail = updatedProfile.email;
            localStorage.setItem("studentEmail", activeEmail);
            const updatedUrl = new URL(window.location.href);
            updatedUrl.searchParams.set("email", activeEmail);
            window.history.replaceState({}, "", updatedUrl.toString());
        }

        currentPasswordInput.value = "";
        newPasswordInput.value = "";
        confirmNewPasswordInput.value = "";

        applyLocationFields(updatedProfile.location || {});
        updateSummaryPreview();
        showMessage("Profile saved successfully!");
    } catch (error) {
        console.error(error);
        showMessage(error.message || "Server error while saving profile.", true);
    } finally {
        saveProfileBtn.disabled = false;
    }
});

loadProfile();
setInterval(updateSummaryPreview, 1000);
