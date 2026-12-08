import { Sequelize, DataTypes } from "sequelize";
import { v7 as uuidv7 } from "uuid";
import bcrypt from "bcrypt";

import RecipeModel from "./models/Recipe.ts";
import UserModel from "./models/User.ts";
import CategoryModel from "./models/Category.ts";
import CredentialsModel from "./models/Credentials.ts";
import FavoriteModel from "./models/Favorites.ts";
import CommentModel, { Comment } from "./models/Commets.ts";
import CommentListModel from "./models/CommentsList.ts";
import UserRecipesCollectionModel from "./models/UserRecipesCollection.ts"



const sequelize = new Sequelize(
    process.env.DB_NAME!,
    process.env.DB_USERNAME!,
    process.env.DB_PASSWORD!,
    {
        host: process.env.DB_HOSTNAME!,
        dialect: "mariadb",
        logging: console.log,
    }
);

const connect = async (): Promise<void> => {
    try {
        await sequelize.authenticate();
        console.log("Connection established");
    }
    catch (error) {
        console.log("db connection error", error);
    }
}
const _Recipe = RecipeModel(sequelize)
const _User = UserModel(sequelize)
const _Category = CategoryModel(sequelize)
const _Credentials = CredentialsModel(sequelize)
const _Favorite = FavoriteModel(sequelize)
const _CommentList = CommentListModel(sequelize)
const _Comment = CommentModel(sequelize)
const _UserRecipesCollections = UserRecipesCollectionModel(sequelize)

_User.hasMany(_UserRecipesCollections, {foreignKey: "UserId", as: "UserRecipesCollections"})
_UserRecipesCollections.belongsTo(_User, {foreignKey: "UserId", as: "User"})

//Assotiation for users - credential N:1
_Credentials.hasMany(_User, {foreignKey: "CredentialId"})
_User.belongsTo(_Credentials, {foreignKey: "CredentialId"})

//Assotiation for users - recipes 1:N
_User.hasMany(_Recipe, {foreignKey: "UserId", as: "Recipes"})
_Recipe.belongsTo(_User, {foreignKey: "UserId", as: "User"})

//Assotiation for users - comments 1:N
_User.hasMany(_Comment, {foreignKey: "Author", as: "Comments"})
_Comment.belongsTo(_User, {foreignKey: "Author", as: "User"})
const db = {
    Sequelize,
    sequelize,
    recipes: _Recipe,
    users: _User,
    category: _Category,
    credential: _Credentials,
    favorite: _Favorite,
    commentList: _CommentList,
    comment: _Comment,
    userRecipesCollection: _UserRecipesCollections
    //userRecipesCollection: UserRecipesCollectionModel(sequelize, DataTypes)

};
// db.userRecipesCollection = require("../backend/models/UserRecipesCollection.ts")(sequelize, DataTypes, db.recipes, db.users),
// db.recipes.belongsToMany(db.users, {through: db.userRecipesCollection, as: "UserId"})
// db.users.belongsTo(db.recipes, {through: db.userRecipesCollection, as: "RecipeId"})

// db.users.hasMany(db.userRecipesCollection, {foreignKey: "UserId" as "RecipeId"})
// db.userRecipesCollection.belongsTo(db.users, {foreignKey: "UserId" as "RecipeId"})

const sync = async(): Promise<void> => {
    await sequelize.sync({ alter: true })

    await db.credential.findOrCreate({
        where: {UserType: "user"},
        defaults: {
            id: uuidv7(),
            UserType: "user"
        }
    })

    const [adminRole] = await db.credential.findOrCreate({
        where: {UserType: "admin"},
        defaults: {
            id: uuidv7(),
            UserType: "admin"
        }
    })

    const adminPassword = await bcrypt.hash("123", 10)

    const [admin] = await db.users.findOrCreate({
        where: {EmailAddress: "admin@gmail.com"},
        defaults: {
            id: uuidv7(),
            UserName: "Admin",
            EmailAddress: "admin@gmail.com",
            PasswordHash: adminPassword,
            UserStatus: "verified",
            CredentialId: adminRole.id
        }
    })

    if (admin.CredentialId !== adminRole.id || admin.UserStatus !== "verified") {
        admin.CredentialId = adminRole.id
        admin.UserStatus = "verified"
        await admin.save()
    }

    console.log("DB is synced")
};

export {db, sync, connect};