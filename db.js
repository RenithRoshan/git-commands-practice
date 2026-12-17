import mongoose from 'mongoose';
//Not used -- > Delete later
const connect = async() => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
    } catch(error) {
        throw new Error("Error in connecting to mongoDB.")
    }
}

export default connect;
