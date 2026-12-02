import type express from "express";
import { db } from "../db.ts";
import { v7 as uuidv7 } from "uuid";

const CommentController = {
    async create(req: express.Request, res: express.Response) {
        const userId = (req as any).user?.id;
        const recipeId = req.params.ID as string;
        const { rating, commentText } = req.body;
        
        if (!userId) {
            return res.status(401).json({ error: "Unauthorized: Missing user token" });
        }
        if (!rating || typeof rating !== "number" || rating < 1 || rating > 5) {
            return res.status(400).json({ error: "Rating is required and must be between 1 and 5" });
        }

        const recipe = await db.recipes.findByPk(recipeId);
        if (!recipe || !recipe.Status || !recipe.IsVisibleToOther) {
            return res.status(404).json({ error: "Recipe not found" });
        }

        const newComment = await db.sequelize.transaction(async transaction => {
            const [commentList] = await db.commentList.findOrCreate({
                where: { UserId: userId },
                defaults: {
                    id: uuidv7(),
                    UserId: userId
                },
                transaction
            })

            await db.users.update({CommentsListId: commentList.id}, {where: {id: userId}, transaction})

            const comment = await db.comment.create({
                id: uuidv7(),
                Author: userId,
                RecipeId: recipeId,
                CommentListId: commentList.id,
                Rating: rating,
                CommentBody: commentText || ""
            }, {transaction})

            const comments = await db.comment.findAll({ where: {RecipeId: recipeId}, transaction })

            const ratings = comments
                                .map(comment => comment.Rating)
                                .filter(rating => rating !== null)

            const averageRating = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length

            await recipe.update({ RatingOverall: Number(averageRating.toFixed(1)) }, {transaction})

            return comment;
        })

        return res.status(201).json(newComment);
    },

    async getByRecipe(req: express.Request, res: express.Response) {
        const recipeId = req.params.ID;
        const comments = await db.comment.findAll({
            where: { RecipeId: recipeId },
            include: [
                {
                    model: db.users,
                    as: "User",
                    attributes: ["id", "username"] 
                }
            ]
        });
        return res.status(200).json(comments);
    },

    async getById(req: express.Request, res: express.Response) {
        const commentId = req.params.ID as string;
        const comment = await db.comment.findByPk(commentId, {
            include: [
                {
                    model: db.users,
                    as: "User",
                    attributes: ["id", "username"]
                }
            ]
        });
        if (!comment) {
            return res.status(404).json({ error: "Comment not found" });
        }
        return res.status(200).json(comment);
    },

    async modifyById(req: express.Request, res: express.Response) {
        const userId = (req as any).user?.id;
        const commentId = req.params.ID as string;
        const { rating, commentText } = req.body;

        if (!userId) {
            return res.status(401).json({ error: "Unauthorized: Missing user token" });
        }

        const comment = await db.comment.findByPk(commentId);
        if (!comment) {
            return res.status(404).json({ error: "Comment not found" });
        }

        if (comment.Author !== userId) {
            return res.status(403).json({ error: "Forbidden: You can only edit your own comments" });
        }

        if (rating !== undefined && (typeof rating !== "number" || rating < 1 || rating > 5)) {
            return res.status(400).json({ error: "Rating must be between 1 and 5" });
        }

        await db.sequelize.transaction(async transaction => {
            if (rating !== undefined) comment.Rating = rating;
            if (commentText !== undefined) comment.CommentBody = commentText;
            await comment.save({ transaction });

            if (rating !== undefined) {
                const recipeId = comment.RecipeId;
                const recipe = await db.recipes.findByPk(recipeId, { transaction });
                if (recipe) {
                    const comments = await db.comment.findAll({ where: { RecipeId: recipeId }, transaction });
                    const ratings = comments.map(c => c.Rating).filter(r => r !== null);
                    const averageRating = ratings.length > 0 ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length : 0;
                    await recipe.update({ RatingOverall: Number(averageRating.toFixed(1)) }, { transaction });
                }
            }
        });

        return res.status(200).json(comment);
    },

    async deleteById(req: express.Request, res: express.Response) {
        const userId = (req as any).user?.id;
        const commentId = req.params.ID as string;

        if (!userId) {
            return res.status(401).json({ error: "Unauthorized: Missing user token" });
        }

        const comment = await db.comment.findByPk(commentId);
        if (!comment) {
            return res.status(404).json({ error: "Comment not found" });
        }

        if (comment.Author !== userId) {
            return res.status(403).json({ error: "Forbidden: You can only delete your own comments" });
        }

        const recipeId = comment.RecipeId;

        await db.sequelize.transaction(async transaction => {
            await comment.destroy({ transaction });

            const recipe = await db.recipes.findByPk(recipeId, { transaction });
            if (recipe) {
                const comments = await db.comment.findAll({ where: { RecipeId: recipeId }, transaction });
                const ratings = comments.map(c => c.Rating).filter(r => r !== null);
                const averageRating = ratings.length > 0 ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length : 0;
                await recipe.update({ RatingOverall: Number(averageRating.toFixed(1)) }, { transaction });
            }
        });

        return res.status(204).send();
    }
};

export default CommentController;