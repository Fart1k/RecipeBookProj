import * as express from "express";
import { db } from "../db.ts";
import { v7 as uuidv7 } from "uuid";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const UserController = {
    
   async getProfile(req: express.Request, res: express.Response) {
    try {
        const userId = (req as any).user.id;
        const user = await db.users.findByPk(userId, {
            attributes: { exclude: ["PasswordHash"] }
        });
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        return res.status(200).json(user);
    } catch (error) {
        return res.status(500).json({ error: "Failed to fetch profile" });
    }
}
};

export default UserController;