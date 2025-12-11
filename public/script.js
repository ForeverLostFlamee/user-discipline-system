async function fetchJSON(url, opts) {
  const res = await fetch(url, opts);
  if (!res.ok) {
    const err = await res.json().catch(()=>({ error: "Unknown" }));
    throw new Error(err.error || "Request failed");
  }
  return res.json();
}

async function loadUsers() {
  const users = await fetchJSON("/users");
  const container = document.getElementById("users");
  container.innerHTML = "";

  users.forEach(user => {
    const card = document.createElement("div");
    card.className = "user-card";

    const name = document.createElement("div");
    name.innerHTML = `<strong>${escapeHtml(user.name)}</strong>`;

    const status = document.createElement("div");
    status.textContent = `Status: ${user.status}`;

    const warns = document.createElement("div");
    warns.textContent = `Warnings: ${user.warnings}`;

    const btnRow = document.createElement("div");
    btnRow.className = "btn-row";

    const warnBtn = document.createElement("button");
    warnBtn.textContent = "Warn";
    warnBtn.onclick = async () => {
      await fetchJSON(`/warn/${encodeURIComponent(user.name)}`, { method: "POST" });
      loadUsers();
    };

    const banBtn = document.createElement("button");
    banBtn.textContent = "Ban";
    banBtn.onclick = async () => {
      const days = prompt("Ban for how many days?");
      if (!days) return;
      await fetchJSON(`/ban/${encodeURIComponent(user.name)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ days })
      });
      loadUsers();
    };

    const viewBtn = document.createElement("button");
    viewBtn.textContent = "View Disciplinary Status";
    viewBtn.onclick = async () => {
      const info = await fetchJSON(`/status/${encodeURIComponent(user.name)}`);
      alert(`${info.name}\nStatus: ${info.status}\nWarnings: ${info.warnings}`);
    };

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "Remove";
    removeBtn.onclick = async () => {
      if (!confirm(`Remove ${user.name}?`)) return;
      await fetchJSON(`/remove-user/${encodeURIComponent(user.name)}`, { method: "DELETE" });
      loadUsers();
    };

    [warnBtn, banBtn, viewBtn, removeBtn].forEach(b => btnRow.appendChild(b));
    card.appendChild(name);
    card.appendChild(status);
    card.appendChild(warns);
    card.appendChild(btnRow);
    container.appendChild(card);
  });
}

document.getElementById("addBtn").addEventListener("click", async () => {
  const input = document.getElementById("username");
  const name = input.value.trim();
  if (!name) return alert("Enter a username");
  await fetchJSON("/add-user", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name })
  });
  input.value = "";
  loadUsers();
});

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

loadUsers();
