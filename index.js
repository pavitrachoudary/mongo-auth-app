const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const { z } = require("zod");
const { UserModel, TodoModel } = require("./db");

const app = express();
app.use(express.json());

// ---------------- DB CONNECTION ----------------
mongoose.connect("mongodb://127.0.0.1:27017/todo-app");

mongoose.connection.on("connected", () => {
    console.log("MongoDB Connected ✅");
});

// ---------------- ZOD SCHEMAS ----------------
const signupSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    name: z.string().min(3)
});

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6)
});

const todoSchema = z.object({
    title: z.string().min(1),
    userId: z.string()
});

// ---------------- ROUTES ----------------

// Signup
app.post("/signup", async (req, res) => {
    try {
        const result = signupSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({ message: "Invalid input" });
        }

        const { email, password, name } = req.body;

        // Check duplicate user
        const existingUser = await UserModel.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        await UserModel.create({
            email,
            password: hashedPassword,
            name
        });

        res.json({ message: "User created" });

    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// Login
app.post("/login", async (req, res) => {
    try {
        const result = loginSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({ message: "Invalid input" });
        }

        const { email, password } = req.body;

        const user = await UserModel.findOne({ email });

        if (!user) {
            return res.status(403).json({ message: "Invalid email" });
        }

        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return res.status(403).json({ message: "Invalid password" });
        }

        res.json({
            message: "Login success",
            userId: user._id
        });

    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// Create Todo
app.post("/todo", async (req, res) => {
    try {
        const result = todoSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({ message: "Invalid input" });
        }

        const { title, userId } = req.body;

        await TodoModel.create({
            title,
            done: false,
            userId
        });

        res.json({ message: "Todo created" });

    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// Get Todos
app.get("/todos", async (req, res) => {
    try {
        const userId = req.query.userId;

        const todos = await TodoModel.find({ userId });

        res.json(todos);

    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// Mark Todo as Done
app.put("/todo/:id", async (req, res) => {
    try {
        const id = req.params.id;

        await TodoModel.findByIdAndUpdate(id, {
            done: true
        });

        res.json({ message: "Todo marked as done" });

    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// ---------------- SERVER ----------------
app.listen(3000, () => {
    console.log("Server running on port 3000");
});