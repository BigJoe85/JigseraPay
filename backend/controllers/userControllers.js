 const loginUser = async (req, res) => {
  try{
    const { email, password } = req.body;
    if(!email || !password) {
      return res.status(400).json({
       success: false,
       message:"Email and password are required" 
      });
    }
    const user = await User.findOne({ email });
    
    //check if user exist
    if(!user) {
      return res.status(401).json({
      success:false,
      message:"Invalid email or password"
      });
    }
    //compare the entered password with the hashed password
    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );
    
    //check if password is correct
    if(!isPasswordCorrect) {
      return res.status(401).json({
        success:false,
        message:"Invalid email or password"
      });
    }
    //login successful
    return res.status(200).json({
      success:true,
      message:"Login successsful",
      user:{
        id: user._id,
        fullName: user.fullName,
        email: user.email
      }
    });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({
      success:false,
      message:"Server error"
    });

  }
  };
  
