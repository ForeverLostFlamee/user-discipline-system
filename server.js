const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const db = new sqlite3.Database(path.join(__dirname, "users.db"));

// Create users table if it doesn’t exist
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    warnings INTEGER DEFAULT 0,
    status TEXT DEFAULT "Clean"
  )
`);

// Add user
app.post("/add-user", (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: "Enter a name" });

  db.run("INSERT INTO users (name) VALUES (?)", [name], function(err) {
    if (err) return res.status(400).json({ error: "User already exists" });
    res.json({ success: true });
  });
});

// Remove user
app.delete("/remove-user/:name", (req, res) => {
  const name = req.params.name;
  db.run("DELETE FROM users WHERE name = ?", [name], function(err) {
    res.json({ success: true });
  });
});

// Warn user
app.post("/warn/:name", (req, res) => {
  const name = req.params.name;
  db.run(
    `UPDATE users
     SET warnings = warnings + 1, status = "Warned"
     WHERE name = ?`,
    [name],
    () => res.json({ success: true })
  );
});

// Ban user
app.post("/ban/:name", (req, res) => {
  const name = req.params.name;
  const { days } = req.body;
  if (!days || isNaN(days)) return res.status(400).json({ error: "Invalid days" });

  const banText = `User banned - ${parseInt(days)} days`;
  db.run(
    `UPDATE users
     SET warnings = 0, status = ?
     WHERE name = ?`,
    [banText, name],
    () => res.json({ success: true })
  );
});

// Get all users
app.get("/users", (req, res) => {
  db.all("SELECT id, name, warnings, status FROM users ORDER BY id", (err, rows) => {
    res.json(rows);
  });
});

// Get user status
app.get("/status/:name", (req, res) => {
  const name = req.params.name;
  db.get("SELECT name, warnings, status FROM users WHERE name = ?", [name], (err, row) => {
    if (!row) return res.status(404).json({ error: "User not found" });
    res.json(row);
  });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
