// ================= FIREBASE IMPORTS =================
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged } 
from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc } 
from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// ================= FIREBASE CONFIG =================
const firebaseConfig = {
  apiKey: "AIzaSyAiHswkKbGFhjJLduPmY_GNJ8vjIxWgB5I",
  authDomain: "lost-found-2.firebaseapp.com",
  projectId: "lost-found-2",
  storageBucket: "lost-found-2.firebasestorage.app",
  messagingSenderId: "570564940263",
  appId: "1:570564940263:web:d8997729126dbe5cfced42"
};

// ================= INIT =================
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// 🔐 AUTH STATE LISTENER (VERY IMPORTANT)
onAuthStateChanged(auth, (user) => {
  if (user) {
    console.log("Logged in:", user.uid);
    loadItems();   // refresh items with correct user
  } else {
    console.log("User logged out");
  }
});

// ================= AUTH =================
window.register = async function () {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  await createUserWithEmailAndPassword(auth, email, password);
  alert("Registered successfully");
};

window.login = async function () {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  await signInWithEmailAndPassword(auth, email, password);
  window.location.href = "dashboard.html";
};

// ================= POST ITEM =================
window.postItem = async function () {
  const user = auth.currentUser;
  if (!user) {
    alert("Please login first");
    return;
  }

  const name = document.getElementById("name").value;
  const phone = document.getElementById("phone").value;
  const item = document.getElementById("item").value;
  const type = document.getElementById("type").value;
  const location = document.getElementById("location").value;

  await addDoc(collection(db, "items"), {
    name,
    phone,
    item,
    type,
    location,
    userId: user.uid,   // 🔥 THIS IS THE KEY
    createdAt: new Date()
  });
  //alert("item posted")
  loadItems();
};
// ================= LOAD ITEMS =================
async function loadItems() {
  const list = document.getElementById("items");
  list.innerHTML = "";

  const snapshot = await getDocs(collection(db, "items"));
  const currentUser = auth.currentUser;

  snapshot.forEach(docSnap => {
    const data = docSnap.data();

    let deleteBtn = "";

    // ✅ Only owner sees delete button
    if (currentUser && data.userId === currentUser.uid) {
      deleteBtn = `
        <button onclick="deleteItem('${docSnap.id}')">
          Delete
        </button>
      `;
    }

    list.innerHTML += `
      <li>
        <b>${data.type}</b> : ${data.item}<br>
        📍 ${data.location}<br>
        👤 ${data.name}<br>
        📞 ${data.phone}<br>
        ${deleteBtn}
      </li>
      <hr>
    `;
  });
}

window.deleteItem = async function (id) {
  await deleteDoc(doc(db, "items", id));
  alert("Item deleted");
  loadItems();
};

