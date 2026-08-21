import axios from "axios";

const createClient = (baseURL) => {
  const client = axios.create({
    baseURL,
    timeout: 30000,
    headers: { "Content-Type": "application/json" },
  });

  client.interceptors.request.use((reqConfig) => {
    return reqConfig;
  });

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response) {
        return Promise.reject({
          status: error.response.status,
          data: error.response.data,
        });
      }
      return Promise.reject({
        status: 503,
        data: { success: false, message: "Service unavailable", errorCode: "SERVICE_UNAVAILABLE" },
      });
    }
  );

  return client;
};

export default createClient;
