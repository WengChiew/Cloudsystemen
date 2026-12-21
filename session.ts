import dotenv from "dotenv";
import session from "express-session";
import MongoStore from "connect-mongo";
import type { User, FlashMessage } from "./interfaces.ts";

const mongoStore = MongoStore.create({
    mongoUrl: process.env.MONGO_URI || "mongodb://localhost:27017",
    dbName: "Project",
    collectionName: "sessions",
});

mongoStore.on("error", (error) => {
    console.error(error);
});

declare module "express-session" {
    export interface SessionData {
        user?: User;
        message?: FlashMessage;
    }
}

export default session({
    secret: process.env.SESSION_SECRET ?? "my-super-secret-secret",
    store: mongoStore,
    resave: true,
    saveUninitialized: true,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 5, /* 5 dagen */
    },
});