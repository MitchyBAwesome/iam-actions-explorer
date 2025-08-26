<template>
  <div class="service-selector">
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
</template>

<script>
export default {
  name: 'ServiceSelector',
  props: {
    services: {
      type: Array,
      required: true
    }
  },
  emits: ['service-selected'],
  data() {
    return {
      searchQuery: '',
      showDropdown: false,
      highlightedIndex: -1
    }
  },
  computed: {
    filteredServices() {
      if (!this.searchQuery) {
        return this.services.slice(0, 10)
      }
      return this.services.filter(service =>
        service.service.toLowerCase().includes(this.searchQuery.toLowerCase())
      ).slice(0, 10)
    }
  },
  methods: {
    selectService(service) {
      this.searchQuery = service.service
      this.showDropdown = false
      this.highlightedIndex = -1
      this.$emit('service-selected', service)
    },
    
    handleBlur() {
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
    },
    
    reset() {
      this.searchQuery = ''
      this.showDropdown = false
      this.highlightedIndex = -1
    }
  }
}
</script><style scoped>

.service-selector {
  width: 100%;
  max-width: 500px;
}

.service-selector label {
  display: block;
  margin-bottom: 12px;
  font-weight: 600;
  color: #232f3e;
  text-align: center;
  font-size: 1.1rem;
}

.dropdown-container {
  position: relative;
  width: 100%;
}

.service-input {
  width: 100%;
  padding: 16px 20px;
  border: 2px solid #ddd;
  border-radius: 12px;
  font-size: 18px;
  background: white;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.service-input:focus {
  outline: none;
  border-color: #ff9900;
  box-shadow: 0 0 0 3px rgba(255, 153, 0, 0.1), 0 4px 12px rgba(0,0,0,0.15);
}

.dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #ddd;
  border-top: none;
  border-radius: 0 0 12px 12px;
  max-height: 300px;
  overflow-y: auto;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.dropdown-item {
  padding: 14px 20px;
  cursor: pointer;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.2s ease;
  font-size: 16px;
}

.dropdown-item:hover,
.dropdown-item.highlighted {
  background-color: #f8f9fa;
}

.dropdown-item:last-child {
  border-bottom: none;
}

.dropdown.no-results {
  padding: 14px 20px;
  color: #666;
  font-style: italic;
  font-size: 16px;
}
</style>