<template>
  <div class="filter-controls">
    <h3>Filter by Properties:</h3>
    <div class="filter-badges">
      <label class="filter-checkbox">
        <input type="checkbox" v-model="localFilters.showWriteOnly" @change="updateFilters" />
        <span class="badge write">Write Actions Only</span>
      </label>
      <label class="filter-checkbox">
        <input type="checkbox" v-model="localFilters.showListOnly" @change="updateFilters" />
        <span class="badge list">List Actions Only</span>
      </label>
      <label class="filter-checkbox">
        <input type="checkbox" v-model="localFilters.showPermissionMgmt" @change="updateFilters" />
        <span class="badge permission">Permission Management Only</span>
      </label>
      <label class="filter-checkbox">
        <input type="checkbox" v-model="localFilters.showTaggingOnly" @change="updateFilters" />
        <span class="badge tagging">Tagging Actions Only</span>
      </label>
      <label class="filter-checkbox">
        <input type="checkbox" v-model="localFilters.showDeleteOnly" @change="updateFilters" />
        <span class="badge delete">Delete Actions Only</span>
      </label>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ActionFilters',
  props: {
    filters: {
      type: Object,
      required: true
    }
  },
  emits: ['filters-changed'],
  data() {
    return {
      localFilters: { ...this.filters }
    }
  },
  watch: {
    filters: {
      handler(newFilters) {
        this.localFilters = { ...newFilters }
      },
      deep: true
    }
  },
  methods: {
    updateFilters() {
      this.$emit('filters-changed', { ...this.localFilters })
    }
  }
}
</script>

<style scoped>
.filter-controls {
  margin: 20px 0;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.filter-controls h3 {
  margin: 0 0 15px 0;
  color: #232f3e;
  font-size: 16px;
}

.filter-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.filter-checkbox {
  display: flex;
  align-items: center;
  cursor: pointer;
  user-select: none;
}

.filter-checkbox input[type="checkbox"] {
  margin-right: 8px;
  cursor: pointer;
}

.badge {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  transition: all 0.2s ease;
}

.badge.write {
  background-color: #dc3545;
  color: white;
}

.badge.list {
  background-color: #007bff;
  color: white;
}

.badge.permission {
  background-color: #fd7e14;
  color: white;
}

.badge.tagging {
  background-color: #6f42c1;
  color: white;
}

.badge.delete {
  background-color: #dc3545;
  color: white;
  border: 1px solid #c82333;
}

.filter-checkbox:hover .badge {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

@media (max-width: 768px) {
  .filter-badges {
    flex-direction: column;
    gap: 8px;
  }
}
</style>