import dotenv from "dotenv";
import type { Country, Dish, User } from "./interfaces.ts";
import { type Collection, MongoClient } from "mongodb";
import bcrypt from "bcrypt";

dotenv.config();

const saltRounds: number = 10;

const countriesUrl = "https://raw.githubusercontent.com/webontwikkeling-2026-2027-s1/projectopdracht-webontwikkeling-WengChiewMa-resources/refs/heads/main/json/countries.json";
const dishesUrl = "https://raw.githubusercontent.com/webontwikkeling-2026-2027-s1/projectopdracht-webontwikkeling-WengChiewMa-resources/refs/heads/main/json/dishes.json";

export const client = new MongoClient(process.env.MONGO_URI || "mongodb://localhost:27017");
export const countryCollection: Collection<Country> = client.db("Cloudsystemen").collection<Country>("countries");
export const dishCollection: Collection<Dish> = client.db("Cloudsystemen").collection<Dish>("dishes");
export const userCollection: Collection<User> = client.db("Cloudsystemen").collection<User>("users");


async function seed() {
    if (await countryCollection.countDocuments() === 0) {
        const response = await fetch(countriesUrl);
        const countries: Country[] = await response.json();
        await countryCollection.insertMany(countries);
        console.log("[db] countries toegevoegd");
    }

    if (await dishCollection.countDocuments() === 0) {
        const response = await fetch(dishesUrl);
        const dishes: Dish[] = await response.json();
        await dishCollection.insertMany(dishes);
        console.log("[db] dishes toegevoegd");
    }
}

async function createInitialUsers() {
    if (await userCollection.countDocuments() > 0) {
        return;
    }
    const adminUsername: string | undefined = process.env.ADMIN_USERNAME;
    const adminPassword: string | undefined = process.env.ADMIN_PASSWORD;
    const userUsername: string | undefined = process.env.USER_USERNAME;
    const userPassword: string | undefined = process.env.USER_PASSWORD;

    if (adminUsername === undefined || adminPassword === undefined || userUsername === undefined || userPassword === undefined) {
        throw new Error("ADMIN_USERNAME, ADMIN_PASSWORD, USER_USERNAME and USER_PASSWORD must be set in environment");
    }

    await userCollection.insertMany([
        {
            username: adminUsername,
            password: await bcrypt.hash(adminPassword, saltRounds),
            role: "ADMIN",
        },
        {
            username: userUsername,
            password: await bcrypt.hash(userPassword, saltRounds),
            role: "USER",
        },
    ]);
    console.log("[db] standaardgebruikers toegevoegd");
}

export async function login(username: string, password: string) {
    if (username === "" || password === "") {
        throw new Error("Username and password required");
    }
    const user: User | null = await userCollection.findOne({ username: username });
    if (user) {
        if (await bcrypt.compare(password, user.password!)) {
            return user;
        } else {
            throw new Error("Password incorrect");
        }
    } else {
        throw new Error("User not found");
    }
}

export async function register(username: string, password: string) {
    if (username === "" || password === "") {
        throw new Error("Username and password required");
    }
    const existingUser: User | null = await userCollection.findOne({ username: username });
    if (existingUser) {
        throw new Error("Username already exists");
    }
    await userCollection.insertOne({
        username: username,
        password: await bcrypt.hash(password, saltRounds),
        role: "USER",
    });
}

export async function exit() {
    try {
        await client.close();
        console.log("[db] verbinding gesloten");
    } catch (error) {
        console.log(error);
    }
    process.exit(0);
}

export async function connect() {
    try {
        await client.connect();
        console.log("[db] verbonden met MongoDB");
        await seed();
        await createInitialUsers();
        process.on("SIGINT", exit);
    } catch (error) {
        console.log(error);
        process.exit(1);
    }
}