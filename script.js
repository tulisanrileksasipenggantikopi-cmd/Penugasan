// script.js - Assignment manager
// Handles adding, rendering, persisting assignments in localStorage

// Assignment schema
class Assignment {
  constructor(id, student, title, due, desc, link1 = "", link2 = "", link3 = "", completed = false) {
    this.id = id;
    this.student = student;
    this.title = title;
    this.due = due;
    this.desc = desc;
    this.link1 = link1;
    this.link2 = link2;
    this.link3 = link3;
    this.completed = completed;
  }
}

// Helper to create safe external links
function createLink(url, label) {
  if (!url) return null;
  const safeUrl = /^(https?:\/\/)/i.test(url) ? url : `https://${url}`;
  const a = document.createElement("a");
  a.href = safeUrl;
  a.textContent = label;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.style.display = "block";
  a.style.marginTop = "0.4rem";
  return a;
}
const STORAGE_KEY = "assignments";
let assignments = [];

function loadAssignments() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    try {
      assignments = JSON.parse(data);
    } catch (e) {
      console.error("Failed to parse assignments", e);
      assignments = [];
    }
  }
}

function saveAssignments() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(assignments));
}

function renderList() {
  const list = document.getElementById("assignmentList");
  list.innerHTML = "";
  assignments.forEach((a) => {
    const li = document.createElement("li");
    li.className = "assignment-card";
    li.dataset.id = a.id;

    const header = document.createElement("div");
    header.className = "assignment-header";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "custom-checkbox";
    checkbox.checked = a.completed;
    checkbox.addEventListener("change", () => toggleComplete(a.id));
    const title = document.createElement("span");
    title.className = "assignment-title";
    title.textContent = a.title + (a.student ? ` (${a.student})` : "");
    header.appendChild(checkbox);
    header.appendChild(title);

    const meta = document.createElement("div");
    meta.className = "assignment-meta";
    meta.textContent = `Due: ${a.due || "-"}`;
    if (a.desc) {
      const desc = document.createElement("p");
      desc.textContent = a.desc;
      meta.appendChild(desc);
    }
    if (a.link1) {
      const linkEl1 = createLink(a.link1, "Link 1");
      if (linkEl1) meta.appendChild(linkEl1);
    }
    if (a.link2) {
      const linkEl2 = createLink(a.link2, "Link 2");
      if (linkEl2) meta.appendChild(linkEl2);
    }
    if (a.link3) {
      const linkEl3 = createLink(a.link3, "Link 3");
      if (linkEl3) meta.appendChild(linkEl3);
    }

    // Updated actions block with share button
    const actions = document.createElement("div");
    actions.className = "assignment-actions";

    const editBtn = document.createElement("button");
    editBtn.title = "Edit";
    editBtn.innerHTML = "✏️";
    editBtn.addEventListener("click", () => editAssignment(a.id));

    const delBtn = document.createElement("button");
    delBtn.title = "Delete";
    delBtn.innerHTML = "🗑️";
    delBtn.addEventListener("click", () => deleteAssignment(a.id));

    const shareBtn = document.createElement("button");
    shareBtn.title = "Link akses siswa";
    shareBtn.innerHTML = "🔗";
    shareBtn.addEventListener("click", () => {
        const url = `${window.location.origin}${window.location.pathname}#assignment-${a.id}`;
        navigator.clipboard.writeText(url).then(() => {
            alert("Link tersalin ke clipboard!");
        });
    });

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);
    actions.appendChild(shareBtn);

    li.appendChild(header);
    li.appendChild(meta);
    li.appendChild(actions);
    list.appendChild(li);
  });
}

function addAssignment() {
  const student = document.getElementById("student").value.trim();
  const title = document.getElementById("title").value.trim();
  const due = document.getElementById("due").value;
  const desc = document.getElementById("desc").value.trim();
  const link1 = document.getElementById("link1").value.trim();
  const link2 = document.getElementById("link2").value.trim();
  const link3 = document.getElementById("link3").value.trim();
  if (!title) return alert("Judul tugas wajib diisi");
  const id = Date.now().toString();
  const newAssign = new Assignment(id, student, title, due, desc, link1, link2, link3);
  assignments.push(newAssign);
  saveAssignments();
  renderList();
  // clear inputs
  document.getElementById("student").value = "";
  document.getElementById("title").value = "";
  document.getElementById("due").value = "";
  document.getElementById("desc").value = "";
  document.getElementById("link1").value = "";
  document.getElementById("link2").value = "";
  document.getElementById("link3").value = "";
}

function toggleComplete(id) {
  const assign = assignments.find((a) => a.id === id);
  if (assign) {
    assign.completed = !assign.completed;
    saveAssignments();
    renderList();
  }
}

function deleteAssignment(id) {
  if (!confirm("Hapus tugas ini?")) return;
  assignments = assignments.filter((a) => a.id !== id);
  saveAssignments();
  renderList();
}

function editAssignment(id) {
  const assign = assignments.find((a) => a.id === id);
  if (!assign) return;
  const newTitle = prompt("Judul baru:", assign.title);
  if (newTitle !== null) assign.title = newTitle.trim();
  const newStudent = prompt("Nama siswa (opsional):", assign.student);
  if (newStudent !== null) assign.student = newStudent.trim();
  const newDue = prompt("Tanggal jatuh tempo (YYYY-MM-DD):", assign.due);
  if (newDue !== null) assign.due = newDue;
  const newDesc = prompt("Deskripsi (opsional):", assign.desc);
  if (newDesc !== null) assign.desc = newDesc.trim();
  const newLink1 = prompt("Link 1 (opsional):", assign.link1);
  if (newLink1 !== null) assign.link1 = newLink1.trim();
  const newLink2 = prompt("Link 2 (opsional):", assign.link2);
  if (newLink2 !== null) assign.link2 = newLink2.trim();
  const newLink3 = prompt("Link 3 (opsional):", assign.link3);
  if (newLink3 !== null) assign.link3 = newLink3.trim();
  saveAssignments();
  renderList();
}

// Export assignments with optional link inclusion
function exportAssignments() {
  // Ask user which links to include in the export
  const includeLink1 = confirm("Include Link 1 in export?");
  const includeLink2 = confirm("Include Link 2 in export?");
  const includeLink3 = confirm("Include Link 3 in export?");

  // Create a shallow copy of assignments with selected links
  const filtered = assignments.map(a => {
    const copy = { ...a };
    if (!includeLink1) copy.link1 = "";
    if (!includeLink2) copy.link2 = "";
    if (!includeLink3) copy.link3 = "";
    return copy;
  });

  const dataStr = JSON.stringify(filtered, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "assignments.json";
  a.click();
  URL.revokeObjectURL(url);
}

function importAssignments(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const imported = JSON.parse(e.target.result);
      if (Array.isArray(imported)) {
        assignments = imported;
        saveAssignments();
        renderList();
      }
    } catch (err) {
      alert("Gagal mengimpor: format tidak valid");
    }
  };
  reader.readAsText(file);
}

// Event bindings
document.getElementById("addBtn").addEventListener("click", addAssignment);
document.getElementById("exportBtn").addEventListener("click", exportAssignments);
document.getElementById("importBtn").addEventListener("click", () => {
  document.getElementById("importInput").click();
});
document.getElementById("importInput").addEventListener("change", importAssignments);

// Init
loadAssignments();
renderList();
