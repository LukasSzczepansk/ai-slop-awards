import { demo } from "../lib/demo";
import fs from "node:fs";
fs.writeFileSync(".demo.json", JSON.stringify(demo()));
