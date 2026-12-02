import * as express from "express";
import { db } from "../db.ts";

const UserRecipesCollectionsController = {
    async deleteById(req: express.Request, res: express.Response) {
        const userId = (req as any).user?.id;
        if (!userId) {
            return res.status(401).send({ error: "Unauthorized: Missing user token" });
        }

        try {
            const collection = await db.userRecipesCollection.findByPk(req.params.ID as string);
            if (!collection) {
                return res.status(404).send({ error: "Collection not found" });
            }

            await collection.destroy();
            return res.status(204).send();
        } catch (error) {
            console.error("Delete collection error:", error);
            return res.status(500).send({ error: "Internal server error" });
        }
    }
};

export default UserRecipesCollectionsController;