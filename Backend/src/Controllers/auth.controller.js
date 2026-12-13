const User = require("../model/user.model.js");
const blackListData = require("../model/blackList.model.js");
const RefreshToken = require("../model/refreshToken.model.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const isProduction = process.env.NODE_ENV === "production";
const accessCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
    maxAge: 15 * 60 * 1000,
};
const refreshCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/api/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000,
};

const createAccessToken = (user) => jwt.sign(
    { id: user._id, username: user.username, type: "access" },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
);

const createRefreshToken = (user) => jwt.sign(
    { id: user._id, username: user.username, type: "refresh" },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    { expiresIn: "7d" }
);

const setAuthCookies = async (res, user) => {
    const accessToken = createAccessToken(user);
    const refreshToken = createRefreshToken(user);
    await RefreshToken.create({
        user: user._id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    res.cookie("accessToken", accessToken, accessCookieOptions);
    res.cookie("refreshToken", refreshToken, refreshCookieOptions);
    return { accessToken, refreshToken };
};

const clearAuthCookies = (res) => {
    res.clearCookie("accessToken", { ...accessCookieOptions, maxAge: undefined });
    res.clearCookie("refreshToken", { ...refreshCookieOptions, maxAge: undefined });
    res.clearCookie("token", { httpOnly: true, secure: isProduction, sameSite: isProduction ? "none" : "lax", path: "/" });
};

const UserResgistration = async (req, res) => {
    const { username, email, password } = req.body;

    if(!username || !email || !password){
        return res.status(400).json({
            message: "Username, Email and Password are required"
        })
    }
    const isAlreadyExist = await User.findOne({ $or: [{  username }, { email }] }); 

    if (isAlreadyExist) {
        return res.status(400).json({
            message: "Username or Email already exist"
        })
    }

    const hasedPassword = await bcrypt.hash(password, 10);

    const user = new User({
        username,
        email,
        password : hasedPassword
    })
    await user.save();
    
    await setAuthCookies(res, user);
    
    res.status(201).json({
        message: "User registered successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email,
        }
    });
}

const Userlogin = async (req, res) => {
 const {email, password} = req.body;

 const user = await User.findOne({email})

 if(!user){
    return res.status(400).json({
        message: "Invalid email or password "
    })
 }
 const isPasswordValid = await bcrypt.compare(password, user.password);

 if(!isPasswordValid){
    return res.status(400).json({
        message: "Invalid  password"
    })
 }

 await setAuthCookies(res, user);
 res.status(200).json({
    message: "User logged in successfully",
    user: {
        id: user._id,
        username: user.username,
        email: user.email,
    }
 });
}

const Userlogout = async(req,res) =>{
    const accessToken = req.cookies.accessToken || req.cookies.token;
    const refreshToken = req.cookies.refreshToken;
    if(accessToken){
        await blackListData.create({token: accessToken})
    }
    if(refreshToken){
        await RefreshToken.deleteOne({ token: refreshToken });
    }

    clearAuthCookies(res);
    res.status(200).json({
        message: "User logged out successfully"
    });
}

const refreshAccessToken = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
        return res.status(401).json({ message: "Refresh token not provided" });
    }

    const storedToken = await RefreshToken.findOne({ token: refreshToken });
    if (!storedToken) {
        clearAuthCookies(res);
        return res.status(401).json({ message: "Invalid refresh token" });
    }

    try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
        if (decoded.type !== "refresh") {
            await RefreshToken.deleteOne({ token: refreshToken });
            clearAuthCookies(res);
            return res.status(401).json({ message: "Invalid refresh token" });
        }

        const user = await User.findById(decoded.id);
        if (!user) {
            await RefreshToken.deleteOne({ token: refreshToken });
            clearAuthCookies(res);
            return res.status(401).json({ message: "User not found" });
        }

        await RefreshToken.deleteOne({ token: refreshToken });
        await setAuthCookies(res, user);
        return res.status(200).json({
            message: "Token refreshed successfully",
            user: { id: user._id, username: user.username, email: user.email }
        });
    } catch (error) {
        await RefreshToken.deleteOne({ token: refreshToken });
        clearAuthCookies(res);
        return res.status(401).json({ message: "Invalid or expired refresh token" });
    }
};

const GetMe = async (req,res) =>{
    const user = await User.findById(req.user.id);

    res.status(200).json({
        message : " User details Fetched Succesfully",
        user : {
            id:user._id,
            email: user.email,
            username: user.username,
        }
    })
}

module.exports = {
    UserResgistration,
    Userlogin,
    Userlogout,
    refreshAccessToken,
    GetMe
}
