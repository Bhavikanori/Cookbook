const express = require("express");
const path = require("path");
const mysql = require("mysql2");
const multer = require("multer");

const app = express();

// ================= DATABASE =================

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Sam_aira1922",
  database: "cookbookdb"
});

db.connect((err) => {
  if (err) {
    console.log(err);
  } else {
    console.log("MySQL Connected");
  }
});

// ================= MIDDLEWARE =================

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ================= MULTER IMAGE UPLOAD =================

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "public", "images"));
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

// ================= HOME =================

app.get("/", (req, res) => {
  res.render("index");
});

// ================= EXPLORE =================

app.get("/explore", (req, res) => {
  db.query("SELECT * FROM recipes", (err, results) => {
    if (err) {
      console.log(err);
      return res.send("Database Error");
    }

    res.render("explore", {
      recipes: results
    });
  });
});

// ================= SEARCH =================

app.get("/search", (req, res) => {
  const search = req.query.q;

  db.query(
    "SELECT * FROM recipes WHERE name LIKE ?",
    [`%${search}%`],
    (err, results) => {
      if (err) {
        console.log(err);
        return res.send("Search Error");
      }

      if (results.length > 0) {
        res.redirect(`/recipe/${results[0].id}`);
      } else {
        res.send(`
          <h1>Recipe Not Found</h1>
          <a href="/">Back Home</a>
        `);
      }
    }
  );
});

// ================= ADD PAGE =================

app.get("/add", (req, res) => {
  res.render("add");
});

// ================= SAVE RECIPE =================

app.post("/add", upload.single("image"), (req, res) => {
  const name = req.body.name;
  const ingredients = req.body.ingredients;
  const instructions = req.body.instructions;

  const image = req.file ? req.file.filename : "default.jpg";

  const sql =
    "INSERT INTO recipes (name, ingredients, instructions, image) VALUES (?, ?, ?, ?)";

  db.query(sql, [name, ingredients, instructions, image], (err) => {
    if (err) {
      console.log(err);
      return res.send("Insert Error");
    }

    res.redirect("/explore");
  });
});

// ================= RECIPE PAGE =================

app.get("/recipe/:id", (req, res) => {
  const id = req.params.id;

  db.query(
    "SELECT * FROM recipes WHERE id = ?",
    [id],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.send("Recipe Error");
      }

      if (result.length === 0) {
        return res.send("Recipe Not Found");
      }

      res.render("recipe", {
        recipe: result[0]
      });
    }
  );
});

// ================= SERVER =================

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});