import jwt from "jsonwebtoken";

//Function to generate access token
export const accessToken = (payload) => {
    return jwt.sign(
        payload, 
        process.env.JWT_ACCESS_SECRET, 
        {expiresIn: process.env.JWT_ACCESS_EXPIRES_IN});
}
//Function to generate refresh token
export const refreshToken = (payload) => {
    return jwt.sign(
        payload, process.env.JWT_REFRESH_SECRET, {expiresIn: process.env.JWT_REFRESH_EXPIRES_IN});

}