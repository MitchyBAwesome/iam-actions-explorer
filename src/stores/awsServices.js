import { defineStore } from 'pinia'
import axios from 'axios'

export const useAwsServicesStore = defineStore('awsServices', {
  state: () => ({
    services: [],
    selectedService: null,
    actions: [],
    loading: false,
    loadingActions: false,
    error: null,
    actionsError: null,
    filters: {
      showWriteOnly: false,
      showListOnly: false,
      showPermissionMgmt: false,
      showTaggingOnly: false,
      showDeleteOnly: false
    }
  }),

  getters: {
    filteredActions: (state) => {
      let filtered = state.actions
      
      if (state.filters.showWriteOnly) {
        filtered = filtered.filter(action => action.Annotations?.Properties?.IsWrite)
      }
      
      if (state.filters.showListOnly) {
        filtered = filtered.filter(action => action.Annotations?.Properties?.IsList)
      }
      
      if (state.filters.showPermissionMgmt) {
        filtered = filtered.filter(action => action.Annotations?.Properties?.IsPermissionManagement)
      }
      
      if (state.filters.showTaggingOnly) {
        filtered = filtered.filter(action => action.Annotations?.Properties?.IsTaggingOnly)
      }
      
      if (state.filters.showDeleteOnly) {
        filtered = filtered.filter(action => action.Name.toLowerCase().includes('delete'))
      }
      
      return filtered.sort((a, b) => a.Name.localeCompare(b.Name))
    },

    serviceByName: (state) => {
      return (serviceName) => state.services.find(s => s.service === serviceName)
    }
  },

  actions: {
    async fetchServices() {
      try {
        this.loading = true
        this.error = null
        
        // Use proxy in both dev and production
        const apiUrl = import.meta.env.DEV 
          ? '/api/servicereference/' 
          : import.meta.env.VITE_PROXY_URL || '/api/servicereference/'
        
        const response = await axios.get(apiUrl)
        this.services = response.data.sort((a, b) => a.service.localeCompare(b.service))
        
        console.log(`Loaded ${this.services.length} AWS services`)
      } catch (err) {
        this.error = `Failed to fetch AWS services: ${err.message}`
        console.error('Error fetching services:', err)
      } finally {
        this.loading = false
      }
    },

    async fetchActions(service) {
      try {
        this.loadingActions = true
        this.actionsError = null
        
        console.log(`Fetching actions for ${service.service} from ${service.url}`)
        
        const proxyUrl = this.getProxyUrl(service.url)
        const response = await axios.get(proxyUrl)
        
        if (response.data && response.data.Actions && Array.isArray(response.data.Actions)) {
          this.actions = response.data.Actions
          console.log(`Found ${this.actions.length} actions for ${service.service}`)
          
          // Output to console as requested
          console.log(`\n=== ${service.service} Actions ===`)
          this.actions.forEach(action => {
            console.log(`${action.Name} - Write: ${action.Annotations?.Properties?.IsWrite}, List: ${action.Annotations?.Properties?.IsList}, PermMgmt: ${action.Annotations?.Properties?.IsPermissionManagement}, TagOnly: ${action.Annotations?.Properties?.IsTaggingOnly}`)
          })
          console.log(`=== End of ${service.service} Actions ===\n`)
        } else {
          this.actionsError = `No actions found for ${service.service}`
        }
      } catch (err) {
        this.actionsError = `Failed to fetch actions for ${service.service}: ${err.message}`
        console.error('Error fetching actions:', err)
      } finally {
        this.loadingActions = false
      }
    },

    selectService(service) {
      this.selectedService = service
      this.actions = []
      this.actionsError = null
      this.resetFilters()
      this.fetchActions(service)
    },

    clearSelection() {
      this.selectedService = null
      this.actions = []
      this.actionsError = null
      this.resetFilters()
    },

    updateFilters(newFilters) {
      this.filters = { ...newFilters }
    },

    resetFilters() {
      this.filters = {
        showWriteOnly: false,
        showListOnly: false,
        showPermissionMgmt: false,
        showTaggingOnly: false,
        showDeleteOnly: false
      }
    },

    getProxyUrl(awsUrl) {
      // Use proxy in both dev and production
      if (awsUrl.startsWith('https://servicereference.us-east-1.amazonaws.com/')) {
        const baseURL = import.meta.env.DEV 
          ? '/api/servicereference'
          : import.meta.env.VITE_PROXY_URL || '/api/servicereference'
        return awsUrl.replace('https://servicereference.us-east-1.amazonaws.com', baseURL)
      }
      return awsUrl
    }
  }
})