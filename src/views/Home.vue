<template>
  <div class="home">
    <div class="header">
      <h1>AWS IAM Actions Explorer</h1>
      <p>Select an AWS service to view its available IAM actions</p>
    </div>

    <div class="main-content">
      <!-- Loading state -->
      <div v-if="store.loading" class="loading">
        Loading AWS services...
      </div>

      <!-- Error state -->
      <div v-if="store.error" class="error">
        {{ store.error }}
      </div>

      <!-- Service selector -->
      <ServiceSelector 
        v-if="!store.loading && store.services.length > 0"
        :services="store.services"
        @service-selected="handleServiceSelected"
      />
    </div>
  </div>
</template>

<script>
import { useAwsServicesStore } from '../stores/awsServices'
import ServiceSelector from '../components/ServiceSelector.vue'
import { useRouter } from 'vue-router'

export default {
  name: 'Home',
  components: {
    ServiceSelector
  },
  setup() {
    const store = useAwsServicesStore()
    const router = useRouter()

    // Fetch services on mount if not already loaded
    if (store.services.length === 0) {
      store.fetchServices()
    }

    const handleServiceSelected = (service) => {
      router.push(`/service/${encodeURIComponent(service.service)}`)
    }

    return {
      store,
      handleServiceSelected
    }
  }
}
</script>
<style sc
oped>
.home {
  min-height: 80vh;
  display: flex;
  flex-direction: column;
}

.header {
  text-align: center;
  margin-bottom: 60px;
}

.header h1 {
  color: #232f3e;
  margin-bottom: 10px;
  font-size: 2.5rem;
}

.header p {
  color: #666;
  font-size: 1.2rem;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  max-width: 600px;
  margin: 0 auto;
  width: 100%;
  padding: 0 20px;
}

.loading, .error {
  text-align: center;
  padding: 20px;
  width: 100%;
}

.error {
  background-color: #fee;
  border: 1px solid #fcc;
  color: #c33;
  border-radius: 5px;
  margin-bottom: 20px;
}

@media (max-width: 768px) {
  .header h1 {
    font-size: 2rem;
  }
  
  .header p {
    font-size: 1rem;
  }
  
  .main-content {
    padding: 0 15px;
  }
}
</style>