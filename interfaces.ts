import type { ObjectId } from "mongodb";

export interface Country {
    id: number;
    name: string;
    description: string;
    population_millions: number;
    is_eu_member: boolean;
    independence_date: string;
    flag_image_url: string;
    continent: string;
    primary_languages: string[];
    dish_ids: number[];
    favorite_dish: Dish;
}

export interface Dish {
    id: number;
    name: string;
    description: string;
    category: string;
    is_spicy: boolean;
    calories: number;
    image_url: string;
}


export interface User {
    _id?: ObjectId;
    username: string;
    password?: string;
    role: "ADMIN" | "USER";
}

export interface FlashMessage {
    type: "error" | "success";
    message: string;
}

export {}