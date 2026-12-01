<script setup lang="ts">
import { computed } from 'vue'
import type { Collection } from '@/services/collectionServices'
import type { RecipeSummary } from '@/types/Recipe';

const props = defineProps<{
    collection: Collection
    recipes: RecipeSummary[]
    availableRecipes: RecipeSummary[]
    recipeToAdd: string
    saving: boolean
}>()

const emit = defineEmits<{
    edit: []
    deleteCollection: []
    addRecipe: []
    removeRecipe: [recipeId: string]
    "update:recipeToAdd": [value: string]
}>()

const selectedRecipe = computed({
    get: () => props.recipeToAdd,
    set: (value: string) => emit("update:recipeToAdd", value)
})

const recipesToAdd = computed(() =>
    props.availableRecipes.filter(
        recipe => !props.collection.RecipeIds.includes(recipe.id)
    )
)
</script>

<template>
    <div class="window">
        <div class="title-bar">
            <div class="title-bar-text">Collection details</div>
        </div>

        <div class="window-body">
            <h3 id="collectionDetailsName" >{{ collection.CollectionName }}</h3>
            <p id="collectionDetailsDescription">
                <strong>Description:</strong>
                {{ collection.CollectionDescription || 'No description' }}
            </p>

            <button id="editCollectionButton" type="button" @click="emit('edit')">Edit</button>
            <button id="deleteCollectionButton" type="button" :disabled="saving" @click="emit('deleteCollection')">Delete</button>

            <hr>
            <h3>Recipes in collection</h3>

            <p v-if="recipes.length === 0">No recipes in this collection.</p>
            <ul v-else>
                <li v-for="recipe in recipes" :key="recipe.id">
                    {{ recipe.RecipeTitle }}
                    <button type="button" :disabled="saving" @click="emit('removeRecipe', recipe.id)">Remove</button>
                </li>
            </ul>

            <h3>Add recipe</h3>
            <select v-model="selectedRecipe">
                <option value="">Select recipe</option>
                <option v-for="recipe in recipesToAdd" :key="recipe.id" :value="recipe.id">
                    {{ recipe.RecipeTitle }}
                </option>
            </select>
            <button type="button" :disabled="!selectedRecipe || saving" @click="emit('addRecipe')">Add recipe</button>
        </div>
    </div>
</template>
