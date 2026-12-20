// src/components/calculator/LeadMagnet.tsx
//
// Offre du guide gratuit après le calcul. Les résultats du calculateur (horaires,
// âge, difficulté de sommeil) ne quittent jamais le navigateur : seul le formulaire
// du guide (adresse e-mail, prénom facultatif, case newsletter distincte) est envoyé,
// à la fonction `subscribe` (Brevo). L'ancien envoi à Formspree, avec les résultats,
// a été retiré.

import GuideSignupForm from '../GuideSignupForm';

const LeadMagnet = () => (
    <div className="not-prose bg-white dark:bg-neutral-800 rounded-2xl p-8 shadow-xl border border-neutral-200 dark:border-neutral-700">
        <p className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400 mb-2">Guide gratuit</p>
        <h3 className="text-2xl font-bold text-neutral-900 dark:text-white mb-2">
            Le deuxième regard
        </h3>
        <p className="text-neutral-600 dark:text-neutral-300 mb-6">
            12 expériences qui révèlent les angles morts de votre cerveau, à faire seul sur votre
            téléphone. Recevez le guide par e-mail. Les résultats de votre calcul ne sont pas transmis.
        </p>
        <GuideSignupForm idp="sommeil-calc" />
    </div>
);

export default LeadMagnet;
