import { defineConfig } from "orval";

export default defineConfig({
  api: {
    input: "http://localhost:8080/swagger/doc.json",
    output: {
      target: "./src/api/generated.ts",
      client: "react-query",
      mode: "tags-split",
      httpClient: "axios",
    },
  },
});