import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, Brain, Activity, Heart, Users, Shield, type LucideIcon } from 'lucide-react';
import BigFiveSEO from '../components/BigFiveSEO';
import { BIG_FIVE_DESCRIPTION } from '../data/bigFiveMetadata';
import { QUESTIONS, TRAITS, TRAIT_DESCRIPTIONS, type Trait } from '../data/bigFiveQuestions';
import { calculateScores, firstUnansweredIndex, parseProgress, PROGRESS_KEY, serializeProgress, type Answers, type Scores } from '../lib/bigFive';

const QUESTION_ANIMATION_SECONDS = 0.2;
const RESPONSE_LOCK_MS = 500;
const RESULTS_DELAY_MS = 800;

const OPTIONS = [
    { value: 1, label: "Pas du tout d'accord" },
    { value: 2, label: "Plutôt pas d'accord" },
    { value: 3, label: 'Neutre' },
    { value: 4, label: "Plutôt d'accord" },
    { value: 5, label: "Tout à fait d'accord" },
];

const TRAIT_ICONS: Record<Trait, LucideIcon> = {
    Ouverture: Brain,
    Conscience: Shield,
    Extraversion: Activity,
    Agréabilité: Heart,
    Névrosisme: Users,
};

const EXAMPLE_SCORES: Scores = { Ouverture: 75, Conscience: 60, Extraversion: 45, Agréabilité: 80, Névrosisme: 30 };

type Session =
    | { step: 'intro'; invalidSave?: boolean }
    | { step: 'test'; answers: Answers }
    | { step: 'calculating'; answers: Answers; scores: Scores }
    | { step: 'results'; answers: Answers; scores: Scores };

function continueWith(answers: Answers): Session {
    const scores = calculateScores(answers);
    return scores ? { step: 'calculating', answers, scores } : { step: 'test', answers };
}

function saveProgress(answers: Answers) {
    try {
        localStorage.setItem(PROGRESS_KEY, serializeProgress(answers));
    } catch {
        // Le questionnaire reste utilisable si le navigateur bloque le stockage.
    }
}

function focusHeading(heading: HTMLHeadingElement | null) {
    if (!heading) return;
    heading.focus({ preventScroll: true });
    const { top, bottom } = heading.getBoundingClientRect();
    if (top < 96 || bottom > window.innerHeight) heading.scrollIntoView({ block: 'center', behavior: 'instant' });
}

function RadarChart({ scores, isPreview = false }: { scores: Scores; isPreview?: boolean }) {
    const reduceMotion = useReducedMotion();
    const size = 300;
    const center = size / 2;
    const radius = 120;

    // Calcul des points du polygone
    const points = TRAITS.map((trait, i) => {
        const angle = (Math.PI * 2 * i) / TRAITS.length - Math.PI / 2;
        // Score est sur 100, on normalise sur 0-1
        const value = scores[trait] / 100;
        const x = center + Math.cos(angle) * (radius * value);
        const y = center + Math.sin(angle) * (radius * value);
        return `${x},${y}`;
    }).join(' ');

    // Grille de fond (pentagones concentriques)
    const gridLevels = [0.2, 0.4, 0.6, 0.8, 1];

    return (
        <div className="relative w-full max-w-[300px] mx-auto aspect-square">
            <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full overflow-visible" role="img" aria-label={`${isPreview ? 'Exemple de radar' : 'Radar des résultats'}. ${TRAITS.map(trait => `${TRAIT_DESCRIPTIONS[trait].title} ${scores[trait]} sur 100`).join('. ')}`}>
                {/* Grille */}
                {gridLevels.map((level, i) => (
                    <polygon
                        key={i}
                        points={TRAITS.map((_, j) => {
                            const angle = (Math.PI * 2 * j) / TRAITS.length - Math.PI / 2;
                            const x = center + Math.cos(angle) * (radius * level);
                            const y = center + Math.sin(angle) * (radius * level);
                            return `${x},${y}`;
                        }).join(' ')}
                        fill="none"
                        stroke="currentColor"
                        strokeOpacity={0.1}
                        className="text-neutral-900 dark:text-white"
                    />
                ))}

                {/* Axes */}
                {TRAITS.map((_, i) => {
                    const angle = (Math.PI * 2 * i) / TRAITS.length - Math.PI / 2;
                    const x = center + Math.cos(angle) * radius;
                    const y = center + Math.sin(angle) * radius;
                    return (
                        <line
                            key={`axis-${i}`}
                            x1={center}
                            y1={center}
                            x2={x}
                            y2={y}
                            stroke="currentColor"
                            strokeOpacity={0.1}
                            className="text-neutral-900 dark:text-white"
                        />
                    );
                })}

                {/* Zone de score */}
                <motion.polygon
                    initial={isPreview || reduceMotion ? false : { opacity: 0, scale: 0 }}
                    animate={{ opacity: 0.6, scale: 1 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    points={points}
                    fill="rgba(234, 179, 8, 0.5)"
                    stroke="rgb(234, 179, 8)"
                    strokeWidth="2"
                />

                {/* Labels */}
                {TRAITS.map((trait, i) => {
                    const angle = (Math.PI * 2 * i) / TRAITS.length - Math.PI / 2;
                    const x = center + Math.cos(angle) * (radius + 25);
                    const y = center + Math.sin(angle) * (radius + 20);

                    return (
                        <text
                            key={`label-${i}`}
                            x={x}
                            y={y}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            className="text-[10px] sm:text-xs font-medium fill-current text-neutral-600 dark:text-neutral-400 uppercase tracking-wider"
                        >
                            {TRAIT_DESCRIPTIONS[trait].shortLabel}
                        </text>
                    );
                })}
            </svg>
        </div>
    );
}

export default function BigFiveTest() {
    const [session, setSession] = useState<Session>({ step: 'intro' });
    const [isInteractive, setIsInteractive] = useState(false);
    const [readyQuestionId, setReadyQuestionId] = useState<number | null>(null);
    const answerLocked = useRef(true);
    const refocusIntro = useRef(false);
    const introHeading = useRef<HTMLHeadingElement>(null);
    const questionHeading = useRef<HTMLHeadingElement>(null);
    const resultsHeading = useRef<HTMLHeadingElement>(null);
    const reduceMotion = useReducedMotion();
    const { step } = session;
    const questionIndex = session.step === 'test' ? firstUnansweredIndex(session.answers) : -1;
    const question = QUESTIONS[questionIndex];
    const questionId = question?.id;
    const answersReady = readyQuestionId === questionId;

    useEffect(() => {
        setIsInteractive(true);
        try {
            const raw = localStorage.getItem(PROGRESS_KEY);
            if (raw === null) return;

            const restored = parseProgress(raw);
            if (restored === null) {
                setSession({ step: 'intro', invalidSave: true });
                localStorage.removeItem(PROGRESS_KEY);
                return;
            }
            saveProgress(restored);
            setSession(continueWith(restored));
        } catch {
            // Le test peut démarrer sans sauvegarde locale.
        }
    }, []);

    useEffect(() => {
        if (questionId === undefined) return;
        focusHeading(questionHeading.current);
        // Garder les options inactives pendant l’entrée et la fenêtre du double-clic.
        const timer = window.setTimeout(() => {
            answerLocked.current = false;
            setReadyQuestionId(questionId);
        }, RESPONSE_LOCK_MS);
        return () => window.clearTimeout(timer);
    }, [questionId]);

    useEffect(() => {
        if (session.step !== 'calculating') return;
        const timer = window.setTimeout(() => {
            setSession({ ...session, step: 'results' });
        }, RESULTS_DELAY_MS);
        return () => window.clearTimeout(timer);
    }, [session]);

    useEffect(() => {
        if (session.step === 'results') {
            try {
                // Un résultat ne conserve pas les réponses d’une tentative terminée.
                // Une autre tentative, entamée ailleurs entre-temps, reste en place.
                if (localStorage.getItem(PROGRESS_KEY) === serializeProgress(session.answers)) {
                    localStorage.removeItem(PROGRESS_KEY);
                }
            } catch {
                // Le profil reste visible sans stockage local.
            }
            focusHeading(resultsHeading.current);
        }
        if (session.step === 'intro' && refocusIntro.current) {
            refocusIntro.current = false;
            focusHeading(introHeading.current);
        }
    }, [session]);

    function startTest() {
        saveProgress({});
        setSession({ step: 'test', answers: {} });
    }

    function resetTest() {
        answerLocked.current = true;
        setReadyQuestionId(null);
        try {
            localStorage.removeItem(PROGRESS_KEY);
        } catch {
            // La réinitialisation en mémoire fonctionne sans stockage local.
        }
        refocusIntro.current = true;
        setSession({ step: 'intro' });
    }

    function handleAnswer(event: MouseEvent<HTMLButtonElement>, value: number) {
        if (session.step !== 'test' || !question || !answersReady || answerLocked.current || event.detail > 1) return;
        answerLocked.current = true;
        const answers = { ...session.answers, [question.id]: value };
        // Persister la réponse avant d’afficher l’item suivant, y compris à la dernière question.
        saveProgress(answers);
        setSession(continueWith(answers));
    }

    return (
        <div className="min-h-screen pt-24 pb-12 px-4 bg-sand-50 dark:bg-neutral-900 transition-colors duration-300">
            <BigFiveSEO />

            <div className="max-w-3xl mx-auto">

                {/* ÉTAPE 1 : INTRO */}
                {step === 'intro' && (
                    <div className="space-y-12">
                        {/* Hero Intro */}
                        <div className="text-center space-y-6">
                            <div className="inline-block p-4 rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 mb-2">
                                <Brain className="w-12 h-12" />
                            </div>
                            <h1 ref={introHeading} tabIndex={-1} className="text-4xl md:text-6xl font-bold text-neutral-900 dark:text-sand-50 tracking-tight focus:outline-none">
                                Test de Personnalité <span className="text-yellow-600 dark:text-yellow-400 block mt-2">Big Five (OCEAN)</span>
                            </h1>
                            <p className="text-xl text-neutral-600 dark:text-neutral-300 max-w-2xl mx-auto leading-relaxed">
                                {BIG_FIVE_DESCRIPTION}
                            </p>
                        </div>

                        {/* Visual Trait Row */}
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                            {TRAITS.map((trait) => {
                                const Icon = TRAIT_ICONS[trait];
                                const description = TRAIT_DESCRIPTIONS[trait];
                                return (
                                    <div key={trait} className="flex min-w-0 flex-col items-center p-3 bg-white dark:bg-neutral-800 rounded-xl shadow-sm border border-neutral-100 dark:border-neutral-700">
                                        <Icon className="w-6 h-6 text-yellow-500 mb-2" />
                                        <span className="font-bold text-sm text-center text-neutral-900 dark:text-white [overflow-wrap:anywhere]">{description.title}</span>
                                        <span className="text-xs text-neutral-600 dark:text-neutral-300 text-center leading-tight mt-1">{description.keywords}</span>
                                    </div>
                                )
                            })}
                        </div>

                        {/* Split: Trust Box + Preview */}
                        <div className="grid md:grid-cols-2 gap-8 items-center bg-white dark:bg-neutral-800 rounded-3xl p-8 shadow-sm border border-neutral-100 dark:border-neutral-700">
                            <div className="space-y-4">
                                <h2 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                                    <Shield className="w-6 h-6 text-yellow-500" aria-hidden="true" />
                                    Comment lire le résultat ?
                                </h2>
                                <p className="text-neutral-600 dark:text-neutral-300">
                                    Le modèle Big Five décrit cinq dimensions qui varient d’une personne à l’autre.
                                    Le radar vous aide à visualiser vos réponses sur chacune de ces dimensions.
                                </p>
                                <p className="text-neutral-600 dark:text-neutral-300">
                                    Répondez en pensant à ce qui vous ressemble le plus souvent. Les scores servent à explorer vos réponses, à votre rythme.
                                </p>
                            </div>
                            <figure className="text-center">
                                <div className="mb-4 rounded-xl bg-neutral-50 dark:bg-neutral-900/40 p-4">
                                    <RadarChart scores={EXAMPLE_SCORES} isPreview />
                                </div>
                                <figcaption className="inline-block text-xs font-bold text-neutral-600 dark:text-neutral-300 uppercase tracking-widest px-4 py-2 rounded-full border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800">
                                    Exemple de profil
                                </figcaption>
                            </figure>
                        </div>

                        {/* CTA */}
                        <div className="text-center pt-4">
                            {session.invalidSave && (
                                <p role="status" className="mb-4 text-sm text-neutral-700 dark:text-neutral-200">
                                    La progression enregistrée n’a pas pu être lue. Vous pouvez commencer un nouveau questionnaire.
                                </p>
                            )}
                            <button
                                type="button"
                                disabled={!isInteractive}
                                onClick={startTest}
                                className="group relative inline-flex items-center justify-center px-10 py-5 text-xl font-bold text-white transition-all duration-200 bg-neutral-900 dark:bg-white dark:text-neutral-900 rounded-full enabled:hover:scale-105 enabled:hover:shadow-xl disabled:opacity-60 focus:outline-none focus:ring-4 focus:ring-neutral-200 dark:focus:ring-neutral-700"
                            >
                                Commencer le questionnaire
                                <ArrowRight className="ml-2 w-6 h-6 group-hover:translate-x-1 transition-transform" />
                            </button>
                            <p className="mt-4 text-sm text-neutral-500 font-medium">
                                Environ 3 minutes · Gratuit · Sans inscription
                            </p>
                            <noscript><p className="mt-4 text-sm">Activez JavaScript pour répondre au questionnaire.</p></noscript>
                        </div>
                    </div>
                )}

                {step === 'test' && question && (
                    <div key={question.id} className="max-w-2xl mx-auto">
                        <div
                            role="progressbar"
                            aria-label="Réponses enregistrées"
                            aria-valuemin={0}
                            aria-valuemax={QUESTIONS.length}
                            aria-valuenow={Object.keys(session.answers).length}
                            className="mb-8 relative h-1 bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden"
                        >
                            <div
                                className="absolute top-0 left-0 h-full bg-yellow-500"
                                style={{ width: `${(Object.keys(session.answers).length / QUESTIONS.length) * 100}%` }}
                            />
                        </div>

                        <p id="big-five-question-number" className="mb-4 text-center text-sm font-medium text-neutral-600 dark:text-neutral-300 uppercase tracking-widest">
                            Question {questionIndex + 1} / {QUESTIONS.length}
                        </p>

                        <div className="min-h-[200px] flex items-center justify-center mb-8">
                            <motion.h2
                                id="big-five-question"
                                ref={questionHeading}
                                tabIndex={-1}
                                aria-describedby="big-five-question-number"
                                initial={reduceMotion ? false : { x: 16 }}
                                animate={{ x: 0 }}
                                transition={{ duration: QUESTION_ANIMATION_SECONDS }}
                                className="text-2xl md:text-3xl font-medium text-center text-neutral-900 dark:text-sand-50 focus:outline-none"
                            >
                                {question.text}
                            </motion.h2>
                        </div>

                        <div role="group" aria-labelledby="big-five-question" className="grid grid-cols-1 gap-3">
                            {OPTIONS.map(({ value, label }) => (
                                <button
                                    key={value}
                                    type="button"
                                    aria-disabled={!answersReady}
                                    onClick={event => handleAnswer(event, value)}
                                    onKeyDown={event => {
                                        if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
                                    }}
                                    className="w-full touch-manipulation text-left px-6 py-4 rounded-xl border-2 border-neutral-100 dark:border-neutral-800 bg-white dark:bg-neutral-800 transition-colors group flex items-center justify-between aria-disabled:cursor-wait aria-disabled:opacity-70 hover:border-yellow-500 dark:hover:border-yellow-500 hover:bg-yellow-50 dark:hover:bg-neutral-700/50 focus-visible:ring-2 focus-visible:ring-yellow-500"
                                >
                                    <span className="font-medium text-neutral-700 dark:text-neutral-200">
                                        {label}
                                    </span>
                                    <span aria-hidden="true" className="w-5 h-5 rounded-full border-2 border-neutral-300 dark:border-neutral-600 group-hover:border-yellow-500 flex items-center justify-center">
                                        <span className="w-2.5 h-2.5 rounded-full bg-yellow-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <div role="status" className={step === 'calculating' ? 'flex flex-col items-center justify-center py-20' : 'sr-only'}>
                    {step === 'calculating' && (
                        <>
                            <Brain aria-hidden="true" className="mb-6 h-16 w-16 text-yellow-500 motion-safe:animate-pulse" />
                            <p className="text-2xl font-bold text-neutral-900 dark:text-white">Calcul des scores…</p>
                        </>
                    )}
                </div>

                {/* ÉTAPE 4 : RÉSULTATS */}
                {session.step === 'results' && (
                    <motion.div
                        initial={reduceMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-12"
                    >
                        <div className="text-center mb-12">
                            <h2 ref={resultsHeading} tabIndex={-1} className="text-3xl md:text-4xl font-bold text-neutral-900 dark:text-sand-50 mb-4 focus:outline-none">
                                Votre Profil <span className="text-yellow-600 dark:text-yellow-400">Big Five</span>
                            </h2>
                            <p className="text-neutral-600 dark:text-neutral-300">
                                Chaque score situe vos réponses sur l’échelle de 0 à 100. Il ne vous compare pas à la population et ne constitue pas un diagnostic.
                            </p>
                        </div>

                        {/* Graphique Radar */}
                        <div className="bg-white dark:bg-neutral-800 rounded-3xl p-8 shadow-sm border border-neutral-100 dark:border-neutral-700 flex flex-col items-center">
                            <RadarChart scores={session.scores} />
                            <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-neutral-600 dark:text-neutral-300" aria-label="Légende du radar">
                                {TRAITS.map(trait => (
                                    <li key={trait}><strong>{TRAIT_DESCRIPTIONS[trait].shortLabel}</strong> · {TRAIT_DESCRIPTIONS[trait].title}</li>
                                ))}
                            </ul>
                        </div>

                        {/* Cartes détaillées */}
                        <div className="space-y-8">
                            {TRAITS.map((trait, index) => {
                                const score = session.scores[trait];
                                const info = TRAIT_DESCRIPTIONS[trait];
                                const Icon = TRAIT_ICONS[trait];
                                const interpretation = score === 50
                                    ? 'Le total de vos réponses pour cette dimension se situe au milieu de l’échelle.'
                                    : score < 50 ? info.towardLowerEnd : info.towardUpperEnd;

                                return (
                                    <motion.div
                                        key={trait}
                                        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: reduceMotion ? 0 : index * 0.1 }}
                                        className="bg-white dark:bg-neutral-800 rounded-2xl p-6 md:p-8 shadow-sm border border-neutral-100 dark:border-neutral-700 overflow-hidden relative"
                                    >
                                        <div className="flex flex-col md:flex-row gap-6 md:items-start">
                                            {/* Score Circle */}
                                            <div className="flex-shrink-0 flex flex-col items-center justify-center w-24">
                                                <div className="relative w-20 h-20 flex items-center justify-center">
                                                    <svg aria-hidden="true" className="w-full h-full transform -rotate-90">
                                                        <circle
                                                            cx="40" cy="40" r="36"
                                                            stroke="currentColor" strokeWidth="6"
                                                            fill="none"
                                                            className="text-neutral-100 dark:text-neutral-700"
                                                        />
                                                        <motion.circle
                                                            cx="40" cy="40" r="36"
                                                            stroke="currentColor" strokeWidth="6"
                                                            fill="none"
                                                            strokeDasharray={2 * Math.PI * 36}
                                                            initial={reduceMotion ? false : { strokeDashoffset: 2 * Math.PI * 36 }}
                                                            animate={{ strokeDashoffset: 2 * Math.PI * 36 * (1 - score / 100) }}
                                                            transition={{ duration: reduceMotion ? 0 : 1.5, ease: "easeOut" }}
                                                            className="text-yellow-500"
                                                        />
                                                    </svg>
                                                    <div className="absolute inset-0 flex items-center justify-center">
                                                        <span className="text-lg font-bold tabular-nums text-neutral-900 dark:text-white"><span aria-hidden="true">{score}/100</span><span className="sr-only">{score} sur 100</span></span>
                                                    </div>
                                                </div>
                                                {score === 50 && (
                                                    <span className="mt-2 text-center text-xs font-medium text-neutral-600 dark:text-neutral-300">Milieu de l’échelle</span>
                                                )}
                                            </div>

                                            {/* Content */}
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-3">
                                                    <Icon className="w-6 h-6 shrink-0 text-yellow-500" aria-hidden="true" />
                                                    <h3 className="text-2xl font-bold text-neutral-900 dark:text-white">{info.title}</h3>
                                                </div>

                                                <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed">
                                                    {interpretation}
                                                </p>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>

                        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 p-8 rounded-2xl border border-indigo-100 dark:border-indigo-900/50 text-center">
                            <h3 className="text-2xl font-bold text-neutral-900 dark:text-white mb-2">Pour aller plus loin</h3>
                            <p className="text-neutral-600 dark:text-neutral-300 mb-6 max-w-xl mx-auto">
                                Explorez nos articles de psychologie sur les émotions, les habitudes et les relations humaines.
                            </p>
                            <Link to="/blog/" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-indigo-600 text-white font-semibold shadow-md hover:bg-indigo-700 transition-colors">
                                Lire nos articles <ArrowRight className="w-5 h-5" aria-hidden="true" />
                            </Link>
                        </div>

                        {/* Restart */}
                        <div className="text-center py-8">
                            <button
                                type="button"
                                onClick={resetTest}
                                className="inline-flex items-center text-neutral-500 dark:text-neutral-400 hover:text-yellow-600 dark:hover:text-yellow-400 font-medium transition-colors"
                            >
                                <RotateCcw className="w-4 h-4 mr-2" />
                                Recommencer le test
                            </button>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
