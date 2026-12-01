<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { collectionServices, type Collection, type CollectionSummary } from '../services/collectionServices'
import { recipeServices } from '../services/recipeServices'
import type { RecipeSummary } from '../types/Recipe'
import CollectionList from '../components/CollectionList.vue'
import CollectionDetails from '../components/CollectionDetails.vue'
import CollectionForm from '../components/CollectionForm.vue'

const collections = ref<CollectionSummary[]>([])
const selectedCollection = ref<Collection | null>(null)
const newRecipeIds = ref<string[]>([])
const collectionRecipes = ref<RecipeSummary[]>([])
const availableRecipes = ref<RecipeSummary[]>([])
const collectionName = ref('')
const collectionDescription = ref('')
const recipeToAdd = ref('')
const loading = ref(false)
const saving = ref(false)
const error = ref('')
const showCollectionForm = ref(false)

function uniqueRecipes(recipes: RecipeSummary[]) {
    const result: RecipeSummary[] = []

    for (const recipe of recipes) {
        const index = result.findIndex(r => r.id === recipe.id)

        if (index === -1) {
            result.push(recipe)
        }
        else {
            result[index] = recipe
        }
    }

    return result
}
function newCollection() {
    selectedCollection.value = null
    collectionRecipes.value = []
    collectionName.value = ''
    collectionDescription.value = ''
    recipeToAdd.value = ''
    newRecipeIds.value = []
    error.value = ''
    showCollectionForm.value = true
}
async function loadCollections() {
    collections.value = await collectionServices.getMine()
}
async function loadData() {
    loading.value = true
    error.value = ''

    try {
        const myCollections = await collectionServices.getMine()
        const publicRecipes = await recipeServices.getAll()
        const myRecipes = await recipeServices.getMine()

        collections.value = myCollections
        availableRecipes.value = uniqueRecipes([
            ...publicRecipes,
            ...myRecipes
        ])
    }
    catch (err) {
        console.error("Loading error:", err)
        error.value = err instanceof Error ? err.message : "Could not load data"
    }
    finally {
        loading.value = false
    }
}
async function selectCollection(id: string) {
    loading.value = true
    error.value = ''

    try {
        const [collection, publicRecipes] = await Promise.all([
            collectionServices.getById(id),
            collectionServices.getRecipes(id)
        ])

        selectedCollection.value = collection
        showCollectionForm.value = false

        const myRecipesInCollection = availableRecipes.value.filter(
            recipe => collection.RecipeIds.includes(recipe.id)
        )

        collectionRecipes.value = uniqueRecipes([
            ...publicRecipes,
            ...myRecipesInCollection
        ])

        collectionName.value = collection.CollectionName
        collectionDescription.value = collection.CollectionDescription ?? ''
        recipeToAdd.value = ''
    }
    catch (err) {
        error.value = err instanceof Error ? err.message : "Could not load collection"
    }
    finally {
        loading.value = false
    }
}
async function saveCollection() {
    if (!collectionName.value.trim()) {
        return
    }

    saving.value = true
    error.value = ''

    try {
        const data = {
            CollectionName: collectionName.value.trim(),
            CollectionDescription: collectionDescription.value,
            RecipeIds: selectedCollection.value ? selectedCollection.value.RecipeIds : newRecipeIds.value
        }

        if (selectedCollection.value) {
            const id = selectedCollection.value.id

            await collectionServices.update(id, data)
            await loadCollections()
            await selectCollection(id)
        }
        else {
            await collectionServices.create(data)
            await loadCollections()
            newCollection()
            showCollectionForm.value = false
        }
    }
    catch (err) {
        error.value = err instanceof Error ? err.message : "Could not save collection"
    }
    finally {
        saving.value = false
    }
}
function editCollection() {
    if (!selectedCollection.value) {
        return
    }

    collectionName.value = selectedCollection.value.CollectionName
    collectionDescription.value = selectedCollection.value.CollectionDescription ?? ""
    showCollectionForm.value = true
    error.value = ""
}
async function deleteCollection() {
    if (!selectedCollection.value) {
        return
    }
    if (!window.confirm("Delete this collection?")) {
        return
    }

    saving.value = true
    error.value = ''

    try {
        await collectionServices.delete(selectedCollection.value.id)
        newCollection()
        showCollectionForm.value = false
        await loadCollections()
    }
    catch (err) {
        error.value = err instanceof Error ? err.message : "Could not delete collection"
    }
    finally {
        saving.value = false
    }
}
async function addRecipe() {
    if (!selectedCollection.value || !recipeToAdd.value) return

    saving.value = true
    error.value = ''

    try {
        await collectionServices.addRecipe(
            selectedCollection.value.id,
            recipeToAdd.value
        )

        await selectCollection(selectedCollection.value.id)
    }
    catch (err) {
        error.value = err instanceof Error ? err.message : "Could not add recipe"
    }
    finally {
        saving.value = false
    }
}
async function removeRecipe(recipeId: string) {
    if (!selectedCollection.value) {
        return
    }

    saving.value = true
    error.value = ""

    try {
        await collectionServices.removeRecipe(
            selectedCollection.value.id,
            recipeId
        )

        await selectCollection(selectedCollection.value.id)
    }
    catch (err) {
        error.value = err instanceof Error ? err.message : "Could not remove recipe"
    }
    finally {
        saving.value = false
    }
}

onMounted(loadData)
</script>

<template>
    <main>
        <div class="page-heading">
            <h1>My collections</h1>
            <button id="newCollectionButton" type="button" @click="newCollection">New collection</button>
        </div>

        <p v-if="error" role="alert">{{ error }}</p>
        <p v-if="loading">Loading...</p>

        <div class="content-grid">
            <CollectionList :collections="collections" @select="selectCollection" />

            <CollectionDetails v-if="selectedCollection && !showCollectionForm" :collection="selectedCollection"
                :recipes="collectionRecipes" :available-recipes="availableRecipes" v-model:recipe-to-add="recipeToAdd"
                :saving="saving" @edit="editCollection" @delete-collection="deleteCollection" @add-recipe="addRecipe"
                @remove-recipe="removeRecipe" />

            <CollectionForm v-if="showCollectionForm" :collection="selectedCollection"
                :available-recipes="availableRecipes" v-model:collection-name="collectionName"
                v-model:collection-description="collectionDescription" v-model:new-recipe-ids="newRecipeIds"
                :saving="saving" @save="saveCollection" @cancel="showCollectionForm = false" />
        </div>
    </main>
</template>
