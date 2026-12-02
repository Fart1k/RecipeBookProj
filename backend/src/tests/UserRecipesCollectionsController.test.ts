import { describe, it, expect, vi, test, beforeEach } from "vitest";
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

    // Esimene test: Tagastab kõik retseptikogud HTTP staatuskoodiga 200
    test("Return_AllCollections_With200Status", async () => {
        mocks.findAll.mockResolvedValue([
            { id: "1", CollectionName: "Favorites" }
        ]);

        const req = {} as Request;
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await UserRecipesCollectionsController.getAll(req, res);

        expect(mocks.findAll).toHaveBeenCalledOnce();
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.send).toHaveBeenCalledWith([{ id: "1", CollectionName: "Favorites" }]);
    });

    // Teine test: tagastab ühe konkreetse retseptikogu ID alusel HTTP staatuskoodiga 200
    test("Return_OneCollectionById_With200Status", async () => {
        const collection = {
            id: "123",
            CollectionName: "Vegan",
            CollectionDescription: "Plant-based",
            RecipeIds: ["rec-1"]
        };

        mocks.findByPk.mockResolvedValue(collection);

        const req = {
            params: { ID: "123" }
        } as unknown as Request;

        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await UserRecipesCollectionsController.getById(req, res);

        expect(mocks.findByPk).toHaveBeenCalledWith("123");
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.send).toHaveBeenCalledWith(collection);
    });
    // Kolmas test: loob uue retseptikogu ja tagastab HTTP statuskoodi 201
    test("Create_Collection_With201Status", async () => {
        const collectionData = {
            CollectionName: "Desserts",
            CollectionDescription: "Sweet recipes",
            RecipeIds: ["rec-1"]
        };

        const createdMockCollection = {
            id: "col-1",
            ...collectionData
        };

        mocks.create.mockResolvedValue(createdMockCollection);
        mocks.findByPk.mockResolvedValue(createdMockCollection);

        const req = {
            protocol: "http",
            get: vi.fn().mockReturnValue("localhost:8080"),
            user: { id: "user-1" }, 
            body: collectionData
        } as unknown as Request;

        const res = {
            location: vi.fn().mockReturnThis(),
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis(), 
            json: vi.fn().mockReturnThis()
        } as unknown as Response;

        await UserRecipesCollectionsController.create(req, res);

        expect(mocks.create).toHaveBeenCalledOnce();
        expect(res.status).toHaveBeenCalledWith(201);
    });

    // neljas test : muudab olemasoleva retseptikogu ID alusel ja tagastab HTTP staatuskoodiga 201
    test("Modify_Collection_With201Status", async () => {
        const existingCollection = {
            id: "123",
            UserId: "user-1",
            CollectionName: "Old Name",
            RecipeIds: ["1"],
            CollectionDescription: "Desc",
            destroy: vi.fn()
        };

        mocks.findByPk.mockResolvedValue(existingCollection);
        mocks.update.mockResolvedValue([1]);

        const req = {
            params: { ID: "123" },
            protocol: "http",
            get: vi.fn().mockReturnValue("localhost:8080"),
            user: { id: "user-1" }, 
            body: {
                CollectionName: "New Name",
                RecipeIds: ["1", "2"],
                CollectionDescription: "Updated desc"
            }
        } as unknown as Request;

        const res = {
            location: vi.fn().mockReturnThis(),
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await UserRecipesCollectionsController.modifyById(req, res);

        expect(mocks.update).toHaveBeenCalledOnce();
        expect(res.status).toHaveBeenCalledWith(201);
    });

    // Viies test: Kustutab retseptikogu ID alusel ja tagastab HTTP staatuskoodi 204
    test("Delete_Collection_With204Status", async () => {
        const collectionToBeDeleted = {
            id: "123",
            UserId: "user-1",
            CollectionName: "To Delete",
            destroy: vi.fn().mockResolvedValue(undefined)
        };

        mocks.findByPk.mockResolvedValue(collectionToBeDeleted);

        const req = {
            params: { ID: "123" },
            user: { id: "user-1" }
        } as unknown as Request;

        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await UserRecipesCollectionsController.deleteById(req, res);

        expect(collectionToBeDeleted.destroy).toHaveBeenCalledOnce();
        expect(res.status).toHaveBeenCalledWith(204);
    });

    // kuues test: tagastab veakoodi 400 , kui kollektsiooni loomisel on kohustuslikud parameetrid puudu
    test("Create_Collection_MissingParameters_Returns400", async () => {
        const req = {
            body: { CollectionDescription: "Only description" },
            user: { id: "user-1" }
            
        }as unknown as Request;

        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await UserRecipesCollectionsController.create(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith({ error: "Missing parameters. Please review data" });
        expect(mocks.create).not.toHaveBeenCalled();
    });

    //seitsmes test: Tagastab veakoodi 400, kui kollektsiooni muutmisel on andmed ( nt RecipeIDs) vales formaadis
    test("Modify_Collection_InvalidRecipeIds_Returns400", async () => {
        const req = {
            params: { ID: "123" },
            body: {
                CollectionName: "Valid Name",
                RecipeIds: "not-an-array", 
                CollectionDescription: "Desc"
            }
        } as unknown as Request;

        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await UserRecipesCollectionsController.modifyById(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith({ error: "Incorrect or missing data" });
    });

    // kaheksas ja viimane test: Tagastab veakoodi 404, kui otsitavat retseptikogu ei õnnestu ID järgi leida
    test("GetById_CollectionNotFound_Returns404", async () => {
        mocks.findByPk.mockResolvedValue(null);

        const req = {
            params: { ID: "non-existent-id" }
        } as unknown as Request;

        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await UserRecipesCollectionsController.getById(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.send).toHaveBeenCalledWith({ error: "Recipe Collection with this ID is not found: non-existent-id" });
    });




});