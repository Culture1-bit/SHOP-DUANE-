#!/usr/bin/env bun
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

function db(sql) {
  try {
    const r = execSync(`team-db "${sql.replace(/"/g,'\\"')}"`, { encoding: "utf-8", maxBuffer: 10 * 1024 * 1024 });
    return JSON.parse(r.trim());
  } catch (e) {
    console.error("DB:", e.message.substring(0, 200));
    return null;
  }
}

// Create tables
console.log("Creating tables...");
let ok = true;
["CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, description TEXT, price REAL NOT NULL, image TEXT, gender TEXT, tags TEXT, material TEXT, sizes TEXT, volume TEXT, brand TEXT DEFAULT 'LuxeLane', created_at TEXT DEFAULT (datetime('now')))",
 "CREATE TABLE IF NOT EXISTS customers (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, created_at TEXT DEFAULT (datetime('now')))",
 "CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, customer_id INTEGER NOT NULL, total REAL NOT NULL, status TEXT DEFAULT 'pending', shipping_address TEXT, created_at TEXT DEFAULT (datetime('now')), FOREIGN KEY (customer_id) REFERENCES customers(id))",
 "CREATE TABLE IF NOT EXISTS order_items (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER NOT NULL, product_id TEXT NOT NULL, quantity INTEGER NOT NULL DEFAULT 1, price REAL NOT NULL, FOREIGN KEY (order_id) REFERENCES orders(id), FOREIGN KEY (product_id) REFERENCES products(id))",
 "CREATE TABLE IF NOT EXISTS cart_items (id INTEGER PRIMARY KEY AUTOINCREMENT, customer_id INTEGER NOT NULL, product_id TEXT NOT NULL, quantity INTEGER NOT NULL DEFAULT 1, FOREIGN KEY (customer_id) REFERENCES customers(id), FOREIGN KEY (product_id) REFERENCES products(id))",
 "CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, customer_id INTEGER NOT NULL, created_at TEXT DEFAULT (datetime('now')), FOREIGN KEY (customer_id) REFERENCES customers(id))"].forEach(sql => {
  const r = db(sql);
  if (r === null) ok = false;
});
console.log("Tables:", ok ? "OK" : "SOME FAILED");

// Seed products
const products = JSON.parse(readFileSync("/home/team/shared/assets/products.json","utf-8"));
console.log(`Seeding ${products.length} products...`);
db("DELETE FROM products");
let count = 0;
for (const p of products) {
  const sizes = p.sizes ? JSON.stringify(p.sizes) : "";
  const tags = p.tags ? JSON.stringify(p.tags) : "";
  const sql = `INSERT INTO products (id,name,category,description,price,image,gender,tags,material,sizes,volume,brand) VALUES ('${p.id.replace(/'/g,"''")}','${p.name.replace(/'/g,"''")}','${p.category}','${(p.description||"").replace(/'/g,"''")}',${p.price},'${p.image}','${p.gender||""}','${tags.replace(/'/g,"''")}','${(p.material||"").replace(/'/g,"''")}','${sizes.replace(/'/g,"''")}','${p.volume||""}','LuxeLane')`;
  const r = db(sql);
  if (r !== null) count++;
}
const cnt = db("SELECT COUNT(*) as n FROM products");
console.log("Seeded:", JSON.stringify(cnt));