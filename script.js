/* =====================================
   MEDIALERT - SMART MEDICINE ALERT
   Complete JavaScript
===================================== */

// 1. GET HTML ELEMENTS

const authPage = document.getElementById("authPage");
const mainApp = document.getElementById("mainApp");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const loginBox = document.getElementById("loginBox");
const signupBox = document.getElementById("signupBox");

const showSignup = document.getElementById("showSignup");
const showLogin = document.getElementById("showLogin");

const logoutBtn = document.getElementById("logoutBtn");

const medicineForm = document.getElementById("medicineForm");
const medicineName = document.getElementById("medicineName");
const dosage = document.getElementById("dosage");
const medicineTime = document.getElementById("medicineTime");

const medicineList = document.getElementById("medicineList");
const medicineHistory = document.getElementById("medicineHistory");

const totalMedicines = document.getElementById("totalMedicines");
const totalReminders = document.getElementById("totalReminders");
const totalTaken = document.getElementById("totalTaken");


// 2. LOAD SAVED DATA

let medicines = JSON.parse(
    localStorage.getItem("medicines") || "[]"
);

let history = JSON.parse(
    localStorage.getItem("medicineHistory") || "[]"
);

let notifiedReminders = new Set(
    JSON.parse(localStorage.getItem("notifiedReminders") || "[]")
);

let users = JSON.parse(
    localStorage.getItem("mediAlertUsers") || "[]"
);


// 3. SAVE DATA

function saveData() {
    localStorage.setItem("medicines", JSON.stringify(medicines));

    localStorage.setItem("medicineHistory", JSON.stringify(history));

    localStorage.setItem(
        "notifiedReminders",
        JSON.stringify([...notifiedReminders])
    );
}


// 4. LOGIN AND SIGNUP PAGE

showSignup.addEventListener("click", function(event) {
    event.preventDefault();

    loginBox.style.display = "none";
    signupBox.style.display = "block";
});

showLogin.addEventListener("click", function(event) {
    event.preventDefault();

    signupBox.style.display = "none";
    loginBox.style.display = "block";
});


// 5. CREATE ACCOUNT

signupForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("signupName").value.trim();

    const email = document.getElementById("signupEmail").value.trim().toLowerCase();

    const password = document.getElementById("signupPassword").value;

    if (users.some(user => user.email === email)) {
        alert("This email is already registered.");
        return;
    }

    users.push({
        name: name,
        email: email,
        password: password
    });

    localStorage.setItem("mediAlertUsers", JSON.stringify(users));

    alert("Account created successfully! Please login.");

    signupForm.reset();

    signupBox.style.display = "none";
    loginBox.style.display = "block";
});


// 6. LOGIN

loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();

    const password = document.getElementById("loginPassword").value;

    const user = users.find(function(item) {
        return item.email === email && item.password === password;
    });

    if (!user) {
        alert("Invalid email or password.");
        return;
    }

    localStorage.setItem("loggedInUser", JSON.stringify({
        name: user.name,
        email: user.email
    }));

    loginForm.reset();

    startApplication();
});


// 7. SERVICE WORKER REGISTRATION

async function registerServiceWorker() {

    if (!("serviceWorker" in navigator)) {
        throw new Error("Service Worker is not supported.");
    }

    const registration = await navigator.serviceWorker.register("./sw.js");

    await navigator.serviceWorker.ready;

    return registration;
}


// 8. START APPLICATION

let reminderInterval = null;

async function startApplication() {

    const savedUser = localStorage.getItem("loggedInUser");

    if (!savedUser) {
        authPage.style.display = "flex";
        mainApp.style.display = "none";
        return;
    }

    authPage.style.display = "none";
    mainApp.style.display = "block";

    displayMedicines();
    displayHistory();
    updateDashboard();

    checkMedicineReminders();
    checkMissedMedicines();

    try {
        await registerServiceWorker();
    } catch (error) {
        console.error("Service Worker error:", error);
    }

    if (reminderInterval) {
        clearInterval(reminderInterval);
    }

    reminderInterval = setInterval(function() {

        if (localStorage.getItem("loggedInUser")) {
            checkMedicineReminders();
            checkMissedMedicines();
        }

    }, 10000);
}


// 9. LOGOUT

logoutBtn.addEventListener("click", function() {

    localStorage.removeItem("loggedInUser");

    if (reminderInterval) {
        clearInterval(reminderInterval);
        reminderInterval = null;
    }

    authPage.style.display = "flex";
    mainApp.style.display = "none";

    alert("You have logged out successfully.");
});


// 10. ADD NEW MEDICINE

medicineForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = medicineName.value.trim();
    const dose = dosage.value.trim();
    const time = medicineTime.value;

    if (!name || !dose || !time) {
        alert("Please fill all medicine details.");
        return;
    }

    medicines.push({
        id: Date.now(),
        name: name,
        dosage: dose,
        time: time
    });

    saveData();

    medicineForm.reset();

    displayMedicines();
    updateDashboard();

    checkMedicineReminders();
    checkMissedMedicines();

    alert("Medicine saved successfully!");
});


// 11. DISPLAY MEDICINES

function displayMedicines() {

    medicineList.innerHTML = "";

    if (medicines.length === 0) {
        medicineList.textContent = "No medicines added yet.";
        return;
    }

    medicines.forEach(function(medicine, index) {

        const card = document.createElement("div");
        card.className = "card";

        const name = document.createElement("h3");
        name.textContent = medicine.name;

        const dose = document.createElement("p");
        dose.textContent = "Dosage: " + medicine.dosage;

        const time = document.createElement("p");
        time.textContent = "Reminder Time: " + medicine.time;

        const takenButton = document.createElement("button");
        takenButton.textContent = "Mark as Taken";

        takenButton.addEventListener("click", function() {
            markTaken(index);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteMedicine(index);
        });

        card.appendChild(name);
        card.appendChild(dose);
        card.appendChild(time);
        card.appendChild(takenButton);
        card.appendChild(deleteButton);

        medicineList.appendChild(card);
    });
}


// 12. MARK MEDICINE AS TAKEN

function markTaken(index) {

    const medicine = medicines[index];

    if (!medicine) return;

    const today = new Date().toLocaleDateString();

    const alreadyTaken = history.some(function(item) {

        return item.id === medicine.id &&
               item.date === today &&
               item.status === "Taken";

    });

    if (alreadyTaken) {
        alert("This medicine is already marked as Taken today.");
        return;
    }

    history.push({
        id: medicine.id,
        name: medicine.name,
        dosage: medicine.dosage,
        time: medicine.time,
        status: "Taken",
        date: today
    });

    saveData();

    displayHistory();
    updateDashboard();

    alert("Medicine marked as Taken!");
}


// 13. DELETE MEDICINE

function deleteMedicine(index) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this medicine?"
    );

    if (!confirmDelete) return;

    medicines.splice(index, 1);

    saveData();

    displayMedicines();
    updateDashboard();
}


// 14. DISPLAY HISTORY

function displayHistory() {

    medicineHistory.innerHTML = "";

    if (history.length === 0) {
        medicineHistory.textContent = "No history available.";
        return;
    }

    history.slice().reverse().forEach(function(item) {

        const record = document.createElement("div");
        record.className = "card";

        const name = document.createElement("h3");
        name.textContent = item.name;

        const status = document.createElement("p");
        status.textContent = "Status: " + item.status;

        const date = document.createElement("p");
        date.textContent = "Date: " + item.date;

        record.appendChild(name);
        record.appendChild(status);
        record.appendChild(date);

        medicineHistory.appendChild(record);
    });
}


// 15. UPDATE DASHBOARD

function updateDashboard() {

    const today = new Date().toLocaleDateString();

    const todayHistory = history.filter(function(item) {
        return item.date === today;
    });

    const takenCount = todayHistory.filter(function(item) {
        return item.status === "Taken";
    }).length;

    totalMedicines.textContent = medicines.length;

    totalReminders.textContent = medicines.length;

    totalTaken.textContent = takenCount;
}


// 16. CREATE NOTIFICATION BUTTON

const notificationButton = document.createElement("button");

notificationButton.textContent = "Enable Notifications";

notificationButton.style.padding = "12px";
notificationButton.style.margin = "15px";
notificationButton.style.backgroundColor = "#2878d0";
notificationButton.style.color = "white";
notificationButton.style.border = "none";
notificationButton.style.borderRadius = "6px";

document.querySelector("header").appendChild(notificationButton);


// 17. ENABLE NOTIFICATIONS

notificationButton.addEventListener("click", async function() {

    if (!("Notification" in window)) {
        alert("Notifications are not supported in this browser.");
        return;
    }

    try {

        const permission = await Notification.requestPermission();

        if (permission !== "granted") {
            alert("Please allow notifications in browser settings.");
            return;
        }

        const registration = await registerServiceWorker();

        await registration.showNotification("MediAlert Test", {
            body: "Notifications are enabled successfully!",
            icon: "./icon.png",
            tag: "medialert-test"
        });

        notificationButton.textContent = "Notifications Enabled";

        alert("Notifications enabled successfully!");

        checkMedicineReminders();

    } catch (error) {

        console.error("Notification error:", error);

        alert("Notification setup failed. Please check browser permissions.");

    }
});


// 18. CHECK MEDICINE REMINDERS

async function checkMedicineReminders() {

    if (
        !("Notification" in window) ||
        Notification.permission !== "granted"
    ) {
        return;
    }

    try {

        const registration = await navigator.serviceWorker.ready;

        const now = new Date();

        const today = now.toLocaleDateString();

        const currentMinutes =
            now.getHours() * 60 + now.getMinutes();

        for (const medicine of medicines) {

            const parts = medicine.time.split(":");

            const medicineMinutes =
                Number(parts[0]) * 60 + Number(parts[1]);

            const difference = currentMinutes - medicineMinutes;

            const key =
                medicine.id + "-" + today + "-" + medicine.time;

            const alreadyHandled = history.some(function(item) {

                return item.id === medicine.id &&
                       item.date === today &&
                       (item.status === "Taken" || item.status === "Missed");

            });

            if (
                difference >= 0 &&
                difference <= 15 &&
                !notifiedReminders.has(key) &&
                !alreadyHandled
            ) {

                await registration.showNotification(
                    "Medicine Reminder",
                    {
                        body: "Time for your medicine: " + medicine.name,
                        tag: key,
                        requireInteraction: true
                    }
                );

                notifiedReminders.add(key);

                saveData();
            }
        }

    } catch (error) {

        console.error("Reminder error:", error);

    }
}


// 19. CHECK MISSED MEDICINES

function checkMissedMedicines() {

    const now = new Date();

    const today = now.toLocaleDateString();

    const currentMinutes =
        now.getHours() * 60 + now.getMinutes();

    let changed = false;

    medicines.forEach(function(medicine) {

        const parts = medicine.time.split(":");

        const medicineMinutes =
            Number(parts[0]) * 60 + Number(parts[1]);

        const difference = currentMinutes - medicineMinutes;

        const alreadyHandled = history.some(function(item) {

            return item.id === medicine.id &&
                   item.date === today &&
                   (item.status === "Taken" || item.status === "Missed");

        });

        if (difference > 15 && !alreadyHandled) {

            history.push({
                id: medicine.id,
                name: medicine.name,
                dosage: medicine.dosage,
                time: medicine.time,
                status: "Missed",
                date: today
            });

            changed = true;
        }
    });

    if (changed) {

        saveData();

        displayHistory();

        updateDashboard();

    }
}


// 20. START APPLICATION

startApplication();


// 21. WELCOME MESSAGE

function showMessage() {

    alert("Welcome to Smart Medicine Alert System!");

}
