<template>
  <div id="app">
    <nav class="navbar">
      <router-link to="/" class="nav-brand">
        AWS IAM Actions Explorer
      </router-link>
    </nav>
    
    <main class="container">
      <router-view />
    </main>
  </div>
</template>

<script>
export default {
  name: 'App'
}
</script>

<style>
.navbar {
  background: #232f3e;
  padding: 1rem 2rem;
  margin-bottom: 2rem;
  text-align: center;
}

.nav-brand {
  color: white;
  text-decoration: none;
  font-size: 1.5rem;
  font-weight: 600;
  transition: color 0.2s ease;
}

.nav-brand:hover {
  color: #ff9900;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}
</style>