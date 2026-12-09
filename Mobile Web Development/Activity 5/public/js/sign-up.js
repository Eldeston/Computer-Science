import {
    detectBrowserTimeZone,
    populateTimeZoneSelect,
    detectCurrentCoordinates,
    reverseGeocode
} from "./profile-utils.js";

const form = document.getElementById("signupForm");

const firstNameInput = document.getElementById("firstName");
const lastNameInput = document.getElementById("lastName");

const emailInput = document.getElementById("email");
const genderInput = document.getElementById("gender");

const timezoneSelect = document.getElementById("timezone");
const detectTimezoneBtn = document.getElementById("detectTimezoneBtn");
const cityInput = document.getElementById("city");
const countryInput = document.getElementById("country");
const detectLocationBtn = document.getElementById("detectLocationBtn");
const locationStatus = document.getElementById("locationStatus");

const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");
const showPassword = document.getElementById("showPassword");

const message = document.getElementById("message");

let detectedLocation = {
    state: "",
    address: "",
    latitude: null,
    longitude: null
};

populateTimeZoneSelect(timezoneSelect, detectBrowserTimeZone());

detectTimezoneBtn.addEventListener("click", () => {
    const detected = detectBrowserTimeZone();
    populateTimeZoneSelect(timezoneSelect, detected);
});

detectLocationBtn.addEventListener("click", async () => {
    detectLocationBtn.disabled = true;
    locationStatus.textContent = "Detecting location...";

    try {
        const coords = await detectCurrentCoordinates();
        detectedLocation.latitude = coords.latitude;
        detectedLocation.longitude = coords.longitude;

        try {
            const geocoded = await reverseGeocode(coords.latitude, coords.longitude);
            cityInput.value = geocoded.city || "";
            countryInput.value = geocoded.country || "";
            detectedLocation.state = geocoded.state || "";
            detectedLocation.address = geocoded.address || "";
            locationStatus.textContent = "Location detected!";
        } catch (geoError) {
            locationStatus.textContent = `Coordinates captured (${coords.latitude}, ${coords.longitude}). Enter city/country manually.`;
        }
    } catch (error) {
        locationStatus.textContent = error.message;
    } finally {
        detectLocationBtn.disabled = false;
    }
});

showPassword.addEventListener("change", () => {
    const type = showPassword.checked ? "text" : "password";

    passwordInput.type = type;
    confirmPasswordInput.type = type;
});

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const firstName = firstNameInput.value.trim();
    const lastName = lastNameInput.value.trim();
    const email = emailInput.value.trim();
    const gender = genderInput.value;
    const timezone = timezoneSelect.value || detectBrowserTimeZone();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    if (
        !firstName ||
        !lastName ||
        !email ||
        !gender ||
        !password ||
        !confirmPassword
    ) {
        message.textContent = "Please fill in all fields.";
        message.style.color = "red";
        return;
    }

    if (password.length < 8) {
        message.textContent = "Password must be at least 8 characters.";
        message.style.color = "red";

        passwordInput.value = "";
        confirmPasswordInput.value = "";

        passwordInput.focus();
        return;
    }

    if (password !== confirmPassword) {
        message.textContent = "Passwords do not match.";
        message.style.color = "red";

        passwordInput.value = "";
        confirmPasswordInput.value = "";

        passwordInput.focus();
        return;
    }

    const location = {
        city: cityInput.value.trim(),
        state: detectedLocation.state,
        country: countryInput.value.trim(),
        address: detectedLocation.address,
        latitude: detectedLocation.latitude,
        longitude: detectedLocation.longitude
    };

    try {
        const response = await fetch(
            "/api/signup",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    firstName,
                    lastName,
                    email,
                    gender,
                    timezone,
                    location,
                    password
                })
            }
        );

        const data = await response.json();

        message.textContent = data.message;
        message.style.color = data.success ? "green" : "red";

        if (data.success) {
            setTimeout(() => {
                window.location.replace("/");
            }, 1500);
        }
    }
    catch (error) {
        console.error(error);

        message.textContent = "Server error.";
        message.style.color = "red";
    }
});
