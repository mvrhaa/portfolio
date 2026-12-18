/** Written by vite.config.ts at build time: see scripts/build-info.ts. */
declare global {
  const __BUILD__: {
    commit: string
    builtAt: string
    /** the lowest Lighthouse score CI accepts, by category */
    budgets: Record<string, number>
  }
}

export {}
