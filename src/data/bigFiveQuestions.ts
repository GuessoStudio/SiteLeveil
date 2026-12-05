export const TRAITS = ['Ouverture', 'Conscience', 'Extraversion', 'Agréabilité', 'Névrosisme'] as const;
export type Trait = typeof TRAITS[number];

export interface Question {
    id: number;
    text: string;
    trait: Trait;
    reversed: boolean; // Si true, la réponse est recodée par 6 − réponse.
}

// Questionnaire en français inspiré du modèle Big Five. Réponses de 1 à 5.
export const QUESTIONS: Question[] = [
    // Ouverture (Openness)
    { id: 1, text: "J'ai une imagination débordante.", trait: 'Ouverture', reversed: false },
    { id: 6, text: "J'aime réfléchir à des concepts abstraits.", trait: 'Ouverture', reversed: false },
    { id: 11, text: "Je suis peu intéressé(e) par les idées abstraites.", trait: 'Ouverture', reversed: true },
    { id: 16, text: "J'ai des difficultés à comprendre les idées abstraites.", trait: 'Ouverture', reversed: true },
    { id: 21, text: "J'aime l'art, la musique ou la littérature.", trait: 'Ouverture', reversed: false },
    { id: 26, text: "Je n'ai pas beaucoup de curiosité intellectuelle.", trait: 'Ouverture', reversed: true },

    // Conscienciosité (Conscientiousness)
    { id: 2, text: "Je suis toujours préparé(e).", trait: 'Conscience', reversed: false },
    { id: 7, text: "Je laisse souvent mes affaires traîner.", trait: 'Conscience', reversed: true },
    { id: 12, text: "Je prête attention aux détails.", trait: 'Conscience', reversed: false },
    { id: 17, text: "Je remets souvent les choses au lendemain.", trait: 'Conscience', reversed: true },
    { id: 22, text: "J'aime l'ordre et la régularité.", trait: 'Conscience', reversed: false },
    { id: 27, text: "Je néglige parfois mes devoirs.", trait: 'Conscience', reversed: true },

    // Extraversion
    { id: 3, text: "Je me sens à l'aise avec les gens.", trait: 'Extraversion', reversed: false },
    { id: 8, text: "Je reste souvent en retrait.", trait: 'Extraversion', reversed: true },
    { id: 13, text: "J'aime être au centre de l'attention.", trait: 'Extraversion', reversed: false },
    { id: 18, text: "Je ne parle pas beaucoup.", trait: 'Extraversion', reversed: true },
    { id: 23, text: "Je commence souvent les conversations.", trait: 'Extraversion', reversed: false },
    { id: 28, text: "Je préfère rester silencieux(se) entouré(e) d'inconnus.", trait: 'Extraversion', reversed: true },

    // Agréabilité (Agreeableness)
    { id: 4, text: "Je compatis aux émotions des autres.", trait: 'Agréabilité', reversed: false },
    { id: 9, text: "Je ne m'intéresse pas vraiment aux autres.", trait: 'Agréabilité', reversed: true },
    { id: 14, text: "J'insulte parfois les gens.", trait: 'Agréabilité', reversed: true },
    { id: 19, text: "Je suis intéressé(e) par les autres.", trait: 'Agréabilité', reversed: false },
    { id: 24, text: "J'ai un cœur tendre.", trait: 'Agréabilité', reversed: false },
    { id: 29, text: "Je ressens peu d'empathie pour les autres.", trait: 'Agréabilité', reversed: true },

    // Névrosisme/Stabilité émotionnelle (Neuroticism) - Note: Ici on mesure souvent le Névrosisme (tendance aux émotions négatives)
    // Un score élevé = Moins stable.
    { id: 5, text: "Je me stresse facilement.", trait: 'Névrosisme', reversed: false },
    { id: 10, text: "Je suis détendu(e) la plupart du temps.", trait: 'Névrosisme', reversed: true },
    { id: 15, text: "Je m'inquiète pour des choses sans importance.", trait: 'Névrosisme', reversed: false },
    { id: 20, text: "Je me sens rarement triste.", trait: 'Névrosisme', reversed: true },
    { id: 25, text: "Je change souvent d'humeur.", trait: 'Névrosisme', reversed: false },
    { id: 30, text: "Je garde mon calme dans les situations difficiles.", trait: 'Névrosisme', reversed: true },
];

interface TraitDescription {
    title: string;
    shortLabel: string;
    keywords: string;
    towardLowerEnd: string;
    towardUpperEnd: string;
}

export const TRAIT_DESCRIPTIONS: Record<Trait, TraitDescription> = {
    Ouverture: {
        title: "Ouverture à l’expérience",
        shortLabel: 'OUV',
        keywords: 'Imagination, curiosité',
        towardLowerEnd: 'Vos réponses suggèrent un intérêt moindre pour les idées abstraites et les activités artistiques abordées ici.',
        towardUpperEnd: 'Vos réponses suggèrent un intérêt pour l’imagination, les idées abstraites et les activités artistiques abordées ici.',
    },
    Conscience: {
        title: 'Conscienciosité',
        shortLabel: 'CON',
        keywords: 'Organisation, attention aux détails',
        towardLowerEnd: 'Dans vos réponses, la préparation, l’ordre et l’attention aux détails occupent une place moins grande.',
        towardUpperEnd: 'Dans vos réponses, la préparation, l’ordre et l’attention aux détails occupent une place plus grande.',
    },
    Extraversion: {
        title: 'Extraversion',
        shortLabel: 'EXT',
        keywords: 'Interactions, prise de parole',
        towardLowerEnd: 'Vos réponses indiquent davantage de réserve dans les conversations et les situations de groupe évoquées.',
        towardUpperEnd: 'Vos réponses indiquent davantage d’aisance pour engager la conversation ou prendre la parole en groupe.',
    },
    Agréabilité: {
        title: 'Agréabilité',
        shortLabel: 'AGR',
        keywords: 'Intérêt pour autrui, empathie',
        towardLowerEnd: 'Vous exprimez moins d’accord avec les énoncés sur l’intérêt pour autrui et l’attention à ses émotions.',
        towardUpperEnd: 'Vous exprimez davantage d’accord avec les énoncés sur l’intérêt pour autrui et l’attention à ses émotions.',
    },
    Névrosisme: {
        title: 'Réactivité au stress (névrosisme)',
        shortLabel: 'NÉV',
        keywords: 'Stress, inquiétude, variations d’humeur',
        towardLowerEnd: 'Vos réponses évoquent davantage de calme et moins d’inquiétude ou de variations d’humeur.',
        towardUpperEnd: 'Vos réponses évoquent davantage de stress, d’inquiétude ou de variations d’humeur.',
    },
};
