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
    async login(req: Request, res: Response) {
        const { Email, Password } = req.body;

        if (!Email || !Password) {
            return res.status(400).send({ error: "Email and password are required" });
        }

        try {
            const user = await db.users.findOne({ where: { Email } });
            if (!user) {
                return res.status(401).send({ error: "Invalid email or password" });
            }

            const isPasswordValid = await bcrypt.compare(Password, user.PasswordHash);
            if (!isPasswordValid) {
                return res.status(401).send({ error: "Invalid email or password" });
            }

            const credential = db.credential
                ? await db.credential.findOne({ where: { Userid: user.id } })
                : null;
            const role = credential?.UserType || "User";

            const token = jwt.sign(
                { id: user.id, email: user.Email, role },
                process.env.JWT_SECRET || "your_jwt_secret_key",
                { expiresIn: "24h" }
            );

            return res.status(200).json({
                message: "Login successful",
                token,
                user: {
                    id: user.id,
                    Username: user.Username,
                    Email: user.Email,
                    role
                }
            });
        } catch (error) {
            console.error("Login error:", error);
            return res.status(500).send({ error: "Internal server error" });
        }
    }
};

export default UserController;