import { db } from "../db";
import Utilities from "./Utilities";

const RecipeController = {
    
  async searchByName(req: any, res: any) {
    const query = String(req.query?.name || "");
    const recipes = await db.recipes.findAll();
    const results = Utilities.filterByName(recipes, query);

    return res.status(200).json(results);
  },
};

export default RecipeController;