import type { NextFunction, Request, Response } from "express";

// Alleen ingelogde gebruikers mogen verder
export function secureMiddleware(req: Request, res: Response, next: NextFunction) {
    if (req.session.user) {
        res.locals.user = req.session.user;
        next();
    } else {
        res.redirect("/login");
    }
}

// Alleen een ADMIN mag verder
export function adminMiddleware(req: Request, res: Response, next: NextFunction) {
    if (req.session.user && req.session.user.role === "ADMIN") {
        next();
    } else {
        req.session.message = { type: "error", message: "You don't have access to this page" };
        res.redirect("/countries");
    }
}