import path from "path"
import react from "@vitejs/plugin-react-swc"
import { defineConfig } from "vite"
import basicSsl from '@vitejs/plugin-basic-ssl'

export default defineConfig(({ mode }) => (
    {
        plugins: [
            react(),
            // Use this if you want to use HTTPS in development
            // ...(mode == "development" ? [basicSsl()] : [])
        ],
        resolve: {
            alias: {
                "@": path.resolve(__dirname, "./src"),
            },
        },
        // server: (mode == "development") ? { host: '127.0.0.1', port: 443 } : {}
        server: (mode == "development") ? { host: '127.0.0.1', port: 5173 } : {},
    }
));
