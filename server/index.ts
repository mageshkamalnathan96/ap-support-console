import express from "express";
import path from "node:path";
import { createApp } from "./app";

const app = createApp();
const dist = path.resolve(__dirname, "../dist");
app.use(express.static(dist));
app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => console.log(`AP Support Console API on http://localhost:${port}`));
