import axios from 'axios'

// Dev: use same-origin /api (Vite proxy → backend) so session cookies work.
// Prod / custom: set VITE_API_BASE e.g. http://localhost:8080/api
const baseURL =
  import.meta.env.VITE_API_BASE ||
  (import.meta.env.DEV ? '/api' : 'http://localhost:8080/api')

const http = axios.create({
  baseURL,
  withCredentials: true,
})

http.interceptors.response.use((response) => {
  if (
    response?.data &&
    typeof response.data === 'object' &&
    'timestamp' in response.data &&
    'status' in response.data &&
    'message' in response.data &&
    'data' in response.data
  ) {
    return { ...response, data: response.data.data }
  }
  return response
})

export default http

