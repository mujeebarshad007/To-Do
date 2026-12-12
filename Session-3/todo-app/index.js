import express from "express";
import dotenv from "dotenv/config";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";

// instantiate express
const app = express();
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

// config ejs
app.set("view engine", "ejs");
app.set("views", path.join(currentDirectory, "views"));

// Serve static files from the "public" directory
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

const todoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    default: "",
    trim: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

const Todo = mongoose.model("Todo", todoSchema);

// List todos.
app.get("/", async (req, res) => {
  try {
    const todos = await Todo.find().sort({ date: -1 });
    res.render("home", { todos });
  } catch (err) {
    console.error("Error loading todos:", err);
    res.status(500).send("Error loading todos");
  }
});

// Create a todo from the form on the home page.
app.post("/todo", async (req, res) => {
  const title = req.body.title?.trim();

  if (!title) {
    return res.status(400).send("A todo title is required");
  }

  try {
    await Todo.create({
      title,
      description: req.body.description?.trim() ?? "",
    });
    res.redirect("/");
  } catch (err) {
    console.error("Error creating todo:", err);
    res.status(500).send("Error creating todo");
  }
});

// Update Todo
app.post("/todo/:id", async (req, res) => {
  try {
    await Todo.findByIdAndUpdate(req.params.id, {
      title: req.body.title?.trim(),
      description: req.body.description?.trim(),
    });
    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating todo");
  }
});

// Delete Todo
app.delete("/todo/:id", async (req, res) => {
  try {
    await Todo.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("connected to database");

    app.listen(4000, () =>
      console.log(`Server is running at http://localhost:4000`),
    );
  })
  .catch((e) => console.error(`${e}: error while connecting to database`));
