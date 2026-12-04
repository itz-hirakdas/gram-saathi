
import { defineConfig } from "vite";
import { resolve } from "path";
import { fileURLToPath } from "url";

const rootDir = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
    base: "/",

    build: {
        outDir: "dist",
        emptyOutDir: true,

        rollupOptions: {
            input: {
                home: resolve(rootDir, "index.html"),

                login: resolve(rootDir, "pages/auth/login.html"),
                signup: resolve(rootDir, "pages/auth/signup.html"),

                resident: resolve(
                    rootDir,
                    "pages/dashboard/resident-dashboard/user.html"
                ),

                admin: resolve(
                    rootDir,
                    "pages/dashboard/admin-dashboard/admin.html"
                ),

                gp: resolve(
                    rootDir,
                    "pages/dashboard/gp-dashboard/gp.html"
                ),

                block: resolve(
                    rootDir,
                    "pages/dashboard/block-dashboard/block.html"
                ),

                district: resolve(
                    rootDir,
                    "pages/dashboard/district-dashboard/district.html"
                ),

                state: resolve(
                    rootDir,
                    "pages/dashboard/state-dashboard/state.html"
                )
            }
        }
    }
});
