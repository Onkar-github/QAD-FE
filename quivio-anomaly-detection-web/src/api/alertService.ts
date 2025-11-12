import axios from 'axios';

const API_URL = import.meta.env.VITE_NODE_API_URL 

// GET all triggers
export const getAlerts = async () => {
  const user = localStorage.getItem("user");
  const user_id = user ? JSON.parse(user).user_id : null;

  const res = await axios.post(`${API_URL}/auth/refreshAlerts`, {
     user_id
  });
  return res.data;
};

export const getTrends = async (siteid, subdomain, createdAt) => {
  console.log("Fetching trends for", siteid, subdomain);
  const res = await axios.post(`${API_URL}/alerts/trends`, { siteid, subdomain, createdAt });
return res.data;
}


export const addManualRCA = async (alert_id, rca, rca_type) => {
  console.log("Adding manual RCA for", alert_id, rca, rca_type);
  const res = await axios.post(`${API_URL}/alerts/addManualRCA`, { alert_id, rca, rca_type });
  return res.data;
}