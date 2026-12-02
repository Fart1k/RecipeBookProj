import { Request, Response } from "express";
import { db } from "../db.ts";
import { v7 as uuidv7 } from "uuid";
import bcrypt from "bcrypt";

const UserController = {
    async create(req: Request, res: Response) {
        const { Username, Email, Password, PasswordConfirmation, UserType } = req.body;

        if (!Username || !Email || !Password || !PasswordConfirmation) {
            return res.status(400).send({ error: "Missing required fields" });
        }

        if (Password !== PasswordConfirmation) {
            return res.status(400).send({ error: "Passwords do not match" });
        }

        try {
            const existingUser = await db.users.findOne({ where: { Email } });
            if (existingUser) {
                return res.status(409).send({ error: "Email already in use" });
            }

            const userId = uuidv7();
            const credentialId = uuidv7();
            const PasswordHash = await bcrypt.hash(Password, 10);

            const newUser = await db.users.create({
                id: userId,
                Username,
                Email,
                PasswordHash,
                CredentialId: credentialId
            });

            if (db.credential) {
                await db.credential.create({
                    id: credentialId,
                    Userid: userId,
                    UserType: UserType || "User"
                });
            }

            return res.status(201).json({
                message: "User registered successfully",
                id: newUser.id,
                Username: newUser.Username
            });
        } catch (error) {
            console.error("Registration error:", error);
            return res.status(500).send({ error: "Internal server error" });
        }
    }
};

export default UserController;