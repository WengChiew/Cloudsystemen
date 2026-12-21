import type { Dish } from "../interfaces.ts";
import type { Sort } from "mongodb";
import express from "express";
import { countryCollection, dishCollection } from "../database.ts";

const allowedSortFields = ["name", "category", "is_spicy", "calories"];

function escapeRegex(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export default function DishesRouter() {
    const router = express.Router();

    router.get("/", async (req, res) => {
        const q: string = typeof req.query.q === "string" ? req.query.q : "";
        const sortFieldQuery: string = typeof req.query.sortField === "string" ? req.query.sortField : "name";
        const sortField: string = allowedSortFields.includes(sortFieldQuery) ? sortFieldQuery : "name";
        const sortDirection: string = req.query.sortDirection === "desc" ? "desc" : "asc";

        const sort: Sort = { [sortField]: sortDirection === "asc" ? 1 : -1 };
        const dishes: Dish[] = await dishCollection
            .find({ name: { $regex: escapeRegex(q), $options: "i" } })
            .sort(sort)
            .collation({ locale: "en" })
            .toArray();

        const columns = [
            { value: "name", text: "Name" },
            { value: "category", text: "Category" },
            { value: "is_spicy", text: "Spicy" },
            { value: "calories", text: "Calories" },
        ];

        const tableHeaders = columns.map((column) => {
            const newDirection = sortField === column.value && sortDirection === "asc" ? "desc" : "asc";

            let arrow = "";
            if (sortField === column.value) {
                arrow = sortDirection === "asc" ? "▲" : "▼";
            }

            return {
                text: column.text,
                arrow: arrow,
                link: `/dishes?q=${encodeURIComponent(q)}&sortField=${column.value}&sortDirection=${newDirection}`,
            };
        });

        res.render("dishes", {
            dishes: dishes,
            q: q,
            sortField: sortField,
            sortDirection: sortDirection,
            tableHeaders: tableHeaders,
        });
    });

    router.get("/:id", async (req, res) => {
        const id = parseInt(req.params.id);
        const dish = await dishCollection.findOne({ id: id });
        if (dish) {
            const country = await countryCollection.findOne({ dish_ids: id });
            res.render("dish_detail", { dish: dish, country: country });
        } else {
            res.status(404).send("dish not found");
        }
    });

    router.post("/", async (req, res) => {
        const newDish: Dish = req.body;
        await dishCollection.insertOne(newDish);
        res.json(newDish);
    });

    return router;
}