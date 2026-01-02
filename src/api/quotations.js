import axios from "axios";

export const createQuotation = async (payload, token) => {
  return axios.post("/api/quotations", payload, { headers: { Authorization: `Bearer ${token}` }});
};

export const listQuotations = async (params, token) => {
  return axios.get("/api/quotations", { params, headers: { Authorization: `Bearer ${token}` }});
};