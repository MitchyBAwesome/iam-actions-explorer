<template>
  <div class="service-actions">
    <div v-if="store.selectedService" class="actions-section">
      <div class="actions-header">
        <h2>{{ store.selectedService.service }} Actions</h2>
        <div class="actions-count">
          {{ store.filteredActions.length }} actions found
        </div>
      </div>
      
      <button @click="goHome" class="back-button">
        ← Choose Different Service
      </button>

      <div v-if="store.loadingActions" class="loading">
        Loading actions for {{ store.selectedService.service }}...
      </div>

      <div v-if="store.actionsError" class="error">
        {{ store.actionsError }}
      </div>

      <!-- Filter controls -->
      <ActionFilters 
        v-if="store.actions.length > 0"
        :filters="store.filters"
        @filters-changed="store.updateFilters"
      />

      <!-- Bulk actions -->
      <div v-if="store.filteredActions.length > 0" class="bulk-actions">
        <button @click="expandAll" class="bulk-button">
          Expand All Details
        </button>
        <button @click="collapseAll" class="bulk-button">
          Collapse All
        </button>
      </div>

      <ActionsList 
        v-if="store.filteredActions.length > 0"
        :actions="store.filteredActions"
        ref="actionsListRef"
      />
      
      <div v-if="store.actions.length > 0 && store.filteredActions.length === 0" class="no-filtered-results">
        No actions match the selected filters. Try adjusting your filter criteria.
      </div>
    </div>

    <!-- Service not found -->
    <div v-else class="service-not-found">
      <h2>Service Not Found</h2>
      <p>The requested service could not be found.</p>
      <button @click="goHome" class="back-button">
        ← Back to Service Selection
      </button>
    </div>
  </div>
</template>

<script>
import { useAwsServicesStore } from '../stores/awsServices'
import { useRouter } from 'vue-router'
import { onMounted, watch, ref } from 'vue'
import ActionsList from '../components/ActionsList.vue'
import ActionFilters from '../components/ActionFilters.vue'

export default {
  name: 'ServiceActions',
  components: {
    ActionsList,
    ActionFilters
  },
  props: {
    serviceName: {
      type: String,
      required: true
    }
  },
  setup(props) {
    const store = useAwsServicesStore()
    const router = useRouter()
    const actionsListRef = ref(null)

    const loadService = async () => {
      // Ensure services are loaded
      if (store.services.length === 0) {
        await store.fetchServices()
      }

      // Find and select the service
      const service = store.serviceByName(decodeURIComponent(props.serviceName))
      if (service) {
        store.selectService(service)
      }
    }

    const goHome = () => {
      store.clearSelection()
      router.push('/')
    }

    const expandAll = () => {
      if (actionsListRef.value) {
        store.filteredActions.forEach(action => {
          actionsListRef.value.expandedActions.add(action.Name)
        })
        actionsListRef.value.expandedActions = new Set(actionsListRef.value.expandedActions)
      }
    }

    const collapseAll = () => {
      if (actionsListRef.value) {
        actionsListRef.value.expandedActions.clear()
        actionsListRef.value.expandedActions = new Set()
      }
    }

    // Load service on mount
    onMounted(loadService)

    // Watch for route changes
    watch(() => props.serviceName, loadService)

    return {
      store,
      goHome,
      expandAll,
      collapseAll,
      actionsListRef
    }
  }
}
</script>

<style scoped>
.service-not-found {
  text-align: center;
  padding: 40px 20px;
}

.service-not-found h2 {
  color: #232f3e;
  margin-bottom: 10px;
}

.service-not-found p {
  color: #666;
  margin-bottom: 20px;
}

.bulk-actions {
  display: flex;
  gap: 10px;
  margin: 20px 0;
  justify-content: flex-end;
}

.bulk-button {
  background: #f8f9fa;
  border: 1px solid #dee2e6;
  color: #495057;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.bulk-button:hover {
  background: #e9ecef;
  border-color: #adb5bd;
}

.bulk-button:active {
  background: #dee2e6;
}
</style>