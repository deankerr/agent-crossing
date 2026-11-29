import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { Counter } from "./Counter";

createRoot(document.querySelector("#root")).render(
  <StrictMode>
    <Counter />
  </StrictMode>
);
