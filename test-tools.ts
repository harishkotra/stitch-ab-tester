import { stitch } from "@google/stitch-sdk";

console.log("Stitch singleton keys:", Object.keys(stitch));
console.log("Stitch prototype keys:", Object.keys(Object.getPrototypeOf(stitch)));
