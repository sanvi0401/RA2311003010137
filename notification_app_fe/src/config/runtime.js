export const runtimeConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
  evaluationBaseUrl:
    import.meta.env.VITE_EVALUATION_BASE_URL || 'http://20.207.122.201/evaluation-service',
  logAuthToken: import.meta.env.VITE_LOG_AUTH_TOKEN || ''
};

