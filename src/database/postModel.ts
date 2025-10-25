import mongoose from "mongoose";
import { Schema, model } from "mongoose"; 

const postSchema = new Schema({
    title : String,
    details: String,
    authorId: {type : mongoose.Schema.ObjectId, ref: "users"},
    tag: [{type: mongoose.Schema.ObjectId, ref:"tags"}]
},
{
    timestamps: true
});

export const postModel = model("posts", postSchema);