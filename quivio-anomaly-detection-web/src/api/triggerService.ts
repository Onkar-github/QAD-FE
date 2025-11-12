import axios from 'axios';

const API_URL = import.meta.env.VITE_NODE_API_URL ; 

// GET all triggers
export const getTriggers = async () => {
  const res = await axios.get(`${API_URL}/triggers`);
  return res.data;
};

// POST create a trigger
export const createTrigger = async (trigger) => {
  const res = await axios.post(`${API_URL}/triggers`, trigger);
  return res.data;
};

export const editTrigger = async (id, updatedTrigger) => {
  const res = await axios.patch(`${API_URL}/triggers/${id}`, updatedTrigger);
  return res.data;
}

export const deleteTrigger = async (id) => {
  const res = await axios.delete(`${API_URL}/triggers/${id}`);
  return res.data;
}
