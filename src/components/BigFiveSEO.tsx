import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { getBigFiveMetadata } from '../data/bigFiveMetadata';

export default function BigFiveSEO({ version = 'v1' }: { version?: 'v1' | 'bfas40' }) {
    const metadata = getBigFiveMetadata(
        import.meta.env.VITE_SITE_URL || undefined, version, import.meta.env.VITE_BFAS40_LOCAL_PREVIEW === 'true'
    );
    useEffect(() => {
        // En navigation interne, le document d’origine garde sa description statique.
        // La restituer à la sortie pour préserver le comportement des autres routes.
        const fallback = document.head.querySelector('meta[name="description"]:not([data-rh])');
        if (!fallback) return;

        const next = fallback.nextSibling;
        fallback.remove();
        return () => {
            document.head.insertBefore(fallback, next?.parentNode === document.head ? next : null);
        };
    }, []);

    return (
        <>
            <Helmet defer={false} title={metadata.title} meta={metadata.meta}>
                <link rel="canonical" href={metadata.canonical} />
            </Helmet>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(metadata.breadcrumbs).replace(/</g, '\\u003c') }}
            />
        </>
    );
}
