import express from "express";
import type { User } from "../interfaces.ts";
import { login, register } from "../database.ts";
import { secureMiddleware } from "../middleware/secureMiddleware.ts";

export default function loginRouter() {
    const router = express.Router();

    router.get("/login", (req, res) => {
        // Al ingelogd? Dan meteen naar het dashboard
        if (req.session.user) {
            res.redirect("/");
            return;
        }
        res.render("login");
    });

    router.post("/login", async (req, res) => {
        const username: string = req.body.username;
        const password: string = req.body.password;
        try {
            const user: User = await login(username, password);
            delete user.password; // Paswoord mag nooit in de sessie
            req.session.user = user;
            req.session.message = { type: "success", message: "Login successful" };
            res.redirect("/");
        } catch (e: any) {
            req.session.message = { type: "error", message: e.message };
            res.redirect("/login");
        }
    });

    router.get("/register", (req, res) => {
        if (req.session.user) {
            res.redirect("/");
            return;
        }
        res.render("register");
    });

    router.post("/register", async (req, res) => {
        const username: string = req.body.username;
        const password: string = req.body.password;
        try {
            await register(username, password);
            req.session.message = { type: "success", message: "Account created, you can now log in" };
            res.redirect("/login");
        } catch (e: any) {
            req.session.message = { type: "error", message: e.message };
            res.redirect("/register");
        }
    });

    router.post("/logout", secureMiddleware, (req, res) => {
        req.session.destroy(() => {
            res.redirect("/login");
        });
    });

    return router;
}