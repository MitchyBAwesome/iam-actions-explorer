import axios from 'axios'

class AwsApiService {
  constructor() {
    // Use different endpoints for dev vs production
    this.baseURL = import.meta.env.DEV 
      ? '/api/servicereference'  // Vite proxy in dev
      : import.meta.env.VITE_PROXY_URL || '/api/servicereference'  // Production proxy
  }

  async getServices() {
    try {
      const response = await axios.get(`${this.baseURL}/`)
      return response.data
    } catch (error) {
      throw new Error(`Failed to fetch AWS services: ${error.message}`)
    }
  }

  async getServiceActions(serviceUrl) {
    try {
      const proxyUrl = this.getProxyUrl(serviceUrl)
      const response = await axios.get(proxyUrl)
      
      if (response.data && response.data.Actions && Array.isArray(response.data.Actions)) {
        return response.data.Actions
      } else {
        throw new Error('No actions found in response')
      }
    } catch (error) {
      throw new Error(`Failed to fetch service actions: ${error.message}`)
    }
  }

  getProxyUrl(awsUrl) {
    if (awsUrl.startsWith('https://servicereference.us-east-1.amazonaws.com/')) {
      return awsUrl.replace('https://servicereference.us-east-1.amazonaws.com', this.baseURL)
    }
    return awsUrl
  }
}

export default new AwsApiService()