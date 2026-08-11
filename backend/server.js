import express from "express"
import dotenv from "dotenv"
import cors from "cors"
import morgan from "morgan"

dotenv.config({
    path: "./.env" 
})


const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
}));

app.use(express.json());             
app.use(morgan('dev'));        
app.use(express.json()); 

app.get('/', (req, res) => {
  res.send('Server is running');
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
