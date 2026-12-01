<script setup lang="ts">
import type { CollectionSummary } from '../services/collectionServices'

defineProps<{ collections: CollectionSummary[] }>()

const emit = defineEmits<{
    select: [id: string]
}>()
</script>

<template>
    <div class="window">
        <div class="title-bar">
            <div class="title-bar-text">Collections</div>
        </div>

        <div class="window-body">
            <p v-if="collections.length === 0">No collections found.</p>

            <ul v-else class="tree-view">
                <li v-for="collection in collections" :key="collection.id">
                    <button :id="collection.CollectionName" type="button" @click="emit('select', collection.id)">
                        {{ collection.CollectionName }}
                    </button>
                </li>
            </ul>
        </div>
    </div>
</template>
