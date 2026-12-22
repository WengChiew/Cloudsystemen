const fs = require("fs");

const database = db.getSiblingDB("Cloudsystemen");

// 1. Schema: collecties met regels
database.createCollection("countries", {
    validator: {
        $jsonSchema: {
            required: ["id", "name", "continent"],
            properties: {
                id: { bsonType: "number" },
                name: { bsonType: "string" },
                continent: { bsonType: "string" },
            },
        },
    },
});

database.createCollection("dishes", {
    validator: {
        $jsonSchema: {
            required: ["id", "name", "category"],
            properties: {
                id: { bsonType: "number" },
                name: { bsonType: "string" },
                category: { bsonType: "string" },
            },
        },
    },
});

database.createCollection("users", {
    validator: {
        $jsonSchema: {
            required: ["username", "password", "role"],
            properties: {
                username: { bsonType: "string" },
                password: { bsonType: "string" },
                role: { enum: ["ADMIN", "USER"] },
            },
        },
    },
});

// 2. Geen dubbele waarden
database.countries.createIndex({ id: 1 }, { unique: true });
database.dishes.createIndex({ id: 1 }, { unique: true });
database.users.createIndex({ username: 1 }, { unique: true });

// 3. Testdata
database.countries.insertMany(JSON.parse(fs.readFileSync("/seed/countries.json", "utf8")));
database.dishes.insertMany(JSON.parse(fs.readFileSync("/seed/dishes.json", "utf8")));

print("schema en testdata geladen");