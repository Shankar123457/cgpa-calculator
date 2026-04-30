import { onAuthChange, loadCgpaData, saveCgpaData, logOut } from "./firebase.js";

let currentUser = null;

onAuthChange(async (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  currentUser = user;

  try {
    const data = await loadCgpaData(user.uid);
    if (data && window.loadSavedData) {
      window.loadSavedData(data.terms);
    }
  } catch (err) {
    console.error(err);
  }
});

window.addEventListener("DOMContentLoaded", () => {
  const saveBtn = document.createElement("button");
  saveBtn.innerText = "Save";

  saveBtn.onclick = async () => {
    const data = window.getCurrentData?.();
    if (!data) return alert("No data");

    await saveCgpaData(currentUser.uid, data);
    alert("Saved!");
  };

  const logoutBtn = document.createElement("button");
  logoutBtn.innerText = "Logout";

  logoutBtn.onclick = async () => {
    await logOut();
    window.location.href = "login.html";
  };

  document.body.appendChild(saveBtn);
  document.body.appendChild(logoutBtn);
});