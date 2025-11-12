import axios from 'axios';

const API_URL = import.meta.env.VITE_NODE_API_URL 

// GET all triggers
export const loginUser = async (user_id, password) => {
  const res = await axios.post(`${API_URL}/auth`, {user_id, password});
  return res.data;
};


