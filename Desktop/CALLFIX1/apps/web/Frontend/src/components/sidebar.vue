<template>
    <div class="sidebar">
      <router-link
        to="/admin"
        class="sidebar-item"
        :class="{ active: isActive('/admin') }"
      >
        <i class="fas fa-tachometer-alt"></i> Dashboard
      </router-link>
  
      <router-link
        to="/admin/form"
        class="sidebar-item"
        :class="{ active: isActive('/admin/form') }"
      >
        <i class="fas fa-clipboard-list"></i> Candidates Form
      </router-link>
  
      <router-link
        to="/admin/jobs"
        class="sidebar-item"
        :class="{ active: isActive('/admin/jobs') }"
      >
        <i class="fas fa-briefcase"></i> Jobs
      </router-link>
  
      <router-link
        to="/admin/users"
        class="sidebar-item"
        :class="{ active: isActive('/admin/users') }"
      >
        <i class="fas fa-users"></i> Users
      </router-link>
    </div>
  </template>
  
  <script setup>
  import { useRoute } from 'vue-router'
  import { computed } from 'vue'
  
  const route = useRoute()
  
  function isActive(path) {
    return route.path.startsWith(path)
  }
  </script>
  
  <style scoped>
  .sidebar {
    width: 250px;
    background-color: #f5f5f5;
    padding: 20px;
    height: 100vh;
  }
  
  .sidebar-item {
    display: block;
    padding: 10px;
    color: #333;
    text-decoration: none;
  }
  
  .sidebar-item.active {
    background-color: #007bff;
    color: #fff;
    border-radius: 4px;
  }
  </style>
  