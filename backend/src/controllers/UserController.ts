import * as express from "express";
import { db } from "../db.ts";
import { v7 as uuidv7 } from "uuid";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const UserController = {

    async changePassword(req: express.Request, res: express.Response) {
    try {

        const userId = (req as any).user.id;
        const { currentPassword, newPassword } = req.body;
        const user: any = await db.users.findByPk(userId);

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.PasswordHash);

        if (!isMatch) {
            return res.status(400).json({ error: "Incorrect current password" });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await user.update({ PasswordHash: hashedPassword });
        
        return res.status(200).json({ message: "Password changed successfully" });
    } catch (error) {

        console.error("Change password error:", error);
        return res.status(500).json({ error: "Failed to change password" });
    }
}
};

export default UserController;