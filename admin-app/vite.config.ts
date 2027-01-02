import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  base: "/dashboard/",
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    outDir: path.resolve(__dirname, "../dashboard"),
    emptyOutDir: true,
    sourcemap: false,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react": ["react", "react-dom", "react-router-dom", "react-helmet-async"],
          "vendor-firebase": ["firebase/app", "firebase/auth"],
          "vendor-charts": ["recharts"],
          "vendor-ui": [
            "lucide-react",
            "@radix-ui/react-accordion",
            "@radix-ui/react-slider",
            "@radix-ui/react-slot",
            "@radix-ui/react-toast",
          ],
        },
      },
    },
  },
});
