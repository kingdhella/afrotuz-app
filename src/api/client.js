import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const apiClient = axios.create({
  baseURL: 'https://afrotunz.com.ng/app_api',
  // We can remove withCredentials as we will use tokens
  // withCredentials: true, 
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});

// Add a request interceptor
apiClient.interceptors.request.use(
  async (config) => {
    // Get the token from storage
    const userToken = await SecureStore.getItemAsync('userToken');
    
    // If the token exists, add it to the headers
    if (userToken) {
      config.headers.Authorization = `Bearer ${userToken}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default apiClient;