import { defineConfig } from '@playwright/test'

export default defineConfig({ testDir: './tests/electron', fullyParallel: true, workers: 4 })
