<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { type UserSummary } from '../services/authenticationsServices'

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080'

const users = ref<UserSummary[]>([])
const loading = ref(true)
const error = ref('')

async function loadUsers() {
  loading.value = true
  error.value = ''
  try {
    const response = await fetch(`${API_URL}/users`, {
      credentials: 'include'
    })

    if (!response.ok) {
      const result = await response.json().catch(() => null)
      throw new Error(result?.error || `Request failed with status ${response.status}`)
    }

    users.value = await response.json()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Could not load users'
  } finally {
    loading.value = false
  }
}

onMounted(loadUsers)
</script>

<template>
  <main>
    <div class="page-heading">
      <h1>All Users</h1>
      <button type="button" @click="loadUsers">Refresh</button>
    </div>

    <p v-if="loading">Loading users...</p>
    <p v-else-if="error" role="alert">{{ error }}</p>

    <table v-else>
      <thead>
        <tr>
          <th>Username</th>
          <th>Email</th>
          <th>Role</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="user in users" :key="user.id">
          <td>{{ user.UserName }}</td>
          <td>{{ user.EmailAddress }}</td>
          <td>{{ user.role }}</td>
          <td>{{ user.UserStatus }}</td>
        </tr>
      </tbody>
    </table>
  </main>
</template>