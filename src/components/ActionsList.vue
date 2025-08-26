<template>
  <div class="actions-list">
    <div 
      v-for="action in actions" 
      :key="action.Name"
      class="action-item"
      :class="{ 'has-details': hasAdditionalInfo(action) }"
      @click="hasAdditionalInfo(action) ? toggleExpanded(action.Name) : null"
    >
      <div class="action-header">
        <div class="action-name-row">
          <div class="action-name">{{ action.Name }}</div>
        </div>
        
        <div class="action-badges">
          <span v-if="action.Annotations?.Properties?.IsWrite" class="badge write" title="Provides permissions to modify resources, which may include tag modifications.">
            Write
          </span>
          <span v-if="action.Annotations?.Properties?.IsList" class="badge list" title="Provides permissions to discover and list resources, including basic metadata, without accessing resource contents.">
            List
          </span>
          <span v-if="action.Annotations?.Properties?.IsPermissionManagement" class="badge permission" title="Provides permissions to modify IAM permissions or access credentials.">
            Permission Mgmt
          </span>
          <span v-if="action.Annotations?.Properties?.IsTaggingOnly" class="badge tagging" title="Provides permissions only for modifying tags.">
            Tagging Only
          </span>
          <span v-if="action.Name.toLowerCase().includes('delete')" class="badge delete" title="Provides permissions to delete resources">
            Delete
          </span>
          <span v-if="!action.Annotations?.Properties?.IsWrite && !action.Annotations?.Properties?.IsList" class="badge read" title="This action reads resources">
            Read
          </span>
        </div>
      </div>

      <!-- Expanded Details -->
      <div v-if="expandedActions.has(action.Name)" class="action-details">
        
        <!-- Resources -->
        <div v-if="action.Resources && action.Resources.length > 0" class="detail-section">
          <h4 class="detail-title">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M2 3a1 1 0 011-1h10a1 1 0 011 1v10a1 1 0 01-1 1H3a1 1 0 01-1-1V3z"/>
            </svg>
            Resources ({{ action.Resources.length }})
          </h4>
          <div class="resource-list">
            <span 
              v-for="resource in action.Resources" 
              :key="resource.Name"
              class="resource-tag"
            >
              {{ resource.Name }}
            </span>
          </div>
        </div>

        <!-- Condition Keys -->
        <div v-if="action.ActionConditionKeys && action.ActionConditionKeys.length > 0" class="detail-section">
          <h4 class="detail-title">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 1a7 7 0 100 14A7 7 0 008 1zM7 4a1 1 0 112 0v4a1 1 0 11-2 0V4zM8 11a1 1 0 100 2 1 1 0 000-2z"/>
            </svg>
            Condition Keys ({{ action.ActionConditionKeys.length }})
          </h4>
          <div class="condition-keys-list">
            <code 
              v-for="key in action.ActionConditionKeys" 
              :key="key"
              class="condition-key"
              :title="`Condition key: ${key}`"
            >
              {{ key }}
            </code>
          </div>
        </div>

        <!-- Support Information -->
        <div v-if="action.SupportedBy" class="detail-section">
          <h4 class="detail-title">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 1a7 7 0 100 14A7 7 0 008 1zM6.5 5a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0zM8 7a1 1 0 011 1v3a1 1 0 11-2 0V8a1 1 0 011-1z"/>
            </svg>
            AWS Tool Support
          </h4>
          <div class="support-details">
            <div class="support-item" :class="{ supported: action.SupportedBy['IAM Access Analyzer Policy Generation'] }">
              <span class="support-status">
                {{ action.SupportedBy['IAM Access Analyzer Policy Generation'] ? '✓' : '✗' }}
              </span>
              IAM Access Analyzer Policy Generation
            </div>
            <div class="support-item" :class="{ supported: action.SupportedBy['IAM Action Last Accessed'] }">
              <span class="support-status">
                {{ action.SupportedBy['IAM Action Last Accessed'] ? '✓' : '✗' }}
              </span>
              IAM Action Last Accessed
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'

export default {
  name: 'ActionsList',
  props: {
    actions: {
      type: Array,
      required: true
    }
  },
  setup() {
    const expandedActions = ref(new Set())

    const toggleExpanded = (actionName) => {
      if (expandedActions.value.has(actionName)) {
        expandedActions.value.delete(actionName)
      } else {
        expandedActions.value.add(actionName)
      }
      // Trigger reactivity
      expandedActions.value = new Set(expandedActions.value)
    }

    const hasAdditionalInfo = (action) => {
      return (action.Resources && action.Resources.length > 0) ||
             (action.ActionConditionKeys && action.ActionConditionKeys.length > 0) ||
             action.SupportedBy
    }

    const getInfoCount = (action) => {
      let count = 0
      if (action.Resources && action.Resources.length > 0) count++
      if (action.ActionConditionKeys && action.ActionConditionKeys.length > 0) count++
      if (action.SupportedBy) count++
      return count
    }

    return {
      expandedActions,
      toggleExpanded,
      hasAdditionalInfo,
      getInfoCount
    }
  }
}
</script><style sc
oped>
.actions-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.action-item {
  background: white;
  border: 1px solid #e9ecef;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.2s ease;
  position: relative;
}

.action-item:hover {
  border-color: #ff9900;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  transform: translateY(-1px);
}

.action-item.has-details {
  cursor: pointer;
}

.action-item.has-details::after {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  width: 4px;
  height: 100%;
  background: linear-gradient(to bottom, #e3f2fd, #fff3e0, #f5f5f5);
  opacity: 0;
  transition: opacity 0.2s ease;
}

.action-item.has-details:hover::after {
  opacity: 0.6;
}

.action-header {
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  border-radius: 12px 12px 0 0;
}

.action-header:hover {
  background-color: #f8f9fa;
}

.action-item:hover .action-header {
  background-color: #f0f8ff;
}

.action-name-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.action-name {
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 16px;
  font-weight: 600;
  color: #232f3e;
}

.action-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.action-details {
  border-top: 1px solid #e9ecef;
  background-color: #f8f9fa;
  padding: 16px;
}

.detail-section {
  margin-bottom: 16px;
}

.detail-section:last-child {
  margin-bottom: 0;
}

.detail-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: #232f3e;
  margin-bottom: 8px;
}

.resource-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.resource-tag {
  background: #e3f2fd;
  color: #1565c0;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  border: 1px solid #bbdefb;
}

.condition-keys-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.condition-key {
  background: #fff3e0;
  color: #e65100;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 11px;
  font-family: 'Monaco', 'Menlo', monospace;
  border: 1px solid #ffcc02;
}

.support-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.support-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  padding: 4px 0;
}

.support-item.supported {
  color: #2e7d32;
}

.support-item:not(.supported) {
  color: #d32f2f;
}

.support-status {
  font-weight: bold;
  width: 16px;
  text-align: center;
}

/* Badge styles */
.badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.badge.write {
  background-color: #dc3545;
  color: white;
}

.badge.read {
  background-color: #28a745;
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

/* Responsive design */
@media (max-width: 768px) {
  .action-item:hover {
    transform: none; /* Disable lift effect on mobile */
  }
  
  .condition-keys-list,
  .resource-list {
    flex-direction: column;
  }
}
</style>