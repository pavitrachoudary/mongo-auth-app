const mongoose = require("mongoose");

const Schema = mongoose.Schema;

// User Schema
const User = new Schema({
    email: String,
    password: String,
    name: String
});

// Todo Schema
const Todo = new Schema({
    title: String,
    done: Boolean,
    userId: mongoose.Schema.Types.ObjectId,
    createdAt: {
        type: Date,
        default: Date.now
    }
});
// Models
const UserModel = mongoose.model("users", User);
const TodoModel = mongoose.model("todos", Todo);

module.exports = {
    UserModel,
    TodoModel
};