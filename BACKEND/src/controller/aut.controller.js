import userModel from "../modules/user.model.js";
import bcryotjs from "bcryptjs";
import {
  createAccessToken,
  createRefreshToken,
  readRefreshToken,
} from "../utils/auth.utils.js";

export const register = async (req, res) => {
  const { email, name, password } = req.body;

  const isUserAlreadyExists = await userModel.findOne({
    email,
  });

  if (isUserAlreadyExists) {
    return res.status(400).json({
      message: "user already exist with this email address",
      errors: [
        {
          field: "email",
          message: "user already exist with this email address",
        },
      ],
    });
  }

  const user = await userModel.create({
    email,
    name,
    passwordHash: await bcryotjs.hash(password, 12),
  });

  const accesstoken = createAccessToken({
    userId: user._id,
    role: user.role,
  });

  const refreshToken = createRefreshToken({
    userId: user._id,
    role: user.role,
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
  });

  await userModel.findByIdAndUpdate(user._id, {
    refreshToken: refreshToken,
  });

  res.status(201).json({
    message: "User Registered Successfully",
    data: {
      user: {
        email: user.email,
        name: user.name,
        id: user._id,
      },
      accesstoken,
    },
  });
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await userModel.findOne({
    email,
  });

  if (!user) {
    return res.status(400).json({
      message: "Invalid email or password",
    });
  }

  const isPasswordValid = await bcryotjs.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    return res.status(400).json({
      message: "Invalid email or password",
    });
  }

  const accesstoken = createAccessToken({
    userId: user._id,
    role: user.role,
  });

  const refreshToken = createRefreshToken({
    userId: user._id,
    role: user.role,
  });

  await userModel.findByIdAndUpdate(user._id, {
    refreshToken: refreshToken,
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
  });

  res.status(200).json({
    message: "user loggedIn successfully",
    data: {
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
      },
      accesstoken,
    },
  });
};

export const refresh = async (req, res) => {
  const refreshToken = req.cookie.refreshToken;

  if (!refreshToken) {
    return res.status(400).json({
      message: "refresh token is required",
    });
  }

  try {
    const decoded = readRefreshToken(refreshToken);
    const { userId, role } = decoded;

    const user = await userModel.findById(userId);

    if (refreshToken != user.refreshToken) {
      await userModel.findByIdAndUpdate(user._id, {
        refreshToken: null,
      });
      return res.status(401).json({
        message: "refresh Token mismatch",
      });
    }

    const accesstoken = createAccessToken({
      userId,
      role,
    });

    const newRefreshToken = createRefreshToken({
      userId,
      role,
    });

    await userModel.findByIdAndUpdate(user._id, {
      refreshToken: newRefreshToken,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
    });

    res.status(200).json({
      message: "Token ubdated successfully",
      data: {
        user: {
          email: user.email,
          name: user.name,
          id:user._id
        },
        accesstoken
      },
    });
  } catch (err) {
    return res.status(401).json({
      message: "Invalid refresh Token",
    });
  }
};

export const getMe = async (req, res) =>{
 const {userId, role} = req.user

 const user= await userModel.findById(userId)

 res.status(200).json({
    message:"user data fetched successfully",
    data:{
        user:{
        email:user.email,
        name:use.name,
        id:user._id
        
    }
    }
 })
    

    
}