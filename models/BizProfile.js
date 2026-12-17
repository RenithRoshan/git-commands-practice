import mongoose, { Types } from "mongoose";

const {Schema} = mongoose;

const bizProfileSchema = new Schema({
    _id: {
        type: Schema.Types.String
    }
}, {strict: false})

export default mongoose.models.BizProfile || mongoose.model("BizProfile", bizProfileSchema, "bizProfile");
