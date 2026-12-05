export const BIG_FIVE_PATH = '/test-personnalite-big-five/';
export const BIG_FIVE_DESCRIPTION = 'Un questionnaire de 30 questions inspiré du modèle Big Five pour explorer cinq dimensions de la personnalité.';

export function getBigFiveMetadata(siteUrl = 'https://leveilmental.fr') {
    const baseUrl = siteUrl.replace(/\/$/, '');
    const canonical = `${baseUrl}${BIG_FIVE_PATH}`;
    const title = 'Test Big Five gratuit : analyse de personnalité';
    const siteName = 'L’Éveil Mental';
    const image = `${baseUrl}/images/resources/big-five-cover.webp`;
    const imageAlt = 'Illustration du questionnaire Big Five de L’Éveil Mental';
    const meta = [
        { name: 'description', content: BIG_FIVE_DESCRIPTION },
        { name: 'robots', content: 'index,follow' },
        { property: 'og:site_name', content: siteName },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: title },
        { property: 'og:description', content: BIG_FIVE_DESCRIPTION },
        { property: 'og:url', content: canonical },
        { property: 'og:image', content: image },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '634' },
        { property: 'og:image:alt', content: imageAlt },
        { property: 'og:locale', content: 'fr_FR' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:site', content: '@leveilmental' },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: BIG_FIVE_DESCRIPTION },
        { name: 'twitter:image', content: image },
        { name: 'twitter:image:alt', content: imageAlt },
    ];
    const breadcrumbs = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${baseUrl}/` },
            { '@type': 'ListItem', position: 2, name: 'Ressources', item: `${baseUrl}/ressources/` },
            { '@type': 'ListItem', position: 3, name: 'Test Big Five', item: canonical },
        ],
    };
    return { title: `${title} • ${siteName}`, canonical, meta, breadcrumbs };
}
