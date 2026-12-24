import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { generateImage } from './server/pollinations.js';

// Serves /api/image during `npm run dev`, the same way Vercel does in production.
const imageApi = (key) => ({
  name: 'image-api',
  configureServer(server) {
    server.middlewares.use('/api/image', async (request, response) => {
      const { searchParams } = new URL(request.url, 'http://localhost');
      const result = await generateImage(searchParams.get('prompt'), searchParams.get('seed'), key);
      response.writeHead(result.status, Object.fromEntries(result.headers));
      response.end(Buffer.from(await result.arrayBuffer()));
    });
  },
});

export default defineConfig(({ mode }) => ({
  plugins: [react(), viteSingleFile(), imageApi(loadEnv(mode, process.cwd(), '').POLLINATIONS_KEY)],
}));
