import api, { unwrapData } from "./api";

export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return unwrapData(response);
};

export const loginUser = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return unwrapData(response);
};