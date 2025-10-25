import mongoose from "mongoose";

const {Schema, model} = mongoose;

const userSchema = new Schema({
    name: String, 
    email: String,
    age: Number,
    password: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
})

userSchema.virtual("posts", {
    ref: "posts",
    localField: "_id",
    foreignField: "authorId"
});

userSchema.set("toObject", { virtuals: true });
userSchema.set("toJSON", { virtuals: true });

export const userModel = model('users', userSchema);