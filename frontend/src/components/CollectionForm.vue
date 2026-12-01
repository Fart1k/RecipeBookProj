<script setup lang="ts">
import { computed } from 'vue'
import type { Collection } from '../services/collectionServices'
import type { RecipeSummary } from '../types/Recipe'

const props = defineProps<{
    collection: Collection | null
    availableRecipes: RecipeSummary[]
    collectionName: string
    collectionDescription: string
    newRecipeIds: string[]
    saving: boolean
}>()

const emit = defineEmits<{
    "update:collectionName": [name: string]
    "update:collectionDescription": [description: string]
    "update:newRecipeIds": [ids: string[]]
    save: []
    cancel: []
}>()

const name = computed({
    get: () => props.collectionName,
    set: (value: string) => emit("update:collectionName", value)
})

const description = computed({
    get: () => props.collectionDescription,
    set: (value: string) => emit("update:collectionDescription", value)
})

const availableForNewCollection = computed(() =>
    props.availableRecipes.filter(recipe => !props.newRecipeIds.includes(recipe.id))
)

const selectedForNewCollection = computed(() =>
    props.availableRecipes.filter(recipe => props.newRecipeIds.includes(recipe.id))
)

function addRecipeToNewCollection(recipeId: string) {
    if (!props.newRecipeIds.includes(recipeId)) {
        emit("update:newRecipeIds", [...props.newRecipeIds, recipeId])
    }
}

function removeRecipeFromNewCollection(recipeId: string) {
    emit("update:newRecipeIds", props.newRecipeIds.filter(id => id !== recipeId))
}
</script>

<template>
    <div class="window collection-form-window">
        <div class="title-bar">
            <div class="title-bar-text">
                {{ collection ? 'Edit Collection' : 'Create Collection' }}
            </div>
            <div class="title-bar-controls">
                <button type="button" aria-label="Close" :disabled="saving" @click="emit('cancel')"></button>
            </div>
        </div>

        <div class="window-body">
            <form @submit.prevent="emit('save')">
                <fieldset>
                    <legend>Collection Details</legend>
                    <div class="field-row-stacked form-field">
                        <label for="collection-name">Collection name</label>
                        <input id="collection-name" v-model.trim="name" type="text" required />
                    </div>
                    <div class="field-row-stacked form-field">
                        <label for="collection-description">Description</label>
                        <textarea id="collection-description" v-model="description" rows="4"></textarea>
                    </div>
                </fieldset>

                <fieldset v-if="!collection" class="recipe-fieldset">
                    <legend>Add Recipes</legend>
                    <div class="recipe-columns">
                        <div class="recipe-panel">
                            <h4>Available recipes</h4>
                            <div class="sunken-panel recipe-scroll">
                                <p v-if="availableForNewCollection.length === 0">No recipes available.</p>
                                <div v-for="recipe in availableForNewCollection" :key="recipe.id" class="recipe-entry">
                                    <span>{{ recipe.RecipeTitle }}</span>
                                    <button type="button" :disabled="saving" @click="addRecipeToNewCollection(recipe.id)">Add</button>
                                </div>
                            </div>
                        </div>

                        <div class="recipe-panel">
                            <h4>Selected recipes ({{ newRecipeIds.length }})</h4>
                            <div class="sunken-panel recipe-scroll">
                                <p v-if="selectedForNewCollection.length === 0">No recipes selected.</p>
                                <div v-for="recipe in selectedForNewCollection" :key="recipe.id" class="recipe-entry">
                                    <span>{{ recipe.RecipeTitle }}</span>
                                    <button type="button" :disabled="saving" @click="removeRecipeFromNewCollection(recipe.id)">Remove</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </fieldset>

                <div class="form-actions">
                    <button id="saveCollectionButton" type="submit" class="default" :disabled="saving">
                        {{ saving ? 'Saving...' : collection ? 'Save changes' : 'Create collection' }}
                    </button>
                    <button type="button" :disabled="saving" @click="emit('cancel')">Cancel</button>
                </div>
            </form>
        </div>
    </div>
</template>

<style scoped>
.collection-form-window {
    max-width: 700px;
    width: 100%;
    margin: 24px auto;
}

.form-field {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
    margin-bottom: 16px;
}

.form-field input,
.form-field textarea {
    width: 100%;
    box-sizing: border-box;
}

.form-field textarea {
    min-height: 100px;
    resize: vertical;
}

.recipe-fieldset {
    margin-top: 16px;
}

.recipe-columns {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
    margin-top: 10px;
}

.recipe-panel {
    min-width: 0;
}

.recipe-panel h4 {
    margin: 0 0 8px;
}

.recipe-scroll {
    background: white;
    height: 190px;
    overflow-y: auto;
    padding: 8px;
}

.recipe-entry {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    padding: 5px 0;
    border-bottom: 1px solid #ddd;
}

.recipe-entry span {
    overflow-wrap: anywhere;
}

.recipe-entry button {
    flex-shrink: 0;
}

.form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 16px;
}

@media (max-width: 600px) {
    .recipe-columns {
        grid-template-columns: 1fr;
    }
}
</style>
