<script setup lang="ts">
import { computed, ref } from 'vue'
import RecipeDetails from '../components/RecipeDetails.vue'
import RecipeForm from '../components/RecipeForm.vue'
import RecipeList from '../components/RecipeList.vue'
import { currentUser } from '../services/authenticationsServices'
import { recipeServices } from '../services/recipeServices'

const selectedRecipeId = ref<string | null>(null)
const editing = ref(false)
const listVersion = ref(0)
const error = ref('')
const recipeList = ref<InstanceType<typeof RecipeList> | null>(null)
const mode = ref<'public' | 'mine'>('public')

const isAdmin = computed(() => currentUser.value?.role?.toLowerCase() === 'admin')

function changeMode(newMode: 'public' | 'mine') {
  mode.value = newMode
  selectedRecipeId.value = null
  editing.value = false
  error.value = ''
}

function selectRecipe(id: string) {
  selectedRecipeId.value = id
  editing.value = false
  error.value = ''
}

function createRecipe() {
  if (isAdmin.value) {
    error.value = 'Admin accounts cannot post new recipes.'
    return
  }

  selectedRecipeId.value = null
  editing.value = true
  error.value = ''
}

function recipeSaved() {
  editing.value = false
  selectedRecipeId.value = null
  listVersion.value++
  recipeList.value?.loadRecipes()
}

async function deleteRecipe() {
  if (!selectedRecipeId.value || !window.confirm('Delete this recipe?')) return

  error.value = ''
  try {
    await recipeServices.delete(selectedRecipeId.value)
    selectedRecipeId.value = null
    editing.value = false
    listVersion.value++
    recipeList.value?.loadRecipes()
  } catch (err) {
    error.value = 'Could not delete recipe'
    console.error(err)
  }
}
</script>

<template>
  <main>
    <div class="page-heading">
      <h1>{{ mode === 'public' ? 'Public recipes' : 'My recipes' }}</h1>

      <div>
        <button type="button" @click="changeMode('public')">
          Public recipes
        </button>

        <button id="myRecipesBtn" type="button" @click="changeMode('mine')">
          My recipes
        </button>

        <button
          v-if="!isAdmin"
          id="addNewRecipeBtn"
          type="button"
          @click="createRecipe"
        >
          Add recipe
        </button>
      </div>
    </div>
    <p v-if="error" role="alert">{{ error }}</p>
    <div class="content-grid">
      <RecipeList ref="recipeList" :key="listVersion" :mode="mode" @select="selectRecipe" />
      <RecipeDetails
        v-if="selectedRecipeId && !editing"
        :recipe-id="selectedRecipeId"
        :mine="mode === 'mine'"
        @edit="editing = true"
        @deleted="deleteRecipe"
      />
      <RecipeForm
        v-else-if="editing"
        :recipe-id="selectedRecipeId"
        :user-role="currentUser?.role"
        @saved="recipeSaved"
        @cancel="editing = false"
      />
      <p v-else class="empty-state">Select a recipe to see its details or add a new recipe</p>
    </div>
  </main>
</template>