import React from "react";
import { createRoot } from "react-dom/client";
import { Player } from "./ui";
import "./style.css";
const c = JSON.parse(document.getElementById("data")!.textContent!);
document.title = c.title;
createRoot(document.getElementById("root")!).render(<Player c={c} />);
