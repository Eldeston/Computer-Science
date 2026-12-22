# PRACTICAL WORKSHOP Add Location Services to the Existing LoginApp

[Open Assignment on Moodle](https://lms.uca.feuc.ae/mod/assign/view.php?id=1682) · *Updated 10 Dec 2026*

---

## Deadlines
- **Opened:** Thursday, 10 December 2026, 1:00 AM
- **Due:** Sunday, 13 December 2026, 1:00 AM
- **Time remaining:** Assignment is overdue by: 9 days 16 hours

## Instructions

Geolocation API • Reverse Geocoding • Google Maps • MongoDB

**Starting point**

**Continue with the LoginApp developed in previous workshops. Do not create a new application.**

**Project structure**

Existing server.js and public/index.html, style.css and app.js.

**Main task**

Extend the existing registration/profile functionality to capture and save the user's optional location.

**Outcome**

Retrieve coordinates, convert them to a readable address, open the location in Google Maps, and save the location with the user's MongoDB record.

*Student handout | Step-by-step implementation guide*

# 1. Workshop overview

This workshop extends the LoginApp you have already developed. Keep your existing registration, login, styling, Express server and MongoDB functionality. You will add a location section to the existing registration or user-profile interface.

By the end of the workshop, you should be able to:

·         Request the user's current position when they click a button.

·         Display the returned latitude and longitude.

·         Use reverse geocoding to obtain a readable address from those coordinates.

·         Provide a link that opens the captured location in Google Maps.

·         Include the optional location information when saving/updating the user's record in MongoDB.

·         Handle denied permission or failed address lookup without preventing normal registration or login.

# 2. Where the feature fits in LoginApp

The location feature belongs to the user's registration/profile information. It is not part of password authentication.

**Existing part**

**Keep it unchanged**

**New extension**

**Registration form**

Name, email, password and existing validation

Optional Get My Location section

**Login form**

Existing email/password login

No location request required during login

**Express/MongoDB**

Existing authentication and user routes

Save optional location with the user record

**User profile (if present)**

Existing profile display/editing

Show or update saved address and map link

Recommended approach: capture location during registration, or let an already registered user add/update it in their profile. Do not ask for location every time someone logs in. A user may choose not to share it.

# 3. Understand the workflow

**Click Get My Location → Browser permission → Latitude/longitude → Reverse geocoding → Readable address → Google Maps link → Save with user record**

The browser Geolocation API returns coordinates. It does not return a street address. Reverse geocoding is a separate service request that converts coordinates into a human-readable address.

# 4. Prepare your existing LoginApp

Open the project you used in previous workshops. The structure may look similar to this:

LoginApp/  
│  
├── server.js  
└── public/  
    ├── index.html  
    ├── style.css  
    └── app.js

If your project has extra files or different filenames, keep them. The examples below assume the existing public/index.html, public/app.js and server.js. Add code to the relevant existing files; do not replace your login or registration code.

Before editing:

1.       Start MongoDB using the method you normally use.

2.       Open a terminal in the existing LoginApp folder.

3.       Run the existing server, for example: node server.js.

4.       Open the application using its localhost URL, for example http://localhost:3000.

5.       Confirm that your current registration and login still work before adding the new feature.

Geolocation normally requires a secure context: localhost is suitable for development, while a deployed application should use HTTPS. Opening index.html directly as a file is not the correct way to test this project.

# 5. Activity 1 – Add a location section to the existing registration form

Open public/index.html. Find the existing registration form. Add the following section inside that form, below the existing user details and before the existing Register/Submit button. Keep all existing input IDs and form fields.

<h3>Optional Location Details</h3>  

<button type="button" id="getLocationBtn">  
  Get My Location  
</button>  

<p id="locationStatus" aria-live="polite">  
  Location has not been selected.  
</p>  

<label for="latitude">Latitude</label>  
<input type="text" id="latitude" readonly>  

<label for="longitude">Longitude</label>  
<input type="text" id="longitude" readonly>  

<label for="address">Address</label>  
<textarea id="address" readonly></textarea>  

<a id="mapLink" href="#" target="\_blank"  
   rel="noopener noreferrer" hidden>  
  View My Location on Google Maps  
</a>

Important: Get My Location uses type="button" because it must only retrieve the location. It must not submit the registration form. Keep your existing Register button as the form's submit button.

# 6. Activity 2 – Connect to the Geolocation API

Open public/app.js. Add the following element references and variable after the relevant HTML elements have loaded. If your app.js already uses a DOMContentLoaded event, place the code inside the existing event handler.

const getLocationBtn = document.getElementById("getLocationBtn");  
const locationStatus = document.getElementById("locationStatus");  
const latitudeInput = document.getElementById("latitude");  
const longitudeInput = document.getElementById("longitude");  
const addressInput = document.getElementById("address");  
const mapLink = document.getElementById("mapLink");  

let selectedLocation = null;  

getLocationBtn.addEventListener("click", function () {  
  if (!navigator.geolocation) {  
    locationStatus.textContent =  
      "Geolocation is not supported by this browser.";  
    return;  
  }  

  locationStatus.textContent = "Requesting your location...";  

  navigator.geolocation.getCurrentPosition(  
    handleLocationSuccess,  
    handleLocationError,  
    {  
      enableHighAccuracy: true,  
      timeout: 10000,  
      maximumAge: 0  
    }  
  );  
});

Key points:

·         navigator is the browser object that provides access to geolocation.

·         navigator.geolocation accesses the Geolocation API.

·         getCurrentPosition() requests the current position once.

·         The browser controls the permission prompt. JavaScript cannot silently grant permission.

·         navigator.permissions.query(), if used, checks permission state; it does not itself request location access.

# 7. Activity 3 – Handle the coordinates

Add these callback functions in the same public/app.js file.

async function handleLocationSuccess(position) {  
  const latitude = position.coords.latitude;  
  const longitude = position.coords.longitude;  

  selectedLocation = {  
    latitude: latitude,  
    longitude: longitude,  
    address: ""  
  };  

  latitudeInput.value = latitude;  
  longitudeInput.value = longitude;  

  // Create a Google Maps link from the coordinates.  
  mapLink.href =  
    \`[https://www.google.com/maps?q=$](https://www.google.com/maps?q=$){latitude},${longitude}\`;  
  mapLink.hidden = false;  

  locationStatus.textContent =  
    "Coordinates received. Looking up the address...";  

  await getReadableAddress(latitude, longitude);  
}  

function handleLocationError(error) {  
  let message = "Unable to retrieve your location.";  

  if (error.code === 1) {  
    message = "Location permission was denied.";  
  } else if (error.code === 2) {  
    message = "Your location is unavailable.";  
  } else if (error.code === 3) {  
    message = "The request timed out. Please try again.";  
  }  

  locationStatus.textContent = message;  

  // Do not prevent registration if location is unavailable.  
}

The success callback reads position.coords.latitude and position.coords.longitude. The application stores the values in selectedLocation so they can be included when the user submits the registration form.

# 8. Activity 4 – Reverse geocoding: convert coordinates into an address

For a small classroom demonstration, this example uses the OpenStreetMap Nominatim reverse-geocoding endpoint. It receives latitude and longitude and returns address information. It is a separate web service, not part of navigator.geolocation.

async function getReadableAddress(latitude, longitude) {  
  const url =  
    \`[https://nominatim.openstreetmap.org/reverse](https://nominatim.openstreetmap.org/reverse)\` +  
    \`?format=jsonv2&lat=${encodeURIComponent(latitude)}\` +  
    \`&lon=${encodeURIComponent(longitude)}\`;  

  try {  
    const response = await fetch(url);  

    if (!response.ok) {  
      throw new Error("Address lookup failed.");  
    }  

    const data = await response.json();  
    const readableAddress =  
      data.display\_name || "Address not found";  

    addressInput.value = readableAddress;  

    if (selectedLocation) {  
      selectedLocation.address = readableAddress;  
    }  

    locationStatus.textContent =  
      "Location and address retrieved.";  
  } catch (error) {  
    console.error("Reverse geocoding error:", error);  
    addressInput.value = "";  
    locationStatus.textContent =  
      "Coordinates received, but address lookup failed.";  
  }  
}

Test this activity:

6.       Run the existing LoginApp through its local server.

7.       Open the registration page.

8.       Click Get My Location.

9.       Allow location permission when the browser asks.

10.    Check that latitude and longitude appear.

11.    Wait for the address lookup and check whether a readable address appears.

Service-use note: the public Nominatim service has a usage policy and rate limits. This example is for a low-volume classroom demonstration, not an unrestricted production integration. Do not send repeated or bulk requests. For a deployed application, select a geocoding provider, review its terms, and route requests through a suitably configured server if required by the provider. If the address service fails, keep the coordinates and map link available.

# 9. Activity 5 – Open the location in Google Maps

The code in Activity 3 creates the map link from the captured coordinates. The URL format is latitude followed by longitude.

const mapURL =  
  \`[https://www.google.com/maps?q=$](https://www.google.com/maps?q=$){latitude},${longitude}\`;  

mapLink.href = mapURL;  
mapLink.hidden = false;

When the user selects View My Location on Google Maps, Google Maps opens at the coordinates. This simple link does not require a Google Maps JavaScript API key. It opens Google Maps in a new tab; it is not an embedded map.

# 10. Activity 6 – Include location in the existing registration request

Find the existing registration submit handler in public/app.js. Do not create a second registration form or remove the existing login code. Your current registration code probably collects name, email and password and sends them to an existing Express route.

Add the location property to the same object that you already send to the server. For example, if your current code creates a registrationData object, add the location line shown below. Keep your actual existing field names and endpoint.

const registrationData = {  
  // Keep your existing registration fields:  
  name: nameInput.value,  
  email: emailInput.value,  
  password: passwordInput.value,  

  // Add this optional property:  
  location: selectedLocation  
};

The field names above are examples. Use the names and variables from your own LoginApp. If the user did not select a location, selectedLocation is null. Registration must still work.

# 11. Activity 7 – Save location with the user in MongoDB

Open server.js and find the existing registration route that inserts a new user into MongoDB. Extend that existing route to include the optional location property. Do not create a separate user collection or a duplicate registration route.

A user record can contain a location object like this:

{  
  "\_id": "...",  
  "name": "Student Name",  
  "email": "student@example.com",  
  "password": "existing password-hash field",  
  "location": {  
    "latitude": 25.2048,  
    "longitude": 55.2708,  
    "address": "Example readable address"  
  }  
}

Example of preparing the optional location on the server. Integrate this logic into your existing registration route and existing insert operation:

const incomingLocation = req.body.location;  

let location = null;  

if (  
  incomingLocation &&  
  Number.isFinite(Number(incomingLocation.latitude)) &&  
  Number.isFinite(Number(incomingLocation.longitude))  
) {  
  location = {  
    latitude: Number(incomingLocation.latitude),  
    longitude: Number(incomingLocation.longitude),  
    address:  
      typeof incomingLocation.address === "string"  
        ? incomingLocation.address  
        : ""  
  };  
}  

// Add location to the user object that your existing  
// registration route inserts into MongoDB.  
const newUser = {  
  // Keep your existing fields and password-hashing logic.  
  name: req.body.name,  
  email: req.body.email,  
  password: hashedPassword,  
  location: location  
};  

// Keep your existing collection and insert operation.  
await usersCollection.insertOne(newUser);

Integration reminders: usersCollection and hashedPassword are illustrative names. Replace them with the collection variable and hashed-password variable already used in your project. Keep your existing password hashing and validation. Never store a plain-text password. Validate coordinates on the server; do not assume browser-submitted data is trustworthy.

If your application already has a profile-update route, you can alternatively let logged-in users add or update their location there. In that case, use the authenticated user's ID from your existing session/token and update only that user's record. Do not trust a user ID supplied freely by the browser.

# 12. Login behaviour – what should happen?

The location request should not run automatically when the user logs in. Login should continue to authenticate the user's existing credentials. After successful login, if your application has a profile/dashboard screen, you may display the saved address and a Google Maps link there.

·         Registration: user may choose to capture and save a location.

·         Login: authenticate using the existing login process; do not require location.

·         Profile: allow the user to view, update or remove their saved location if that feature is part of your application.

# 13. Test the complete LoginApp extension

**Test**

**Expected result**

**Location permission allowed**

Click Get My Location and allow permission. Coordinates and, if the service responds, the address should appear.

**Map link**

Select View My Location on Google Maps. The map should open at the captured coordinates.

**Registration with location**

Submit the existing registration form. Check that the new user record includes the location object.

**Registration without location**

Deny permission or do not select a location. Registration should still complete.

**Reverse-geocoding failure**

If the address service fails, coordinates and the map link should remain usable.

**Existing login**

Log in with an existing account. The original login functionality should still work.

**Mobile browser**

Test on a mobile device over HTTPS and check the browser's location permission prompt.

# 14. Troubleshooting

**Browser does not ask for location permission** Use localhost or HTTPS. Check the browser's site permission settings; permission may already have been granted or denied.

**Get My Location submits the form** Check that its button has type="button" and is not the form submit button.

**Coordinates do not appear** Check the browser console, element IDs, event listener, and whether navigator.geolocation is available.

**Coordinates appear but address does not** The reverse-geocoding service may be unavailable, rate-limited, or may not return an address. Keep the coordinates and show a useful message.

**Google Maps shows an unexpected location** Check that the URL uses latitude first and longitude second.

**MongoDB record has no location** Inspect the registration request in Developer Tools > Network, check req.body, JSON middleware, and the existing insert operation.

**Existing login stops working** Compare your changes with the original login handler. Do not replace existing login code or load app.js twice.

# 15. Privacy and security

·         Location is optional. A user must be able to register and log in without sharing it.

·         Explain why location is requested and only request it after the user clicks the button.

·         Do not request location automatically every time the login page opens.

·         Do not collect location continuously for this workshop.

·         Do not expose one user's precise location to other users.

·         Protect saved location using the same authentication and access controls as other profile information.

·         Do not put API keys, passwords or other secrets in client-side JavaScript.

·         Do not store plain-text passwords. Keep the existing password-hashing process unchanged.

# 16. Student practical tasks

Extend your existing LoginApp. Do not create a new project.

12.    Add an optional location section to the existing registration form.

13.    Add a Get My Location button that retrieves the user's current coordinates.

14.    Display latitude and longitude in the form.

15.    Use reverse geocoding to display a readable address.

16.    Add a View My Location on Google Maps link.

17.    Include the optional location object in the existing registration request.

18.    Extend the existing MongoDB user insert/update logic to save the location.

19.    Demonstrate that registration still works when location permission is denied.

20.    Demonstrate that the existing login functionality still works.

# 17. Check your understanding

21.    Which browser object provides access to geolocation?

22.    Which method requests the current position once?

23.    Does navigator.permissions.query() request access or check permission state?

24.    Does the Geolocation API return a readable street address?

25.    What is reverse geocoding?

26.    Why can a Google Maps URL show a location using coordinates without an embedded Maps API key?

27.    Why should location be optional during registration?

28.    Why should the location be saved with the user record rather than the password?

29.    When might the existing registration route need to be changed?

30.    What should happen if location permission is denied or the address service is unavailable?

# 18. Key concepts recap

**Concept**

**Purpose**

**navigator.geolocation**

Browser interface for accessing geolocation.

**getCurrentPosition()**

Requests one current position.

**Reverse geocoding**

Converts coordinates into a readable address using a separate service.

**Google Maps URL**

Opens Google Maps at the supplied coordinates.

**MongoDB user record**

Stores the optional location with the user's registration/profile information.

**Optional permission**

Keeps registration and login usable when location is not shared.

**Workshop outcome**

*You have extended your existing LoginApp with optional location capture, address lookup and Google Maps access while keeping its original registration and login functionality.*

- ![LoginApp Location Registration Page.png](https://lms.uca.feuc.ae/theme/image.php/boost/core/1788794393/f/image "LoginApp Location Registration Page.png") [LoginApp Location Registration Page.png](https://lms.uca.feuc.ae/pluginfile.php/3653/mod_assign/introattachment/0/LoginApp%20Location%20Registration%20Page.png?forcedownload=1)

    5 December 2026, 2:46 AM
