import prisma from "../config/database.js";
import ApiError from "../utils/ApiError.js";
import {
  hashPassword,
  comparePassword
} from "../utils/password.util.js";
import { generateAccessToken } from "../utils/token.util.js";

const registerUser = async ({ name, email, password }) => {
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    throw new ApiError(409, "Email is already registered");
  }

  const hashedPassword = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true
    }
  });

  const accessToken = generateAccessToken(user);

  return {
    user,
    accessToken
  };
};

const loginUser = async ({ email, password }) => {
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  const isPasswordValid = await comparePassword(
    password,
    user.password
  );

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }

  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt
  };

  const accessToken = generateAccessToken(safeUser);

  return {
    user: safeUser,
    accessToken
  };
};

export {
  registerUser,
  loginUser
};
