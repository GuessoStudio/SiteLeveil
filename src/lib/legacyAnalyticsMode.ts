export const legacyAnalyticsDisabled = import.meta.env.VITE_LEGACY_GA_DISABLED === 'true' ||
  import.meta.env.VITE_BFAS40_LOCAL_PREVIEW === 'true' ||
  import.meta.env.VITE_BIG_FIVE_VERSION === 'bfas40'
