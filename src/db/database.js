import mongoose from "mongoose";

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/news";

export const connectDB = async () => {
    try {
        await mongoose.connect(MONGO_URI , {
            socketTimeoutMS : 45000,
            connectTimeoutMS : 45000,
        });
        
        console.log("MongoDB connected");
    } catch (error) {
        console.error("MongoDB connection error:", error);
        process.exit(1);
    }
};
