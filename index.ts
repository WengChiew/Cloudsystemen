import express from "express";
import path from "node:path";
import dotenv from "dotenv";
import countriesRouter from "./routers/countries.ts";
import dishesRouter from "./routers/dishes.ts";
import loginRouter from "./routers/login.ts";
import { connect } from "./database.ts";
import session from "./session.ts";
import { secureMiddleware } from "./middleware/secureMiddleware.ts";
import { flashMiddleware } from "./middleware/flashMiddleware.ts";

dotenv.config();

const app = express();

app.set("port", process.env.PORT || 3000);
app.set("view engine", "ejs");
app.set("views", path.join(process.cwd(), "views"));
app.use(express.static(path.join(process.cwd(), "public")));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session);
app.use(flashMiddleware);

app.use(loginRouter());

app.get("/", secureMiddleware, (req, res) => {
    res.redirect("/countries");
});
app.use("/countries", secureMiddleware, countriesRouter());
app.use("/dishes", secureMiddleware, dishesRouter());

app.listen(app.get("port"), async () => {
    await connect();
    console.log("[server] http://localhost:" + app.get("port"));
});