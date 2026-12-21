import { test, beforeAll, afterAll } from "vitest";
import assert from "node:assert";
import path from "node:path";
import express from "express";
import type { Server } from "node:http";
import countriesRouter from "./routers/countries.ts";
import dishesRouter from "./routers/dishes.ts";

let server: Server;
let baseUrl: string;

beforeAll(() => {
    const app = express();
    app.set("view engine", "ejs");
    app.set("views", path.join(process.cwd(), "views"));
    app.use((req, res, next) => {
    res.locals.user = { username: "test", role: "USER" };
    res.locals.message = undefined;
    next();
});
    app.use("/countries", countriesRouter());
app.use("/dishes", dishesRouter());
    server = app.listen(0);
    const address = server.address();
    const port = typeof address === "object" && address !== null ? address.port : 0;
    baseUrl = `http://localhost:${port}`;
});

afterAll(() => {
    server.close();
});

test("overzicht toont alle landen", async () => {
    const response = await fetch(`${baseUrl}/countries`);
    const html = await response.text();

    assert.strictEqual(response.status, 200);
    assert.ok(html.includes("België"));
    assert.ok(html.includes("Japan"));
});

test("filter op naam toont alleen landen die de zoekterm bevatten", async () => {
    const response = await fetch(`${baseUrl}/countries?q=bel`);
    const html = await response.text();

    assert.ok(html.includes("België"));
    assert.ok(!html.includes("Japan"));
});

test("filter werkt zonder hoofdletters", async () => {
    const response = await fetch(`${baseUrl}/countries?q=JAP`);
    const html = await response.text();

    assert.ok(html.includes("Japan"));
});

test("sorteren op naam aflopend zet Japan voor België", async () => {
    const response = await fetch(`${baseUrl}/countries?sortField=name&sortDirection=desc`);
    const html = await response.text();

    assert.ok(html.indexOf("Japan") < html.indexOf("België"));
});

test("sorteren op naam oplopend zet Belgium voor Japan", async () => {
    const response = await fetch(`${baseUrl}/countries?sortField=name&sortDirection=asc`);
    const html = await response.text();

    assert.ok(html.indexOf("België") < html.indexOf("Japan"));
});

test("detailpagina van een land toont zijn gerechten", async () => {
    const response = await fetch(`${baseUrl}/countries/1`);
    const html = await response.text();

    assert.strictEqual(response.status, 200);
    assert.ok(html.includes("België"));
    assert.ok(html.includes("Moule-Frites"));
    assert.ok(!html.includes("Sushi"));
});

test("onbestaand land geeft 404", async () => {
    const response = await fetch(`${baseUrl}/countries/999`);

    assert.strictEqual(response.status, 404);
});

test("overzicht toont alle gerechten", async () => {
    const response = await fetch(`${baseUrl}/dishes`);
    const html = await response.text();

    assert.strictEqual(response.status, 200);
    assert.ok(html.includes("Moule-Frites"));
    assert.ok(html.includes("Sushi"));
});

test("detailpagina van een gerecht linkt naar zijn land", async () => {
    const response = await fetch(`${baseUrl}/dishes/101`);
    const html = await response.text();

    assert.strictEqual(response.status, 200);
    assert.ok(html.includes("/countries/1"));
});

test("onbestaand gerecht geeft 404", async () => {
    const response = await fetch(`${baseUrl}/dishes/999`);

    assert.strictEqual(response.status, 404);
});