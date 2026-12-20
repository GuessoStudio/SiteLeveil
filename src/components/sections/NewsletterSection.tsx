import GuideSignupForm from '../GuideSignupForm'

// Section du guide gratuit « Le deuxième regard » (page d'accueil, ancre #newsletter).
// Le formulaire et ses règles de consentement sont dans GuideSignupForm.
export default function NewsletterSection() {
  return (
    <section id="newsletter" className="py-20 bg-sand-50 dark:bg-neutral-900">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-10 items-center">

          {/* Présentation du guide */}
          <div className="text-center md:text-left">
            <img
              src="/images/guides/le-deuxieme-regard-couverture.webp"
              alt="Couverture du guide Le deuxième regard : deux profils de tête superposés, le second en doré, sur fond beige"
              width={480}
              height={853}
              loading="lazy"
              decoding="async"
              className="w-40 md:w-52 h-auto rounded-lg shadow-xl mx-auto md:mx-0 mb-6"
            />
            <p className="text-sm font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400 mb-2">
              Guide gratuit
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 dark:text-white mb-4">
              Le deuxième regard
            </h2>
            <p className="text-neutral-600 dark:text-neutral-300 mb-3">
              12&nbsp;expériences à faire seul, sur votre téléphone, pour découvrir
              les angles morts de votre cerveau. Chacune est suivie de son explication,
              appuyée sur des études publiées et sur leurs limites.
            </p>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Format PDF, conçu pour la lecture sur smartphone.
            </p>
          </div>

          {/* Card formulaire */}
          <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-xl p-8 md:p-10">
            <GuideSignupForm idp="nl" source="newsletter_section" />
          </div>

        </div>
      </div>
    </section>
  )
}
