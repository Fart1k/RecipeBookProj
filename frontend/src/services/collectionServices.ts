import type { RecipeSummary } from "@/types/Recipe";

export interface CollectionSummary {
    id: string
    CollectionName: string
    CollectionDescription: string | null
}

export interface Collection extends CollectionSummary {
    RecipeIds: string[]
}

export interface CollectionInput {
    CollectionName: string
    CollectionDescription: string
    RecipeIds: string[]
}

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080'

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...options?.headers
        }
    })

    if (!response.ok) {
        const result = await response.json().catch(() => null)
        throw new Error(result?.error || `Request failed: ${response.status}`)
    }

    if (response.status === 204) {
        return undefined as T
    }

    return response.json() as Promise<T>
}

export const collectionServices = {
  getMine(): Promise<CollectionSummary[]> {
    return request('/userrecipescollections/mine')
  },

  getById(id: string): Promise<Collection> {
    return request(`/userrecipescollections/${id}`)
  },

  create(collection: CollectionInput): Promise<Collection> {
    return request('/userrecipescollections/', {
      method: 'POST',
      body: JSON.stringify(collection)
    })
  },

  update(id: string, collection: CollectionInput): Promise<CollectionInput> {
    return request(`/userrecipescollections/${id}`, {
      method: 'PUT',
      body: JSON.stringify(collection)
    })
  },

  delete(id: string): Promise<void> {
    return request(`/userrecipescollections/${id}`, {
      method: 'DELETE'
    })
  },

  getRecipes(id: string): Promise<RecipeSummary[]> {
    return request(`/userrecipescollections/${id}/recipes`)
  },

  addRecipe(collectionId: string, recipeId: string): Promise<void> {
    return request(
      `/userrecipescollections/${collectionId}/recipe/${recipeId}`,
      { method: 'PUT' }
    )
  },

  removeRecipe(collectionId: string, recipeId: string): Promise<void> {
    return request(
      `/userrecipescollections/${collectionId}/recipe/${recipeId}`,
      { method: 'DELETE' }
    )
  }
}