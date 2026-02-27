import app from './app.js';
import { connectDB } from './db/database.js';
import { startIngester } from './services/siteMapIngester.js';

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    await connectDB();
    startIngester();
    
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
};

startServer();