// src/pages/Resources.tsx
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Download, BookOpen, Video, Smartphone, Filter, Search, Star, Clock, Users, Brain } from 'lucide-react'
import EmailCaptureModal from '../components/EmailCaptureModal'
import SEO from '../components/SEO'
import { BFAS40_DESCRIPTION, BIG_FIVE_DESCRIPTION, BIG_FIVE_PATH } from '../data/bigFiveMetadata'

const Resources = () => {
  const navigate = useNavigate()
  const [activeFilter, setActiveFilter] = useState('Tous')
  const [searchTerm, setSearchTerm] = useState('')

  // État pour le modal
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedResource, setSelectedResource] = useState<any>(null)

  const categories = ['Tous', 'E-books', 'Guides', 'Outils', 'Applications']

  const resources = [
    {
      id: 0,
      title: "Test de Personnalité Big Five (OCEAN)",
      description: import.meta.env.VITE_BFAS40_LOCAL_PREVIEW === 'true' ? BFAS40_DESCRIPTION : BIG_FIVE_DESCRIPTION,
      category: "Outils",
      type: "Test Interactif",
      image: "/images/resources/big-five-cover.webp",
      free: true,
      isWebApp: true,
      webAppUrl: BIG_FIVE_PATH,
    },
    {
      id: 101, // ID Special
      title: "Neuro-Journal (Beta)",
      description: "Votre compagnon quotidien pour tracker votre santé mentale (Humeur, Sommeil, Énergie). Données 100% privées & locales.",
      category: "Outils",
      type: "Web App",
      users: "Beta",
      rating: 5.0,
      image: "/images/resources/neuro-journal-cover.webp", // Fallback needed if not exists, but code handles it with Icon
      free: true,
      isWebApp: true,
      webAppUrl: "/neuro-journal/onboarding/",
      featured: true
    },
    {
      id: 102,
      title: "Stress Zéro, Finances Héros",
      description: "Le livre et la méthode complète pour retrouver la sérénité financière en 30 jours, sans privation.",
      category: "E-books",
      type: "Livre / Méthode",
      users: "Bestseller",
      rating: 4.9,
      image: "/images/resources/Cover.webp",
      free: false,
      isWebApp: true,
      webAppUrl: "/stress-zero/",
      featured: true
    },
    {
      id: 1,
      title: "21 Déclencheurs Mentaux pour Réussir",
      description: "Guide complet des biais cognitifs et techniques de persuasion basés sur la psychologie comportementale.",
      category: "E-books",
      type: "PDF",
      pages: 28,
      downloads: 2500,
      rating: 4.8,
      image: "/images/resources/21-déclencheurs-mentaux-pour-réussir.webp",
      featured: true,
      free: true,
      downloadUrl: "/resources/21-declencheurs-mentaux-pour-reussir.pdf"
    },
    {
      id: 2,
      title: "Tracker d'Habitudes Scientifique",
      description: "Application web pour suivre vos habitudes avec des insights basés sur la recherche comportementale.",
      category: "Applications",
      type: "Web App",
      users: "5K+",
      rating: 4.6,
      image: "/images/resources/habit-tracker-cover.webp",
      free: true,
      isWebApp: true,
      webAppUrl: "/habit-tracker/"
    },
    {
      id: 3,
      title: "RESET MENTAL EXPRESS",
      description: "Protocole neuroscientifique de 5 minutes pour apaiser ton cerveau saturé. 3 étapes simples basées sur la recherche.",
      category: "Guides",
      type: "PDF",
      pages: 6,
      downloads: 100,
      rating: 4.6,
      image: "/images/resources/reset-mental-express.webp",
      featured: true,
      free: true,
      downloadUrl: "/resources/reset-mental-express.pdf"
    },
    {
      id: 5,
      title: "5 protocoles pour booster ta plasticité synaptique",
      description: "Checklist scientifique : 5 actions concrètes validées par la recherche pour renforcer tes connexions neuronales et améliorer ta mémoire.",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/resources/plasticite-synaptique-checklist-cover.webp",
      free: true,
      downloadUrl: "/Downloads/plasticite-synaptique-checklist.pdf"
    },
    {
      id: 11,
      title: "7 Neurotransmetteurs de l'Humeur",
      description: "Checklist scientifique : les 7 molécules qui régulent vos états émotionnels, leurs leviers naturels et le mythe du déséquilibre chimique déconstruit.",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/resources/neurotransmetteurs-humeur-cerveau-cover.webp",
      free: true,
      downloadUrl: "/Downloads/neurotransmetteurs-humeur-checklist.pdf"
    },
    {
      id: 20,
      title: "Écoute active — Les 5 techniques de Carl Rogers",
      description: "Guide pratique A5 : les 5 techniques Rogers avec exemples du quotidien, différence avec la CNV, et les 3 obstacles à éviter. Basé sur Wang 2022 (fNIRS) et Kluger 2023 (N=3858).",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/resources/ecoute-active-technique-carl-rogers-cover.webp",
      free: true,
      downloadUrl: "/Downloads/ecoute-active-technique-carl-rogers-guide.pdf"
    },
    {
      id: 19,
      title: "Carte mémo CNV — Les 4 étapes OSBD",
      description: "Recto-verso A5 à imprimer : les 4 étapes OSBD avec exemples concrets, les 3 pièges à éviter, et ce que la science dit vraiment sur la CNV (Park 2025, Huang 2025).",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/resources/communication-non-violente-cnv-cover.webp",
      free: true,
      downloadUrl: "/Downloads/communication-non-violente-cnv-guide.pdf"
    },
    {
      id: 10,
      title: "Empathie sans épuisement : les 4 leviers validés",
      description: "Checklist scientifique : 4 protocoles concrets pour développer l'empathie sans fatigue compassionnelle, basés sur les neurosciences (Singer, Klimecki, Keysers).",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/resources/empathie-neurones-miroirs-cover.webp",
      free: true,
      downloadUrl: "/Downloads/empathie-neurones-miroirs-checklist.pdf"
    },
    {
      id: 21,
      title: "Carte mémo Mindset de croissance — Les 5 pratiques de Dweck",
      description: "Recto-verso A5 à imprimer : les 5 pratiques validées, tableau fixe vs croissance, ce que la science dit vraiment (Moser 2011, Macnamara & Burgoyne 2023, Goran & Jiang 2025) et les pièges classiques à éviter.",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/resources/mindset-de-croissance-psychologie-dweck-cover.webp",
      free: true,
      downloadUrl: "/Downloads/mindset-de-croissance-guide.pdf"
    },
    {
      id: 22,
      title: "Protocole des 90 Premières Minutes",
      description: "Le protocole neurologique complet du matin : CAR, lumière circadienne, BDNF et focus profond. Basé sur les études Stalder & Foster.",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/resources/routine-matinale-scientifique-cerveau-cover.webp",
      free: true,
      downloadUrl: "/Downloads/routine-matinale-scientifique-cerveau-guide.pdf"
    },
    {
      id: 23,
      title: "6 Méthodes pour Résoudre un Conflit",
      description: "Fiche de référence : fenêtre d'inhibition, 4 Cavaliers de Gottman, méthode Harvard, CNV. Classées par phase d'intervention avec application pratique.",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/articles/resoudre-un-conflit-methodes-psychologie-cover.webp",
      free: true,
      downloadUrl: "/Downloads/resoudre-un-conflit-methodes-psychologie-guide.html"
    },
    {
      id: 24,
      title: "Fiche Objectif SMART+ — le modèle en 4 leviers",
      description: "Formuler un objectif que ton cerveau tient vraiment : cible précise et difficile, alignement, plan si/alors et calibration à 85 %. Sources : Locke & Latham, Gollwitzer, Höpfner & Keith.",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/articles/objectifs-smart-methode-neurosciences-cover.webp",
      free: true,
      downloadUrl: "/Downloads/objectifs-smart-methode-neurosciences-guide.pdf"
    },
    {
      id: 25,
      title: "Fiche Changer une Habitude — le protocole en 4 étapes",
      description: "Agir sur le cerveau, pas sur la volonté : repérer le signal, modifier le contexte, empiler sur un déclencheur stable, tenir dans la durée. Sources : Lally (UCL), Tricomi (Caltech), Wood (USC), Graybiel (MIT).",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/articles/formation-habitudes-cerveau-neurosciences-cover.webp",
      free: true,
      downloadUrl: "/Downloads/formation-habitudes-cerveau-neurosciences-guide.pdf"
    },
    {
      id: 26,
      title: "Fiche Deep Work — le protocole de concentration en 4 étapes",
      description: "Retrouver un focus profond par le mécanisme du cerveau : choisir la tâche, créer le vide, tenir un bloc, clôturer sans attention résiduelle. Sources : Mark (UC Irvine), Leroy (Minnesota), Kelly & Milham (NYU).",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/articles/concentration-profonde-deep-work-neurosciences-cover.webp",
      free: true,
      downloadUrl: "/Downloads/concentration-profonde-deep-work-neurosciences-guide.pdf"
    },
    {
      id: 27,
      title: "Les 12 biais cognitifs + le réflexe anti-biais",
      description: "La liste des 12 biais les plus courants avec leur origine experimentale, plus les 4 questions du réflexe anti-biais à se poser avant toute décision. Sources : Tversky & Kahneman, De Martino, Nature Human Behaviour 2025.",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/articles/biais-cognitifs-liste-psychologie-cover.webp",
      free: true,
      downloadUrl: "/Downloads/biais-cognitifs-liste-psychologie-guide.pdf"
    },
    {
      id: 28,
      title: "10 solutions contre l'anxiété classées par niveau de preuve",
      description: "Les 10 solutions contre l'anxiété avec leur mécanisme cérébral, leur niveau de preuve et un protocole pratique. De la TCC à la cohérence cardiaque. Sources : Chavanne & Robinson 2021, Journal of Anxiety Disorders 2023, Frontiers in Neuroscience 2025.",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/articles/anxiete-mecanismes-neurologiques-solutions-scientifiques-cover.webp",
      free: true,
      downloadUrl: "/Downloads/anxiete-mecanismes-neurologiques-solutions-scientifiques-guide.pdf"
    },
    {
      id: 29,
      title: "Les 7 étapes de récupération après un burn-out",
      description: "Le parcours de récupération neurobiologique en 7 étapes, avec le mécanisme cérébral de chacune, les signaux d'alerte et les délais réalistes. Sources : revue MRI 2025, Regensburg Burnout Project 2024, EEG 2025.",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/articles/burn-out-signaux-neurobiologiques-recuperation-cover.webp",
      free: true,
      downloadUrl: "/Downloads/burn-out-signaux-neurobiologiques-recuperation-guide.pdf"
    },
    {
      id: 30,
      title: "Checklist : démarrer la méditation en 8 semaines",
      description: "La structure semaine par semaine du protocole MBSR, les 5 repères pour débuter et ce que chaque étape entraîne dans le cerveau. Sources : Hölzel 2011, Fox 2014, Pernet 2021.",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/articles/meditation-effets-cerveau-cover.webp",
      free: true,
      downloadUrl: "/Downloads/meditation-effets-cerveau-checklist.pdf"
    },
    {
      id: 31,
      title: "Checklist : soutenir son axe intestin-cerveau",
      description: "Les 4 voies de communication microbiote-cerveau expliquées simplement, les 5 leviers du quotidien et les aliments qui nourrissent un microbiote varié. Sources : Zhuang 2024, Lee 2025, Yano 2015.",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/articles/axe-intestin-cerveau-microbiote-humeur-cover.webp",
      free: true,
      downloadUrl: "/Downloads/axe-intestin-cerveau-microbiote-humeur-checklist.pdf"
    },
    {
      id: 32,
      title: "Checklist : renforcer sa résilience en 5 piliers",
      description: "Les 5 leviers d'entraînement de la résilience, le mécanisme cérébral de chacun et un exercice concret par pilier. Sources : Davidson & McEwen 2012, Southwick & Charney.",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/articles/resilience-psychologique-developper-cover.webp",
      free: true,
      downloadUrl: "/Downloads/resilience-psychologique-developper-checklist.pdf"
    },
    {
      id: 33,
      title: "Checklist : les 7 compétences de l'intelligence sociale",
      description: "Les 7 compétences relationnelles inspirées du cadre de Goleman, le mécanisme cérébral de chacune et un exercice concret par compétence. Sources : Goleman 2006, Saxe & Kanwisher 2003, Dunbar 1993, Holt-Lunstad 2010.",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/articles/intelligence-sociale-competences-relationnelles-cover.webp",
      free: true,
      downloadUrl: "/Downloads/intelligence-sociale-competences-relationnelles-checklist.pdf"
    },
    {
      id: 34,
      title: "Checklist : résister à la pression sociale en 5 leviers",
      description: "Les 5 leviers pour reprendre la main face au conformisme, le mécanisme psychologique de chacun et une phrase-clé à se dire dans le feu de l'action. Sources : Asch 1955, Deutsch & Gerard 1955, Milgram 1963, Klucharev 2009, Moscovici.",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/articles/influence-sociale-conformisme-cover.webp",
      free: true,
      downloadUrl: "/Downloads/influence-sociale-conformisme-checklist.pdf"
    },
    {
      id: 35,
      title: "Checklist : penser plus clairement en 6 leviers",
      description: "Les 6 leviers de la pensée critique, le mécanisme cognitif de chacun et une question-clé à se poser avant de croire ou de partager. Sources : Pennycook 2020, Mercier & Sperber 2011, Stanovich, Wason.",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/articles/pensee-critique-developper-cover.webp",
      free: true,
      downloadUrl: "/Downloads/pensee-critique-developper-checklist.pdf"
    },
    {
      id: 36,
      title: "La carte des 7 compétences relationnelles",
      description: "Une fiche A4 : les 7 compétences de la communication interpersonnelle (écoute, empathie, CNV, ACR, conflit, influence sociale, intelligence sociale), leur utilité et le premier réflexe pour chacune.",
      category: "Guides",
      type: "PDF",
      pages: 1,
      rating: 5.0,
      image: "/images/articles/guide-communication-interpersonnelle-cover.webp",
      free: true,
      downloadUrl: "/Downloads/guide-communication-interpersonnelle-carte.pdf"
    },
    {
      id: 4,
      title: "Calculateur de Sommeil",
      description: "Découvre ton heure de coucher optimale basée sur les cycles de 90 minutes. Réveille-toi FRAIS chaque matin.",
      category: "Outils",
      type: "Web App",
      users: "2K+",
      rating: 4.8,
      image: "/images/resources/calculator-sleep.webp",
      free: true,
      isWebApp: true,
      webAppUrl: "/calculateur-sommeil/"
    }
  ]

  const getIcon = (category: string) => {
    switch (category) {
      case 'E-books': return BookOpen
      case 'Guides': return BookOpen
      case 'Vidéos': return Video
      case 'Applications': return Smartphone
      case 'Outils': return Brain
      default: return BookOpen
    }
  }

  const filteredResources = resources.filter(resource => {
    const matchesFilter = activeFilter === 'Tous' || resource.category === activeFilter
    const matchesSearch = resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesFilter && matchesSearch
  })

  // Fonction pour gérer le clic sur télécharger
  const handleDownloadClick = (resource: any) => {
    // Si c'est une web app, rediriger directement
    if (resource.isWebApp && resource.webAppUrl) {
      navigate(resource.webAppUrl)
      return
    }

    // Sinon, ouvrir le modal de capture d'email
    setSelectedResource(resource)
    setModalOpen(true)
  }

  return (
    <div className="min-h-screen py-20">
      <SEO
        title="Ressources : e-books, guides et outils gratuits"
        description="E-books, guides pratiques, outils et méditations fondés sur les neurosciences pour accélérer votre développement personnel. Ressources gratuites."
        path="/ressources/"
        type="website"
      />

      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-neutral-900 dark:text-white mb-4">
            Ressources L'Éveil
          </h1>
          <p className="text-xl text-neutral-600 dark:text-neutral-300 max-w-2xl mx-auto">
            E-books, guides pratiques, outils et méditations pour accélérer votre développement personnel
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <input
              type="text"
              placeholder="Rechercher une ressource..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          <Filter className="w-5 h-5 text-neutral-500 self-center" />
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveFilter(category)}
              className={`px-6 py-2 rounded-lg font-medium transition-all ${activeFilter === category
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-white dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-700'
                }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Featured Resource */}
        {activeFilter === 'Tous' && (
          (() => {
            const featuredResource = resources.find(r => r.featured && r.id === 1);
            if (!featuredResource) return null;

            return (
              <div className="mb-16">
                <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-2xl overflow-hidden shadow-2xl">
                  <div className="p-8 md:p-12 flex flex-col md:flex-row items-center gap-8">
                    <div className="flex-1 text-white">
                      <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-semibold mb-4">
                        <Star className="w-4 h-4 text-yellow-300" />
                        <span>Ressource vedette</span>
                      </div>
                      <h2 className="text-3xl md:text-4xl font-bold mb-4">
                        {featuredResource.title}
                      </h2>
                      <p className="text-lg text-indigo-100 mb-6">
                        {featuredResource.description}
                      </p>
                      <div className="flex items-center gap-6 text-sm text-indigo-100 mb-6">
                        {featuredResource.pages && (
                          <div className="flex items-center gap-1">
                            <BookOpen className="w-4 h-4" />
                            <span>{featuredResource.pages} pages</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <Download className="w-4 h-4" />
                          <span>2500+ téléchargements</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-400" />
                          <span>{featuredResource.rating}/5</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDownloadClick(featuredResource)}
                        className="bg-white text-indigo-600 px-8 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition-colors inline-flex items-center gap-2"
                      >
                        <Download className="w-5 h-5" />
                        Télécharger gratuitement
                      </button>
                    </div>
                    <div className="w-full md:w-64 h-48 bg-white/10 rounded-xl overflow-hidden">
                      <img
                        src={featuredResource.image}
                        alt={featuredResource.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })()
        )}

        {/* Resources Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredResources.map((resource) => {
            const IconComponent = getIcon(resource.category)
            return (
              <div
                key={resource.id}
                className="bg-white dark:bg-neutral-800 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 group"
              >
                <div className="relative h-48 bg-neutral-100 dark:bg-neutral-700 overflow-hidden">
                  {resource.image ? (
                    <img
                      src={resource.image}
                      alt={resource.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <IconComponent className="w-16 h-16 text-neutral-300 dark:text-neutral-600" />
                    </div>
                  )}
                  {resource.featured && (
                    <div className="absolute top-3 right-3">
                      <Star className="w-6 h-6 text-yellow-400 fill-current" />
                    </div>
                  )}
                  <div className="absolute top-3 left-3">
                    <span className="bg-indigo-600 text-white px-3 py-1 rounded-full text-xs font-semibold">
                      {resource.category}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400 mb-2">
                    <IconComponent className="w-4 h-4" />
                    <span>{resource.type}</span>
                  </div>

                  <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {resource.title}
                  </h3>

                  <p className="text-neutral-600 dark:text-neutral-300 text-sm mb-4 line-clamp-2">
                    {resource.description}
                  </p>

                  {(resource.pages || resource.users || resource.rating != null) && (
                    <div className="flex items-center justify-between mb-4 text-sm text-neutral-500 dark:text-neutral-400">
                      {resource.pages && (
                        <div className="flex items-center gap-1">
                          <BookOpen className="w-4 h-4" />
                          <span>{resource.pages} pages</span>
                        </div>
                      )}
                      {resource.users && (
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          <span>{resource.users}</span>
                        </div>
                      )}
                      {resource.rating != null && (
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span>{resource.rating}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {resource.isWebApp && resource.webAppUrl ? (
                    /* Vrai <a href> : un <button onClick={navigate}> n'existe pas dans le
                       HTML pre-rendu, Google ne peut donc pas suivre le lien. C'est ce qui
                       privait /calculateur-sommeil/ de tout lien entrant depuis cette page. */
                    <Link
                      to={resource.webAppUrl}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <Smartphone className="w-5 h-5" />
                      Accéder à l'outil
                    </Link>
                  ) : (
                    <button
                      onClick={() => handleDownloadClick(resource)}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <Download className="w-5 h-5" />
                      Télécharger gratuitement
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {filteredResources.length === 0 && (
          <div className="text-center py-16">
            <p className="text-xl text-neutral-500 dark:text-neutral-400">
              Aucune ressource ne correspond à votre recherche
            </p>
          </div>
        )}

        {/* CTA */}
        <div className="text-center mt-16">
          <div className="bg-neutral-50 dark:bg-neutral-800 rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mb-4">
              Vous ne trouvez pas ce que vous cherchez ?
            </h2>
            <p className="text-neutral-600 dark:text-neutral-300 mb-6">
              Contactez-nous pour suggérer de nouvelles ressources ou poser vos questions
            </p>
            <a
              href="/contact/"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors inline-block"
            >
              Nous contacter
            </a>
          </div>
        </div>
      </div>

      {/* Modal de capture d'email */}
      <EmailCaptureModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        resourceTitle={selectedResource?.title || ''}
        resourceFile={selectedResource?.downloadUrl || ''}
        onSuccess={(email) => {
          console.log('Email capturé:', email)
          // Vous pouvez ajouter ici un tracking ou une notification
        }}
      />
    </div>
  )
}

export default Resources
