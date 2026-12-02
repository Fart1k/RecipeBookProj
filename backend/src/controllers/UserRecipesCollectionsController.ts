import * as express from "express";
import { db } from "../db.ts";
import Utilities from "./Utilities.ts";
import { v7 as uuidv7 } from "uuid";

const UserRecipesCollectionsController = {
    async create(req: express.Request, res: express.Response) {
        const userId = (req as any).user?.id;
        if (!userId) {
            return res.status(401).send({ error: "Unauthorized: Missing user token" });
        }

        const { CollectionName, CollectionDescription, RecipeIds } = req.body;
        if (!CollectionName || !Array.isArray(RecipeIds)) {
            return res.status(400).send({ error: "Missing or invalid data" });
        }

        try {
            const created = await db.userRecipesCollection.create({
                id: uuidv7(),
                CollectionName,
                CollectionDescription: CollectionDescription || "",
                UserId: userId,
                RecipeIds
            });

            return res
                .location(`${Utilities.getBaseURL(req)}/userrecipescollections/${created.id}`)
                .status(201)
                .json(created);
        } catch (error) {
            console.error("Create collection error:", error);
            return res.status(500).send({ error: "Internal server error" });
        }
    },

    async getAll(req: express.Request, res: express.Response) {
        const collections = await db.userRecipesCollection.findAll();
        return res.status(200).json(collections);
    }
};

export default UserRecipesCollectionsController;