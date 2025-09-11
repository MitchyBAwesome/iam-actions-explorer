<template>
  <div class="container">
    <div class="header">
      <h1>AWS IAM Actions Viewer</h1>
      <p>Select an AWS service to view its available IAM actions</p>
    </div>

    <!-- Loading state -->
    <div v-if="loading" class="loading">
      Loading AWS services...
    </div>

    <!-- Error state -->
    <div v-if="error" class="error">
      {{ error }}
    </div>

    <!-- Service selector -->
    <div v-if="!loading && services.length > 0" class="service-selector">
      <label for="service-search">Choose AWS Service ({{ services.length }} available):</label>
      <div class="dropdown-container">
        <input
          id="service-search"
          v-model="searchQuery"
          type="text"
          placeholder="Type to search services..."
          class="service-input"
          @focus="showDropdown = true"
          @blur="handleBlur"
          @keydown="handleKeydown"
        />
        <div v-if="showDropdown && filteredServices.length > 0" class="dropdown">
          <div
            v-for="(service, index) in filteredServices"
            :key="service.service"
            :class="['dropdown-item', { highlighted: index === highlightedIndex }]"
            @mousedown="selectService(service)"
            @mouseenter="highlightedIndex = index"
          >
            {{ service.service }}
          </div>
        </div>
        <div v-if="showDropdown && filteredServices.length === 0 && searchQuery" class="dropdown no-results">
          No services found matching "{{ searchQuery }}"
        </div>
      </div>
    </div>

    <!-- Actions for selected service -->
    <div v-if="selectedService" class="actions-section">
      <div class="actions-layout">
        <!-- Left column - Actions list -->
        <div class="actions-column">
          <div class="actions-header">
            <h2>{{ selectedService.service }} Actions</h2>
            <div class="actions-count">
              {{ actions.length }} actions found
            </div>
          </div>
          
          <button @click="clearSelection" class="back-button">
            ← Choose Different Service
          </button>

          <div v-if="loadingActions" class="loading">
            Loading actions for {{ selectedService.service }}...
          </div>

          <div v-if="actionsError" class="error">
            {{ actionsError }}
          </div>

          <!-- Filter controls -->
          <div v-if="actions.length > 0" class="filter-controls">
            <h3>Filter by Properties:</h3>
            <div class="filter-badges">
              <label class="filter-checkbox">
                <input type="checkbox" v-model="filters.showWriteOnly" />
                <span class="badge write">Write Actions Only</span>
              </label>
              <label class="filter-checkbox">
                <input type="checkbox" v-model="filters.showListOnly" />
                <span class="badge list">List Actions Only</span>
              </label>
              <label class="filter-checkbox">
                <input type="checkbox" v-model="filters.showPermissionMgmt" />
                <span class="badge permission">Permission Management Only</span>
              </label>
              <label class="filter-checkbox">
                <input type="checkbox" v-model="filters.showTaggingOnly" />
                <span class="badge tagging">Tagging Actions Only</span>
              </label>
            </div>
          </div>

          <div v-if="filteredActions.length > 0" class="actions-list">
            <div 
              v-for="action in filteredActions" 
              :key="action.Name"
              :class="['action-item', { selected: selectedActions.includes(action.Name) }]"
              @click="toggleAction(action.Name)"
            >
              <div class="action-name">
                <span class="action-checkbox">{{ selectedActions.includes(action.Name) ? '✓' : '+' }}</span>
                {{ action.Name }}
              </div>
              <div class="action-badges">
                <span v-if="action.Annotations?.Properties?.IsWrite" class="badge write" title="This action modifies resources">
                  Write
                </span>
                <span v-if="action.Annotations?.Properties?.IsList" class="badge list" title="This action lists resources">
                  List
                </span>
                <span v-if="action.Annotations?.Properties?.IsPermissionManagement" class="badge permission" title="This action manages permissions">
                  Permission Mgmt
                </span>
                <span v-if="action.Annotations?.Properties?.IsTaggingOnly" class="badge tagging" title="This action only manages tags">
                  Tagging Only
                </span>
                <span v-if="!action.Annotations?.Properties?.IsWrite && !action.Annotations?.Properties?.IsList" class="badge read" title="This action reads resources">
                  Read
                </span>
              </div>
              <div v-if="action.SupportedBy" class="support-info">
                <small>
                  <strong>Supported by:</strong>
                  <span v-if="action.SupportedBy['IAM Access Analyzer Policy Generation']" class="support-item">Policy Generation</span>
                  <span v-if="action.SupportedBy['IAM Action Last Accessed']" class="support-item">Last Accessed</span>
                  <span v-if="!action.SupportedBy['IAM Access Analyzer Policy Generation'] && !action.SupportedBy['IAM Action Last Accessed']" class="support-item none">None</span>
                </small>
              </div>
            </div>
          </div>
          
          <div v-if="actions.length > 0 && filteredActions.length === 0" class="no-filtered-results">
            No actions match the selected filters. Try adjusting your filter criteria.
          </div>
        </div>

        <!-- Right column - Policy Creator -->
        <div class="policy-column">
          <PolicyCreator 
            v-if="actions.length > 0"
            :current-service="selectedService.service"
            :available-actions="filteredActions.map(a => `${selectedService.service.toLowerCase()}:${a.Name}`)"
            :selected-actions="selectedActions.map(a => `${selectedService.service.toLowerCase()}:${a}`)"
            @update-selected-actions="selectedActions = $event.map(a => a.replace(`${selectedService.service.toLowerCase()}:`, ''))"
          />
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import axios from 'axios'
import PolicyCreator from './components/PolicyCreator.vue'

export default {
  name: 'App',
  components: {
    PolicyCreator
  },
  data() {
    return {
      services: [],
      selectedService: null,
      actions: [],
      loading: true,
      loadingActions: false,
      error: null,
      actionsError: null,
      searchQuery: '',
      showDropdown: false,
      highlightedIndex: -1,
      selectedActions: [],
      filters: {
        showWriteOnly: false,
        showListOnly: false,
        showPermissionMgmt: false,
        showTaggingOnly: false
      }
    }
  },
  computed: {
    filteredServices() {
      if (!this.searchQuery) {
        return this.services.slice(0, 10) // Show first 10 services when no search
      }
      return this.services.filter(service =>
        service.service.toLowerCase().includes(this.searchQuery.toLowerCase())
      ).slice(0, 10) // Limit to 10 results for performance
    },
    
    filteredActions() {
      let filtered = this.actions
      
      if (this.filters.showWriteOnly) {
        filtered = filtered.filter(action => action.Annotations?.Properties?.IsWrite)
      }
      
      if (this.filters.showListOnly) {
        filtered = filtered.filter(action => action.Annotations?.Properties?.IsList)
      }
      
      if (this.filters.showPermissionMgmt) {
        filtered = filtered.filter(action => action.Annotations?.Properties?.IsPermissionManagement)
      }
      
      if (this.filters.showTaggingOnly) {
        filtered = filtered.filter(action => action.Annotations?.Properties?.IsTaggingOnly)
      }
      
      return filtered.sort((a, b) => a.Name.localeCompare(b.Name))
    }
  },
  async mounted() {
    await this.fetchServices()
  },
  methods: {
    async fetchServices() {
      try {
        this.loading = true
        this.error = null
        
        const response = await axios.get('/api/servicereference/')
        this.services = response.data.sort((a, b) => a.service.localeCompare(b.service))
        
        console.log(`Loaded ${this.services.length} AWS services`)
      } catch (err) {
        this.error = `Failed to fetch AWS services: ${err.message}`
        console.error('Error fetching services:', err)
      } finally {
        this.loading = false
      }
    },
    
    async selectService(service) {
      this.selectedService = service
      this.searchQuery = service.service
      this.showDropdown = false
      this.actions = []
      this.actionsError = null
      this.highlightedIndex = -1
      
      await this.fetchActions(service)
    },
    
    async fetchActions(service) {
      try {
        this.loadingActions = true
        this.actionsError = null
        
        console.log(`Fetching actions for ${service.service} from ${service.url}`)
        
        // Convert the AWS URL to use our proxy
        const proxyUrl = this.getProxyUrl(service.url)
        const response = await axios.get(proxyUrl)
        
        if (response.data && response.data.Actions && Array.isArray(response.data.Actions)) {
          // Store the full action objects with annotations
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
    
    getProxyUrl(awsUrl) {
      // Convert AWS URLs to use our proxy
      if (awsUrl.startsWith('https://servicereference.us-east-1.amazonaws.com/')) {
        return awsUrl.replace('https://servicereference.us-east-1.amazonaws.com', '/api/servicereference')
      }
      return awsUrl
    },
    
    clearSelection() {
      this.selectedService = null
      this.actions = []
      this.actionsError = null
      this.searchQuery = ''
      this.showDropdown = false
      this.highlightedIndex = -1
      this.selectedActions = []
      this.filters = {
        showWriteOnly: false,
        showListOnly: false,
        showPermissionMgmt: false,
        showTaggingOnly: false
      }
    },

    toggleAction(actionName) {
      const index = this.selectedActions.indexOf(actionName)
      if (index > -1) {
        this.selectedActions.splice(index, 1)
      } else {
        this.selectedActions.push(actionName)
      }
    },
    
    handleBlur() {
      // Delay hiding dropdown to allow click events to fire
      setTimeout(() => {
        this.showDropdown = false
        this.highlightedIndex = -1
      }, 200)
    },
    
    handleKeydown(event) {
      if (!this.showDropdown) return
      
      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault()
          this.highlightedIndex = Math.min(this.highlightedIndex + 1, this.filteredServices.length - 1)
          break
        case 'ArrowUp':
          event.preventDefault()
          this.highlightedIndex = Math.max(this.highlightedIndex - 1, -1)
          break
        case 'Enter':
          event.preventDefault()
          if (this.highlightedIndex >= 0 && this.filteredServices[this.highlightedIndex]) {
            this.selectService(this.filteredServices[this.highlightedIndex])
          }
          break
        case 'Escape':
          this.showDropdown = false
          this.highlightedIndex = -1
          break
      }
    }
  }
}
</script>

<style scoped>
.actions-layout {
  display: flex;
  gap: 2rem;
  align-items: flex-start;
}

.actions-column {
  flex: 1;
  min-width: 0; /* Allows flex item to shrink below content size */
}

.policy-column {
  width: 400px;
  position: sticky;
  top: 20px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
}

.action-item {
  cursor: pointer;
  transition: all 0.2s ease;
  border-left: 3px solid transparent;
  word-wrap: break-word;
  overflow-wrap: break-word;
}

.action-name {
  word-wrap: break-word;
  overflow-wrap: break-word;
  hyphens: auto;
}

.action-item:hover {
  background-color: #f5f5f5;
  border-left-color: #1976d2;
}

.action-item.selected {
  background-color: #e3f2fd;
  border-left-color: #1976d2;
}

.action-checkbox {
  display: inline-block;
  width: 20px;
  height: 20px;
  line-height: 18px;
  text-align: center;
  border: 1px solid #ddd;
  border-radius: 3px;
  margin-right: 8px;
  font-size: 12px;
  background: white;
}

.action-item.selected .action-checkbox {
  background: #1976d2;
  color: white;
  border-color: #1976d2;
}
</style>