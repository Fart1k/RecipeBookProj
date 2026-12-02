import * as express from "express"
import bcrypt from "bcrypt"

const Utilities = {

  filterByName(recipes: any[], query: string) {
    const search = query.trim().toLowerCase();
    if (!search) return recipes;

    return recipes.filter((recipe) =>
      String(recipe.RecipeTitle || "").toLowerCase().includes(search)
    );
  },
};

export default Utilities;

