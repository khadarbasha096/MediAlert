// SMART MEDICINE ALERT SYSTEM

// 1. LOAD SAVED DATA
let medicines = JSON.parse(localStorage.getItem("medicines")) || [];
let history = JSON.parse(localStorage.getItem("medicineHistory")) || [];

let notifiedReminders = new Set();

const form = document.getElementById("medicineForm");

// 2. ACCOUNT SYSTEM
const authPage = document.getElementById("authPage");
const mainApp = document.getElementById("mainApp");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const loginBox = document.getElementById("loginBox");
const signupBox = document.getElementById("signupBox");

const showSignup = document.getElementById("showSignup");
const showLogin = document.getElementById("showLogin");
const logoutBtn = document.getElementById("logoutBtn");

function showMainApp() {
    authPage.style.display = "none";
    mainApp.style.display = "block";

    displayMedicines();
    displayHistory();
    updateDashboard();
}

function showAuthPage() {
    mainApp.style.display = "none";
    authPage.style.display = "block";
}

// SHOW SIGNUP
if (showSignup) {
    showSignup.addEventListener("click", function(event) {
        event.preventDefault();
        loginBox.style.display = "none";
        signupBox.style.display = "block";
    });
}

// SHOW LOGIN
if (showLogin) {
    showLogin.addEventListener("click", function(event) {
        event.preventDefault();
        signupBox.style.display = "none";
        loginBox.style.display = "block";
    });
}

// CREATE ACCOUNT
if (signupForm) {
    signupForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("signupName").value.trim();
        const email = document.getElementById("signupEmail").value.trim().toLowerCase();
        const password = document.getElementById("signupPassword").value;

        let users = JSON.parse(localStorage.getItem("users")) || [];

        if (!name || !email || !password) {
            alert("Please fill all details.");
            return;
        }

        if (password.length < 6) {
            alert("Password must be at least 6 characters.");
            return;
        }

        const existingUser = users.find(user => user.email === email);

        if (existingUser) {
            alert("Account already exists. Please Login.");
            return;
        }

        users.push({
            name: name,
            email: email,
            password: password
        });

        localStorage.setItem("users", JSON.stringify(users));
        localStorage.setItem("loggedInUser", email);

        signupForm.reset();

        alert("Account created successfully!");

        showMainApp();
    });
}

// LOGIN ACCOUNT
if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;

        let users = JSON.parse(localStorage.getItem("users")) || [];

        const user = users.find(function(item) {
            return item.email === email && item.password === password;
        });

        if (!user) {
            alert("Invalid Email or Password.");
            return;
        }

        localStorage.setItem("loggedInUser", email);

        loginForm.reset();

        alert("Login successful!");

        showMainApp();
    });
}

// LOGOUT
if (logoutBtn) {
    logoutBtn.addEventListener("click", function() {
        localStorage.removeItem("loggedInUser");
        showAuthPage();
        alert("Logged out successfully!");
    });
}

// CHECK LOGIN STATUS
const loggedInUser = localStorage.getItem("loggedInUser");

if (loggedInUser) {
    const users = JSON.parse(localStorage.getItem("users")) || [];

    if (users.some(user => user.email === loggedInUser)) {
        showMainApp();
    } else {
        localStorage.removeItem("loggedInUser");
        showAuthPage();
    }
} else {
    showAuthPage();
}

// 3. SAVE DATA
function saveData() {
    localStorage.setItem("medicines", JSON.stringify(medicines));
    localStorage.setItem("medicineHistory", JSON.stringify(history));
}

// 4. DASHBOARD
function updateDashboard() {
    const total = document.getElementById("totalMedicines");
    const reminders = document.getElementById("totalReminders");
    const taken = document.getElementById("totalTaken");

    if (total) total.textContent = medicines.length;
    if (reminders) reminders.textContent = medicines.length;

    if (taken) {
        const today = new Date().toLocaleDateString();

        taken.textContent = history.filter(item =>
            item.status === "Taken" && item.date === today
        ).length;
    }
}

// 5. DISPLAY MEDICINES
function displayMedicines() {
    const list = document.getElementById("medicineList");

    if (!list) return;

    list.innerHTML = "";

    if (medicines.length === 0) {
        list.textContent = "No medicines added yet.";
        updateDashboard();
        return;
    }

    medicines.forEach((medicine, index) => {
        const item = document.createElement("div");
        item.className = "medicine-item";

        const name = document.createElement("h3");
        name.textContent = medicine.name;

        const dosage = document.createElement("p");
        dosage.textContent = "Dosage: " + medicine.dosage;

        const time = document.createElement("p");
        time.textContent = "Reminder: " + medicine.time;

        const takenButton = document.createElement("button");
        takenButton.textContent = "Mark as Taken";
        takenButton.onclick = function() {
            markTaken(index);
        };

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.onclick = function() {
            deleteMedicine(index);
        };

        item.append(name, dosage, time, takenButton, deleteButton);
        list.appendChild(item);
    });

    updateDashboard();
}

// 6. ADD MEDICINE
if (form) {
    form.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("medicineName").value.trim();
        const dosage = document.getElementById("dosage").value.trim();
        const time = document.getElementById("medicineTime").value;

        if (!name || !dosage || !time) {
            alert("Please fill all details.");
            return;
        }

        medicines.push({
            name: name,
            dosage: dosage,
            time: time
        });

        saveData();
        displayMedicines();
        form.reset();

        alert("Medicine added successfully!");
    });
}

// 7. MARK AS TAKEN
function markTaken(index) {
    const medicine = medicines[index];

    if (!medicine) return;

    const today = new Date().toLocaleDateString();

    history.push({
        name: medicine.name,
        status: "Taken",
        date: today
    });

    saveData();
    displayHistory();
    updateDashboard();

    alert(medicine.name + " marked as Taken!");
}

// 8. DELETE MEDICINE
function deleteMedicine(index) {
    if (confirm("Do you want to delete this medicine?")) {
        medicines.splice(index, 1);
        saveData();
        displayMedicines();
    }
}

// 9. MEDICINE HISTORY
function displayHistory() {
    const historyList = document.getElementById("medicineHistory");

    if (!historyList) return;

    historyList.innerHTML = "";

    if (history.length === 0) {
        historyList.textContent = "No history available.";
        return;
    }

    history.forEach(function(item) {
        const entry = document.createElement("p");

        entry.textContent =
            item.name + " - " +
            item.status + " - " +
            item.date;

        historyList.appendChild(entry);
    });
}

// 10. MISSED MEDICINE CHECK

function checkMissedMedicines() {

    const now = new Date();

    const currentMinutes =
        now.getHours() * 60 + now.getMinutes();

    const today = now.toLocaleDateString();

    medicines.forEach(function(medicine) {

        const alreadyTaken = history.some(item =>
            item.name === medicine.name &&
            item.date === today &&
            item.status === "Taken"
        );

        const alreadyMissed = history.some(item =>
            item.name === medicine.name &&
            item.date === today &&
            item.status === "Missed"
        );

        const parts = medicine.time.split(":");

        const medicineMinutes =
            Number(parts[0]) * 60 + Number(parts[1]);

        if (
            currentMinutes - medicineMinutes >= 15 &&
            !alreadyTaken &&
            !alreadyMissed
        ) {

            history.push({
                name: medicine.name,
                status: "Missed",
                date: today
            });

            saveData();
            displayHistory();
            updateDashboard();
        }
    });
}

// 11. ENABLE NOTIFICATIONS

async function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) {
        throw new Error("Service Worker is not supported.");
    }

    await navigator.serviceWorker.register("./sw.js");

    return await navigator.serviceWorker.ready;
}

const notificationButton = document.createElement("button");

notificationButton.textContent = "Enable Notifications";
notificationButton.style.padding = "12px";
notificationButton.style.margin = "15px";
notificationButton.style.backgroundColor = "#2878d0";
notificationButton.style.color = "white";
notificationButton.style.border = "none";
notificationButton.style.borderRadius = "6px";

document.body.appendChild(notificationButton);

notificationButton.addEventListener("click", async function() {
    try {
        if (!("Notification" in window)) {
            alert("Notifications are not supported.");
            return;
        }

        const permission = await Notification.requestPermission();

        if (permission !== "granted") {
            alert("Please allow notifications.");
            return;
        }

        const registration = await registerServiceWorker();

await registration.showNotification("MediAlert Test", {
    body: "Mobile notification is working!"
});

alert("Notifications enabled successfully!");

    } catch (error) {
        console.error(error);
        alert("Notification setup failed.");
    }
});


// 12. CHECK MEDICINE REMINDERS

async function checkMedicineReminders() {
if (
    medicine.time <= currentTime &&
    !notifiedReminders.has(key) &&
    !history.some(item =>
        item.name === medicine.name &&
        item.date === today &&
        item.status === "Taken"
    ) &&
    !history.some(item =>
        item.name === medicine.name &&
        item.date === today &&
        item.status === "Missed"
    )
) {
        return;
    }

    try {
        const registration = await navigator.serviceWorker.ready;

        const now = new Date();

        const currentTime =
            String(now.getHours()).padStart(2, "0") + ":" +
            String(now.getMinutes()).padStart(2, "0");

        const today = now.toLocaleDateString();

        for (const medicine of medicines) {

            const key =
                medicine.name + "-" + today + "-" + medicine.time;

            if (
                medicine.time === currentTime &&
                !notifiedReminders.has(key)
            ) {

                notifiedReminders.add(key);

                try {
                    await registration.showNotification(
                        "Medicine Reminder",
                        {
                            body: "Time for your scheduled medicine: " +
                                medicine.name,
                            tag: key
                        }
                    );
                } catch (error) {
                    notifiedReminders.delete(key);
                    console.error(error);
                }
            }
        }

    } catch (error) {
        console.error("Reminder error:", error);
    }
}
// 13. START APPLICATION
function startApplication() {
    displayMedicines();
    displayHistory();
    updateDashboard();
    checkMissedMedicines();
}

startApplication();

setInterval(checkMedicineReminders, 10000);
setInterval(checkMissedMedicines, 60000);

function showMessage() {
    alert("Welcome to Smart Medicine Alert System!");
}
