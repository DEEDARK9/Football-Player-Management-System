const dotenv = require('dotenv');
dotenv.config(); // load .env variables first

const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

// connect to database then start server
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});
