import type { Country } from "../interfaces.ts";
import type { Sort } from "mongodb";
import express from "express";
import { countryCollection, dishCollection } from "../database.ts";
import { adminMiddleware } from "../middleware/secureMiddleware.ts";

const allowedSortFields = ["name", "independence_date", "population_millions", "continent", "primary_languages", "is_eu_member"];

function escapeRegex(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export default function CountriesRouter() {
    const router = express.Router();

    router.get("/", async (req, res) => {
        const q: string = typeof req.query.q === "string" ? req.query.q : "";
        const sortFieldQuery: string = typeof req.query.sortField === "string" ? req.query.sortField : "name";
        const sortField: string = allowedSortFields.includes(sortFieldQuery) ? sortFieldQuery : "name";
        const sortDirection: string = req.query.sortDirection === "desc" ? "desc" : "asc";

      
        const sort: Sort = { [sortField]: sortDirection === "asc" ? 1 : -1 };
        const countries: Country[] = await countryCollection
            .find({ name: { $regex: escapeRegex(q), $options: "i" } })
            .sort(sort)
            .collation({ locale: "en" }) 
            .toArray();

        const columns = [
            { value: "name", text: "Name" },
            { value: "independence_date", text: "Independence" },
            { value: "primary_languages", text: "Languages" },
            { value: "continent", text: "Continent" },
            { value: "is_eu_member", text: "EU member" },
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
                link: `/countries?q=${encodeURIComponent(q)}&sortField=${column.value}&sortDirection=${newDirection}`,
            };
        });

        res.render("countries", {
            countries: countries,
            q: q,
            sortField: sortField,
            sortDirection: sortDirection,
            tableHeaders: tableHeaders,
        });
    });

    router.get("/:id", async (req, res) => {
        const id = parseInt(req.params.id);
        const country = await countryCollection.findOne({ id: id });
        if (country) {
            const countryDishes = await dishCollection.find({ id: { $in: country.dish_ids } }).toArray();
            res.render("country_detail", { country: country, dishes: countryDishes });
        } else {
            res.status(404).send("country not found");
        }
    });

    router.post("/", async (req, res) => {
        const newCountry: Country = req.body;
        await countryCollection.insertOne(newCountry);
        res.json(newCountry);
    });


        
    router.get("/:id/edit", adminMiddleware, async (req, res) => {
        const id: number = typeof req.params.id === "string" ? parseInt(req.params.id) : 0;
        const country = await countryCollection.findOne({ id: id });
        if (!country) {
            res.status(404).send("country not found");
            return;
        }

       
        const continents: string[] = await countryCollection.distinct("continent");

        res.render("country_edit", { country: country, continents: continents });
    });


    router.post("/:id/edit", adminMiddleware, async (req, res) => {
        const id: number = typeof req.params.id === "string" ? parseInt(req.params.id) : 0;

        const name: string = req.body.name;
        const population: number = parseFloat(req.body.population_millions);
        const independenceDate: string = req.body.independence_date;
        const continent: string = req.body.continent;
        const isEuMember: boolean = req.body.is_eu_member === "true";

        await countryCollection.updateOne(
            { id: id },
            {
                $set: {
                    name: name,
                    population_millions: population,
                    independence_date: independenceDate,
                    continent: continent,
                    is_eu_member: isEuMember,
                },
            }
        );

        res.redirect(`/countries/${id}`);
    });

    return router;
}