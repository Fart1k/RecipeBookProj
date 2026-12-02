<script setup lang="ts">
import { ref, watch } from 'vue';
import { currentUser } from "@/services/authenticationsServices.ts";
import { commentsServices } from "@/services/commentsServices.ts";
import type { Comment, CommentInput } from "@/types/Comments.ts";

const props = defineProps<{
    recipeId: string
}>()

const emit = defineEmits<{
    changed: []
}>()

const comments = ref<Comment[]>([])
const commentText = ref("")
const rating = ref(5)
const editingId = ref<string | null>(null)
const loading = ref(false)
const saving = ref(false)
const error = ref("")

async function loadComments() {
    loading.value = true
    error.value = ""

    try {
        comments.value = await commentsServices.getByRecipe(props.recipeId)
    }
    catch (err) {
        error.value = err instanceof Error ? err.message : "Could not load comments"
    } 
    finally {
        loading.value = false
    }
}

function editComment(comment: Comment) {
    editingId.value = comment.id
    commentText.value = comment.CommentBody
    rating.value = comment.Rating ?? 5
}

function cancelEdit() {
    editingId.value = null
    commentText.value = ""
    rating.value = 5
}

async function saveComment() {
    if(!commentText.value.trim()) {
        return
    }

    saving.value = true
    error.value = ""

    try {
        const commentData = {
            rating: rating.value,
            commentText: commentText.value
        }

        if(editingId.value) {
            await commentsServices.update(editingId.value, commentData as CommentInput)
        }
        else {
            await commentsServices.create(props.recipeId, commentData as CommentInput)
        }

        cancelEdit()
        await loadComments()
        emit("changed")
    }
    catch (err) {
        error.value = err instanceof Error ? err.message : "Could not save comment"
        console.log(err)
    }
    finally {
        saving.value = false
    }
}

async function deleteComment(commentId: string) {
    if (!window.confirm("Are you sure you want to delete this comment?")) {
        return
    }

    saving.value = true
    error.value = ""

    try {
        await commentsServices.delete(commentId)

        await loadComments()
        emit("changed")
    }
    catch (err) {
        error.value = err instanceof Error ? err.message : "Could not delete comment"
    }
    finally {
        saving.value = false
    }
}

watch(() => props.recipeId, () => {
    cancelEdit()
    loadComments()
}, {immediate: true})
</script>

<template>
    <fieldset class="comments-section">
        <legend>Comments and Ratings</legend>

        <p v-if="loading">Loading comments...</p>
        <p v-if="error" role="alert">{{ error }}</p>

        <p v-if="!loading && comments.length === 0">No comments yet.</p>

        <div v-for="comment in comments" :key="comment.id" class="sunken-panel comment-box">
            <p>
                <strong>{{ comment.User?.UserName || "User" }}</strong>
                - Rating: {{ comment.Rating ?? "-" }} / 5
            </p>

            <p class="comment-text">
                {{ comment.CommentBody }}
            </p>

            <div v-if="currentUser?.id === comment.Author" class="comment-actions">
                <button type="button" :disabled="saving" @click="editComment(comment)">Edit</button>
                <button type="button" :disabled="saving" @click="deleteComment(comment.id)">Delete</button>
            </div>
        </div>
        <hr>

        <h3>{{ editingId ? "Edit Comment" : "Add Comment" }}</h3>

        <form @submit.prevent="saveComment">
            <div class="field-row-stacked comment-field">
                <label for="comment-rating">Rating</label>

                <select id="comment-rating" v-model.number="rating">
                    <option v-for="number in 5" :key="number" :value="number">
                        {{ number }} / 5
                    </option>
                </select>
            </div>

            <div class="field-row-stacked comment-field">
                <label for="comment-text">Comment</label>
                
                <textarea id="comment-text" v-model="commentText" rows="4" maxlength="255"></textarea>
            </div>

            <div class="comment-actions">
                <button type="button" :disabled="saving" @click="saveComment">
                    {{ editingId ? "Save changes" : "Post comment" }}
                </button>

                <button v-if="editingId" type="button" :disabled="saving" @click="cancelEdit">Cancel</button>
            </div>
        </form>
    </fieldset>
</template>

<style scoped>

.comments-section {
    margin-top: 16px;
}

.comment-box {
    background: white;
    padding: 10px;
    margin-bottom: 10px;
}

.comment-text {
    white-space: pre-wrap;
}

.comment-field {
    margin-bottom: 12px;
}

.comment-field textarea {
    width: 100%;
    box-sizing: border-box;
}

.comment-actions {
    display: flex;
    gap: 8px;
    margin-top: 8px;
}
</style>