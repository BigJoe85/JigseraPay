// Load environment variables
import express from "express"
import dotenv from "dotenv"

dotenv.config({
    path: "./.env" 
})


// 
const app = express();

// Use PORT from .env or default to 3000
const PORT = process.env.PORT || 5000;

// Middleware example
app.use(express.json());

// Basic route
app.get('/', (req, res) => {
  res.send('Server is running');
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
