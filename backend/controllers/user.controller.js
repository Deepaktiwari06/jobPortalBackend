 import { User } from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// ================= REGISTER =================

export const register = async (req, res) => {
  try {
    const { fullname, email, phonenumber, password, role } = req.body;

    // 1️⃣ Basic validation
    if (!fullname || !email || !phonenumber || !password || !role) {
      return res.status(400).json({
        message: "All fields are required",
        success: false,
      });
    }

    // 2️⃣ Role validation (MAIN FIX)
    const allowedRoles = ["student", "recruiter"];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: "Role must be either student or recruiter",
        success: false,
      });
    }

    // 3️⃣ Check existing user
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        message: "User already exists",
        success: false,
      });
    }

    // 4️⃣ Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5️⃣ Create user
    await User.create({
      fullname,
      phonenumber,
      email,
      password: hashedPassword,
      role, // ✅ now safe
    });

    return res.status(201).json({
      message: `Account created as ${role}`,
      success: true,
    });

  } catch (error) {
    console.log("REGISTER ERROR =>", error.message);
    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};

// ================= LOGIN =================

export const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    // 1️⃣ Validation
    if (!email || !password || !role) {
      return res.status(400).json({
        message: "Email, password and role are required",
        success: false,
      });
    }

    // 2️⃣ Allowed roles check
    const allowedRoles = ["student", "recruiter"];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: "Invalid role",
        success: false,
      });
    }

    // 3️⃣ Get user WITH password
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(400).json({
        message: "Invalid credentials",
        success: false,
      });
    }

    // 4️⃣ Role match check (MAIN POINT)
    if (user.role !== role) {
      return res.status(403).json({
        message: "Role does not match",
        success: false,
      });
    }

    // 5️⃣ Password match
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid credentials",
        success: false,
      });
    }

    // 6️⃣ Token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    user.password = undefined;

    return res
      .status(200)
      .cookie("token", token, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 24 * 60 * 60 * 1000,
      })
      .json({
        message: `Welcome back ${user.fullname}`,
        user,
        success: true,
      });

  } catch (error) {
    console.log("LOGIN ERROR =>", error.message);
    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};


// ================= LOGOUT =================

export const logout = async (req, res) => {
  try {

    return res
      .status(200)
      .cookie("token", "", {
        httpOnly: true,
        expires: new Date(0),
        sameSite: "none",
        secure: process.env.NODE_ENV === "production",
      })
      .json({
        message: "Logged out successfully",
        success: true,
      });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};

// ================= UPDATE PROFILE =================

export const updateProfile = async (req, res) => {
  try {

    const { fullname, email, phonenumber, skills, bio } = req.body;

    let skillArray;

    if (skills) {
      skillArray = skills.split(",").map(skill => skill.trim());
    }

    const userId = req.user.userId;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    // Safe profile init
    if (!user.profile) {
      user.profile = {};
    }

    if (fullname) user.fullname = fullname;
    if (email) user.email = email;
    if (phonenumber) user.phonenumber = phonenumber;
    if (bio) user.profile.bio = bio;
    if (skills) user.profile.skills = skillArray;

    await user.save();

    user.password = undefined;

    return res.status(200).json({
      message: "Profile updated successfully",
      user,
      success: true,
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};
    