import mongoose from "mongoose";
import  {Schema , model} from "mongoose";

const tagSchema = new Schema({
    name: String,
    posts: [{type: mongoose.Schema.ObjectId, ref:"posts"}]
});

export const tagModel = model("tags", tagSchema);