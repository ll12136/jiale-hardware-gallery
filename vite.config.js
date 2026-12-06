import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({base:process.env.VITE_BASE||(process.env.GITHUB_ACTIONS?'/jiale-hardware-gallery/':'/'),build:{target:'esnext',minify:false},publicDir:'exhibition',plugins:[react()],server:{host:'127.0.0.1'}});

