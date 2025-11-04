import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import {
  getDatabase,
  ref,
  push,
  set,
  get,
  query,
  orderByChild,
  equalTo,
  remove,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyA_9TvFRZOQH42gBhQwSrTUCx1BcZpnwBc",
  authDomain: "hospital-management-49cc8.firebaseapp.com",
  projectId: "hospital-management-49cc8",
  storageBucket: "hospital-management-49cc8.firebasestorage.app",
  messagingSenderId: "664830042167",
  appId: "1:664830042167:web:525082e77d0f19d98c5fb2",
  measurementId: "G-7RLQF40WL7",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);
let currentUser = null;

const state = {
  currentPage: "home",
  user: null,
};

const doctors = [
  {
    id: 1,
    name: "Dr. Mehmood Alam",
    specialty: "Cardiology",
    image: "./images/male.png",
  },
  {
    id: 2,
    name: "Dr. Hina Ali",
    specialty: "Neurology",
    image: "./images/lady.png",
  },
  {
    id: 3,
    name: "Dr. Shazia Mansoor",
    specialty: "Pediatrics",
    image: "./images/lady.png",
  },
  {
    id: 4,
    name: "Dr. Muslim Shiekh",
    specialty: "Orthopedics",
    image: "./images/male.png",
  },
  {
    id: 5,
    name: "Dr. Kamran Jamal",
    specialty: "Dermatology",
    image: "./images/male.png",
  },
  {
    id: 6,
    name: "Dr. Qurat Ul Ain",
    specialty: "General Practice",
    image: "./images/lady.png",
  },
];

window.addEventListener("DOMContentLoaded", () => {
  setupAuthListener();
  setupEventListeners();
  showPage("home");
});

function setupAuthListener() {
  onAuthStateChanged(auth, (user) => {
    currentUser = user;
    state.user = user;
    updateNavigation();
    if (
      state.currentPage === "myAppointments" ||
      state.currentPage === "booking"
    ) {
      if (!user) {
        showPage("login");
      } else {
        showPage(state.currentPage);
      }
    }
  });
}

function setupEventListeners() {
  document
    .getElementById("navHome")
    .addEventListener("click", () => showPage("home"));
  document
    .getElementById("navAbout")
    .addEventListener("click", () => scrollToSection("about"));
  document
    .getElementById("navServices")
    .addEventListener("click", () => scrollToSection("services"));
  document
    .getElementById("navBooking")
    .addEventListener("click", () => showPage("booking"));
  document
    .getElementById("navMyAppointments")
    .addEventListener("click", () => showPage("myAppointments"));
  document
    .getElementById("navLogin")
    .addEventListener("click", () => showPage("login"));
  document
    .getElementById("navSignup")
    .addEventListener("click", () => showPage("signup"));
  document.getElementById("navLogout").addEventListener("click", handleLogout);

  document
    .getElementById("signupForm")
    .addEventListener("submit", handleSignup);
  document.getElementById("loginForm").addEventListener("submit", handleLogin);
  document
    .getElementById("bookingForm")
    .addEventListener("submit", handleBooking);

  document
    .getElementById("showLogin")
    .addEventListener("click", () => showPage("login"));
  document
    .getElementById("showSignup")
    .addEventListener("click", () => showPage("signup"));
}

function showPage(page) {
  state.currentPage = page;

  document.querySelectorAll(".page").forEach((p) => p.classList.add("hidden"));

  const pageElement = document.getElementById(page + "Page");
  if (pageElement) {
    pageElement.classList.remove("hidden");
  }

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.remove("text-blue-600", "font-semibold");
    link.classList.add("text-gray-700");
  });

  if (page === "myAppointments" && currentUser) {
    loadAppointments();
  }
}

function scrollToSection(sectionId) {
  showPage("home");
  setTimeout(() => {
    document.getElementById(sectionId).scrollIntoView({ behavior: "smooth" });
  }, 100);
}

function updateNavigation() {
  const authLinks = document.getElementById("authLinks");
  const userLinks = document.getElementById("userLinks");
  const userEmail = document.getElementById("userEmail");
  const cta = document.getElementById("cta");
  const mobileNavLogin = document.getElementById("mobileNavLogin");

  if (currentUser) {
    authLinks.classList.add("hidden");
    userLinks.classList.remove("hidden");
    userEmail.textContent = currentUser.email;
    cta.classList.add("hidden");
    mobileNavLogin.innerHTML = "Logout";
    mobileNavLogin.classList.add("text-red-500");
  } else {
    authLinks.classList.remove("hidden");
    userLinks.classList.add("hidden");
    mobileNavLogin.innerHTML = "Login";
  }
}

async function handleSignup(e) {
  e.preventDefault();
  const email = document.getElementById("signupEmail").value;
  const password = document.getElementById("signupPassword").value;
  const confirmPassword = document.getElementById(
    "signupConfirmPassword"
  ).value;
  const errorDiv = document.getElementById("signupError");

  if (password !== confirmPassword) {
    errorDiv.textContent = "Passwords do not match";
    errorDiv.classList.remove("hidden");
    return;
  }

  try {
    await createUserWithEmailAndPassword(auth, email, password);
    showNotification("Account created successfully!", "success");
    showPage("home");
    document.getElementById("signupForm").reset();
  } catch (error) {
    errorDiv.textContent = error.message;
    errorDiv.classList.remove("hidden");
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;
  const errorDiv = document.getElementById("loginError");

  try {
    await signInWithEmailAndPassword(auth, email, password);
    showNotification("Logged in successfully!", "success");
    showPage("home");
    document.getElementById("loginForm").reset();
  } catch (error) {
    errorDiv.textContent = error.message;
    errorDiv.classList.remove("hidden");
  }
}

async function handleLogout() {
  try {
    await signOut(auth);
    showNotification("Logged out successfully!", "success");
    showPage("home");
  } catch (error) {
    showNotification("Error logging out", "error");
  }
}

async function handleBooking(e) {
  e.preventDefault();

  if (!currentUser) {
    showNotification("Please login to book an appointment", "error");
    showPage("login");
    return;
  }

  const formData = {
    patientName: document.getElementById("patientName").value,
    doctorId: document.getElementById("doctorSelect").value,
    doctorName: doctors.find(
      (d) => d.id == document.getElementById("doctorSelect").value
    ).name,
    date: document.getElementById("appointmentDate").value,
    time: document.getElementById("appointmentTime").value,
    reason: document.getElementById("reason").value,
    userId: currentUser.uid,
    userEmail: currentUser.email,
    createdAt: serverTimestamp(),
  };

  try {
    const appointmentsRef = ref(db, "appointments");
    const newAppointmentRef = push(appointmentsRef);
    await set(newAppointmentRef, formData);

    showNotification("Appointment booked successfully!", "success");
    document.getElementById("bookingForm").reset();
    showPage("myAppointments");
  } catch (error) {
    showNotification("Error booking appointment: " + error.message, "error");
  }
}

async function loadAppointments() {
  if (!currentUser) return;

  const appointmentsList = document.getElementById("appointmentsList");
  appointmentsList.innerHTML =
    '<div class="text-center py-8"><div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>';

  try {
    const appointmentsRef = ref(db, "appointments");
    const snapshot = await get(appointmentsRef);

    if (!snapshot.exists()) {
      appointmentsList.innerHTML = `
                        <div class="text-center py-12">
                            <p class="text-gray-500 text-lg mb-4">No appointments yet</p>
                            <button onclick="window.showPage('booking')" class="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition">
                                Book Your First Appointment
                            </button>
                        </div>
                    `;
      return;
    }

    let html = '<div class="grid gap-4">';
    let hasAppointments = false;

    snapshot.forEach((childSnapshot) => {
      const apt = childSnapshot.val();
      if (apt.userId === currentUser.uid) {
        hasAppointments = true;
        const appointmentId = childSnapshot.key;

        html += `
                            <div class="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
                                <div class="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 class="text-xl font-bold text-gray-800">${apt.doctorName}</h3>
                                        <p class="text-gray-600">${apt.patientName}</p>
                                    </div>
                                </div>
                                <div class="space-y-2 mb-4">
                                    <p class="text-gray-700"><span class="font-semibold">Date:</span> ${apt.date}</p>
                                    <p class="text-gray-700"><span class="font-semibold">Time:</span> ${apt.time}</p>
                                    <p class="text-gray-700"><span class="font-semibold">Reason:</span> ${apt.reason}</p>
                                </div>
                                <div class="flex gap-2">
                                    <button onclick="window.deleteAppointment('${appointmentId}')" class="flex-1 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition">
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        `;
      }
    });

    if (!hasAppointments) {
      appointmentsList.innerHTML = `
                        <div class="text-center py-12">
                            <p class="text-gray-500 text-lg mb-4">No appointments yet</p>
                            <button onclick="window.showPage('booking')" class="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition">
                                Book Your First Appointment
                            </button>
                        </div>
                    `;
      return;
    }

    html += "</div>";
    appointmentsList.innerHTML = html;
  } catch (error) {
    appointmentsList.innerHTML = `<div class="text-center text-red-600 py-8">Error loading appointments: ${error.message}</div>`;
  }
}

// Delete appointment
window.deleteAppointment = async function (appointmentId) {
  try {
    const appointmentRef = ref(db, `appointments/${appointmentId}`);
    await remove(appointmentRef);
    showNotification("Appointment cancelled successfully", "success");
    loadAppointments();
  } catch (error) {
    showNotification("Error cancelling appointment", "error");
  }
};

// Show notification
function showNotification(message, type) {
  const notification = document.createElement("div");
  const bgColor = type === "success" ? "bg-green-500" : "bg-red-500";
  notification.className = `fixed top-4 right-4 ${bgColor} text-white px-6 py-4 rounded-lg shadow-lg z-50 transform transition-all duration-300`;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.opacity = "0";
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

//this part
// Expose functions to window
window.showPage = showPage;
window.scrollToSection = scrollToSection;

document.addEventListener("DOMContentLoaded", function () {
  const menuButton = document.getElementById("mobile-menu-button");
  const mobileMenu = document.getElementById("mobile-menu");

  menuButton.addEventListener("click", function () {
    mobileMenu.classList.toggle("hidden");
  });
});
