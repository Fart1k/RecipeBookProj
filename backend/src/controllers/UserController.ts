import * as express from "express";
import { db } from "../db.ts";
import { v7 as uuidv7 } from "uuid";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const UserController = {
    
async updateProfile(req: express.Request, res: express.Response) {
    try {
        const userId = (req as any).user.id;
        const { username, email } = req.body;
        const user: any = await db.users.findByPk(userId);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        await user.update({ Username: username, Email: email });
        return res.status(200).json({ message: "Profile updated successfully", user });
    } catch (error) {
        return res.status(500).json({ error: "Failed to update profile" });
    }
}

};

export default UserController;