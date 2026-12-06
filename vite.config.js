import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

// base relativa: o build funciona em qualquer pasta/subcaminho de hospedagem
export default defineConfig({ base: './', plugins: [svelte()] })
