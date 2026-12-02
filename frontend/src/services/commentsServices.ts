import type { Comment, CommentInput } from "@/types/Comments";

const API_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8080";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_URL}${url}`, {
        ...options, 
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...options?.headers
        }
    })

    if(!response.ok) {
        const message = await response.text();
        throw new Error(message || `Request failed with status ${response.status}`);
    }

    if(response.status === 204) {
        return undefined as T;
    }

    return response.json() as Promise<T>;
}

export const commentsServices = {
    getByRecipe(recipeId: string): Promise<Comment[]> {
        return request(`/recipes/${recipeId}/comments`);
    },

    create(recipeId: string, commentData: CommentInput): Promise<Comment> {
        return request(`/recipes/${recipeId}/comments`, {
            method: "POST",
            body: JSON.stringify(commentData)
        })
    },

    update(commentId: string, commentData: CommentInput): Promise<Comment> {
        return request(`/recipes/comments/${commentId}`, {
            method: "PUT",
            body: JSON.stringify(commentData)
        })
    },

    delete(commentId: string): Promise<void> {
        return request(`/recipes/comments/${commentId}`, {
            method: "DELETE"
        })
    }
}