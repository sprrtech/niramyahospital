const apiConfig = {
  PORTAL_API_URL:
    process.env.REACT_APP_VITE_PORTAL_API_URL ??
    'http://localhost:3001/api/',
};

export default apiConfig;