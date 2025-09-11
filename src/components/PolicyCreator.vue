<template>
  <div class="policy-creator">
    <h2>IAM Policy Creator</h2>
    
    <div class="policy-form">
      <div class="form-group">
        <label>Effect:</label>
        <select v-model="policy.effect">
          <option value="Allow">Allow</option>
          <option value="Deny">Deny</option>
        </select>
      </div>

      <div class="form-group">
        <label>Actions:</label>
        <select v-model="selectedAction" @change="addSelectedAction">
          <option value="">Select an action to add</option>
          <option v-for="action in availableActions" :key="action" :value="action">{{ action }}</option>
        </select>
        <div class="selected-actions">
          <span v-for="action in policyActions" :key="action" class="action-tag">
            {{ action }}
            <button @click="removeAction(action)">×</button>
          </span>
        </div>
      </div>

      <div class="form-group">
        <label>Resources:</label>
        <textarea v-model="policy.resources" placeholder="arn:aws:service:region:account:resource/*"></textarea>
      </div>

      <div class="form-group">
        <label>Conditions (optional):</label>
        <div v-for="(condition, index) in policy.conditions" :key="index" class="condition-row">
          <select v-model="condition.operator">
            <option v-for="op in conditionOperators" :key="op" :value="op">{{ op }}</option>
          </select>
          <input v-model="condition.key" placeholder="Condition key">
          <input v-model="condition.value" placeholder="Value">
          <button @click="removeCondition(index)">×</button>
        </div>
        <button @click="addCondition">Add Condition</button>
      </div>
    </div>

    <div class="policy-output">
      <h3>Generated Policy:</h3>
      <pre>{{ generatedPolicy }}</pre>
      <button @click="copyPolicy">Copy Policy</button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PolicyCreator',
  props: {
    currentService: String,
    availableActions: Array
  },
  data() {
    return {
      selectedAction: '',
      policy: {
        effect: 'Allow',
        resources: '*',
        conditions: []
      },
      policyActions: [],
      conditionOperators: [
        'StringEquals', 'StringNotEquals', 'StringLike', 'StringNotLike',
        'NumericEquals', 'NumericNotEquals', 'NumericLessThan', 'NumericGreaterThan',
        'DateEquals', 'DateNotEquals', 'DateLessThan', 'DateGreaterThan',
        'Bool', 'IpAddress', 'NotIpAddress', 'ArnEquals', 'ArnLike'
      ]
    }
  },
  computed: {
    generatedPolicy() {
      const statement = {
        Effect: this.policy.effect,
        Action: this.policyActions.length ? this.policyActions : ['*'],
        Resource: this.policy.resources.split('\n').filter(r => r.trim())
      };

      if (this.policy.conditions.length) {
        statement.Condition = {};
        this.policy.conditions.forEach(cond => {
          if (cond.operator && cond.key && cond.value) {
            if (!statement.Condition[cond.operator]) {
              statement.Condition[cond.operator] = {};
            }
            statement.Condition[cond.operator][cond.key] = cond.value;
          }
        });
      }

      return JSON.stringify({
        Version: '2012-10-17',
        Statement: [statement]
      }, null, 2);
    }
  },
  methods: {
    addSelectedAction() {
      if (this.selectedAction && !this.policyActions.includes(this.selectedAction)) {
        this.policyActions.push(this.selectedAction);
        this.selectedAction = '';
      }
    },
    removeAction(action) {
      this.policyActions = this.policyActions.filter(a => a !== action);
    },
    addCondition() {
      this.policy.conditions.push({ operator: '', key: '', value: '' });
    },
    removeCondition(index) {
      this.policy.conditions.splice(index, 1);
    },
    copyPolicy() {
      navigator.clipboard.writeText(this.generatedPolicy);
    }
  }
}
</script>

<style scoped>
.policy-creator {
  margin-top: 2rem;
  padding: 1rem;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: bold;
}

.selected-actions {
  margin-bottom: 0.5rem;
}

.action-tag {
  display: inline-block;
  background: #e3f2fd;
  padding: 0.25rem 0.5rem;
  margin: 0.25rem;
  border-radius: 4px;
  font-size: 0.9rem;
}

.action-tag button {
  margin-left: 0.5rem;
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
}

.condition-row {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.condition-row input, .condition-row select {
  flex: 1;
}

.policy-output {
  margin-top: 2rem;
}

.policy-output pre {
  background: #f5f5f5;
  padding: 1rem;
  border-radius: 4px;
  overflow-x: auto;
}

select, input, textarea {
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
}

textarea {
  width: 100%;
  min-height: 60px;
  resize: vertical;
}

button {
  padding: 0.5rem 1rem;
  background: #1976d2;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

button:hover {
  background: #1565c0;
}

button:disabled {
  background: #ccc;
  cursor: not-allowed;
}
</style>
