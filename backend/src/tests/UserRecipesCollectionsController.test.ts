import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Request, Response } from "express";

const mocks = vi.hoisted(() => ({
    findAll: vi.fn(),
    findByPk: vi.fn(),
    update: vi.fn(),
    create: vi.fn(),
    destroy: vi.fn()
}))

vi.mock("../db.ts", () => ({
    db: {
        userRecipesCollection: {
            findAll: mocks.findAll,
            findByPk: mocks.findByPk,
            create: mocks.create,
            update: mocks.update,
            destroy: mocks.destroy
        },
        users: {}
    }
}))

import UserRecipesCollectionsController from "../controllers/UserRecipesCollectionsController.js";

describe("UserRecipesCollectionsController Tests", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });




});