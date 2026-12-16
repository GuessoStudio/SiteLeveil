// src/hooks/useGA4Sleep.ts
/**
 * Ancien suivi GA4 du calculateur de sommeil, neutralisé.
 *
 * GA4 a été retiré volontairement du site (décembre 2026, voir
 * docs/exploitation.md). Ce hook garde la même interface pour ne pas toucher
 * au calculateur, mais n'envoie plus rien et ne charge aucun script tiers.
 * La mesure d'audience passe par L'Éveil Analytics (src/lib/siteAnalytics/).
 */
const rien = () => {};

export const useGA4Sleep = () => ({
    trackPageView: rien,
    trackCalculation: (_data: {
        bedtime: string;
        wakeTime: string;
        duration: number;
        age?: number;
        numCycles: number;
    }) => {},
    trackLead: (_challenge: string) => {},
    trackShare: (_platform: string) => {},
    trackFormStart: rien,
    trackFormAbandoned: (_step: string) => {},
});
