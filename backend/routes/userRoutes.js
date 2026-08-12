  const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getUserProfile } = require("../controllers/usercontrollers.js"
)
const { protectRoute } = require('./jwt');

// Public endpoints anyone can access
router.post('/register', registerUser);
router.post('/login', loginUser);



 



