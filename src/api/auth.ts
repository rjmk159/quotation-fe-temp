import api  from ".";

export const registerUser = (data: any) => api.post("/auth/register", data);
export const verifyOTP = (data: any) => api.post("/auth/verify", data);
export const loginUser = (data: any) => api.post("/auth/login", data);
export const forgotPassword = (data: any) => api.post("/auth/forgot", data);
export const resetPassword = (data: any) => api.post("/auth/reset", data);
export const resendOTP = (data: any) => api.post("/auth/resend-otp", data);
