import type { Domain, Scale } from './bfas40Questions'

export type Band = 'A' | 'B' | 'C'
interface EditorialBlock {
  name: string
  definition: string
  question: string
  branches: Record<Band, { text: string; tip?: string }>
}

export const EDITORIAL: Record<Scale, EditorialBlock> = {
  "O": {
    "name": "Ouverture / intellect",
    "definition": "Cette dimension explore votre rapport aux idées, aux expériences mentales, à l’imagination et à certaines formes de curiosité.",
    "question": "Qu’est-ce qui vous donne réellement envie d’explorer une idée ou une expérience nouvelle ?",
    "branches": {
      "A": {
        "text": "Vos réponses s’orientent vers le pôle inférieur. Elles suggèrent un intérêt moins marqué pour certaines expériences imaginatives ou activités intellectuelles abordées par ces questions. Cela ne mesure ni votre intelligence ni votre créativité réelle.",
        "tip": "choisir une activité nouvelle qui rejoint un intérêt déjà présent."
      },
      "B": {
        "text": "Vos réponses se situent autour du milieu de l’échelle. Elles ne dessinent pas une orientation nette sur l’ensemble de cette dimension. Vos intérêts pour les idées et l’imagination peuvent différer ; les deux aspects permettent de les explorer séparément.",
        "tip": "noter les situations où la nouveauté vous attire et celles où vous préférez rester en terrain connu."
      },
      "C": {
        "text": "Vos réponses s’orientent vers le pôle supérieur. Elles suggèrent un intérêt marqué pour certaines formes d’exploration intellectuelle ou imaginative. Ce goût déclaré n’est pas une preuve d’aptitude cognitive.",
        "tip": "choisir une idée qui vous intrigue et la transformer en petite expérience concrète."
      }
    }
  },
  "C": {
    "name": "Conscienciosité",
    "definition": "Cette dimension explore votre manière déclarée d’organiser vos activités, de vous mettre au travail et de rester engagé dans vos tâches.",
    "question": "Dans quelles conditions vous est-il le plus facile de commencer et de terminer une tâche ?",
    "branches": {
      "A": {
        "text": "Vos réponses suggèrent que la mise en route, la concentration ou l’organisation peuvent occuper une place moins constante dans votre quotidien. Cela ne signifie ni paresse ni manque de volonté ; les situations et les contraintes comptent.",
        "tip": "choisir une tâche et définir seulement sa première action réalisable."
      },
      "B": {
        "text": "Vos réponses se situent autour du milieu de l’échelle. Elles ne permettent pas de conclure à une orientation nette vers l’organisation ou l’assiduité.",
        "tip": "comparer une activité où vous avancez facilement et une autre qui vous demande davantage d’effort."
      },
      "C": {
        "text": "Vos réponses suggèrent que l’organisation et la continuité dans les tâches occupent une place importante dans la façon dont vous vous décrivez. Cela ne garantit pas votre performance ou votre réussite.",
        "tip": "distinguer les tâches qui nécessitent un cadre précis de celles où un peu de souplesse est acceptable."
      }
    }
  },
  "E": {
    "name": "Extraversion",
    "definition": "Cette dimension explore votre manière déclarée d’entrer en relation, d’exprimer votre enthousiasme et de prendre des initiatives sociales.",
    "question": "Quels types d’échanges vous donnent envie de participer spontanément ?",
    "branches": {
      "A": {
        "text": "Vos réponses suggèrent une expression sociale ou une prise d’initiative moins marquée sur les comportements abordés. Cela n’implique ni timidité, ni solitude subie, ni difficulté relationnelle.",
        "tip": "identifier les contextes d’échange dans lesquels vous vous sentez libre de participer à votre rythme."
      },
      "B": {
        "text": "Vos réponses se situent autour du milieu de l’échelle. L’aisance à s’exprimer et le goût des échanges ne se confondent pas ; il est utile de regarder les deux aspects séparément.",
        "tip": "observer comment votre participation varie selon les personnes et les situations."
      },
      "C": {
        "text": "Vos réponses suggèrent une inclination à manifester votre enthousiasme ou à prendre une place active dans les échanges. Cela n’implique pas que toute interaction vous soit agréable.",
        "tip": "repérer quand prendre l’initiative est utile et quand laisser de la place à autrui enrichit l’échange."
      }
    }
  },
  "A": {
    "name": "Agréabilité",
    "definition": "Cette dimension explore votre rapport déclaré aux besoins d’autrui, à la coopération et à la manière de gérer les désaccords.",
    "question": "Comment conciliez-vous vos besoins et ceux des autres quand ils divergent ?",
    "branches": {
      "A": {
        "text": "Vos réponses s’orientent moins vers certains comportements de compassion ou de retenue dans les désaccords. Cela ne constitue pas un jugement sur votre valeur morale.",
        "tip": "lors d’un désaccord, distinguer votre objectif de la manière dont vous le communiquez."
      },
      "B": {
        "text": "Vos réponses se situent autour du milieu de l’échelle. Elles ne permettent pas de conclure que vous privilégiez systématiquement la coopération ou la confrontation.",
        "tip": "examiner les circonstances où vous tenez compte des besoins des autres et celles où vous défendez vos propres priorités."
      },
      "C": {
        "text": "Vos réponses suggèrent une attention aux autres ou une préférence pour des interactions peu conflictuelles. Cela ne signifie pas que vous devez toujours céder.",
        "tip": "vérifier qu’une décision qui respecte autrui respecte aussi vos propres limites."
      }
    }
  },
  "N": {
    "name": "Réactivité émotionnelle (névrosisme)",
    "definition": "Cette dimension explore les réactions émotionnelles désagréables rapportées, notamment l’irritation, l’inquiétude et le sentiment d’être submergé. Un score plus élevé correspond à davantage de ces réactions déclarées, et non à davantage de stabilité émotionnelle.",
    "question": "Quels signaux vous indiquent qu’il est temps de prendre soin de vous ou de demander du soutien ?",
    "branches": {
      "A": {
        "text": "Vos réponses suggèrent une fréquence ou une intensité moins marquée des réactions désagréables abordées. Cela ne signifie pas absence de stress ni maîtrise parfaite des émotions.",
        "tip": "repérer les premiers signes qui vous indiquent qu’une situation commence à vous peser."
      },
      "B": {
        "text": "Vos réponses se situent autour du milieu de l’échelle. Elles ne permettent pas de déterminer à elles seules la manière dont vous réagissez dans toutes les situations.",
        "tip": "comparer vos réactions face à l’incertitude et face à un désaccord direct."
      },
      "C": {
        "text": "Vos réponses suggèrent que l’inquiétude, l’irritation ou le sentiment d’être submergé peuvent être plus présents dans votre expérience déclarée. Ce résultat ne constitue pas un diagnostic d’anxiété ou de dépression.",
        "tip": "identifier une situation qui vous pèse et une ressource concrète qui vous aide à y faire face. Si une souffrance durable affecte votre vie, vous pouvez en parler à un professionnel de santé."
      }
    }
  },
  "O.open": {
    "name": "Ouverture",
    "definition": "Les items abordent notamment la réflexion, la rêverie et la sensibilité à certaines expériences esthétiques.",
    "question": "Quelles expériences captent votre imagination ?",
    "branches": {
      "A": {
        "text": "Vos réponses expriment moins d’adhésion aux expériences imaginatives ou esthétiques décrites. Cela ne mesure pas votre créativité."
      },
      "B": {
        "text": "Vos réponses ne montrent pas d’orientation nette pour cet ensemble d’expériences."
      },
      "C": {
        "text": "Vos réponses expriment davantage d’adhésion à la réflexion, à la rêverie ou à la sensibilité esthétique abordées."
      }
    }
  },
  "O.intellect": {
    "name": "Intellect",
    "definition": "Les items abordent la compréhension déclarée, le traitement de l’information et les lectures complexes.",
    "question": "Quels sujets avez-vous envie de comprendre en profondeur ?",
    "branches": {
      "A": {
        "text": "Vos réponses expriment moins d’aisance ou d’intérêt déclaré pour certaines activités intellectuelles complexes. Il ne s’agit pas d’un test de QI."
      },
      "B": {
        "text": "Vos réponses ne dessinent pas d’orientation nette concernant ces activités."
      },
      "C": {
        "text": "Vos réponses expriment davantage d’aisance ou d’intérêt déclaré pour ces activités. Cela ne mesure pas une capacité intellectuelle objective."
      }
    }
  },
  "C.industriousness": {
    "name": "Assiduité",
    "definition": "Cet aspect explore des comportements déclarés liés à la mise en route, à la concentration et à la gestion des tâches.",
    "question": "Qu’est-ce qui facilite votre passage de l’intention à l’action ?",
    "branches": {
      "A": {
        "text": "Vos réponses signalent davantage de difficultés déclarées parmi les comportements abordés, par exemple la distraction ou la mise en route."
      },
      "B": {
        "text": "Vos réponses restent proches du milieu pour ces comportements, sans orientation nette."
      },
      "C": {
        "text": "Vos réponses signalent moins de difficultés déclarées dans les comportements abordés."
      }
    }
  },
  "C.orderliness": {
    "name": "Ordre",
    "definition": "Cet aspect explore le rapport au rangement, à l’ordre et au respect des règles.",
    "question": "Quel niveau de structure vous aide sans vous contraindre inutilement ?",
    "branches": {
      "A": {
        "text": "Vos réponses suggèrent une préférence moins marquée pour l’ordre ou les règles décrites."
      },
      "B": {
        "text": "Vos réponses ne dessinent pas une préférence nette sur cet ensemble."
      },
      "C": {
        "text": "Vos réponses suggèrent une préférence plus marquée pour l’ordre ou le respect des règles."
      }
    }
  },
  "E.assertiveness": {
    "name": "Assertivité",
    "definition": "Cet aspect explore la prise d’initiative, l’influence et la responsabilité déclarées dans les items.",
    "question": "Dans quelles situations avez-vous envie de prendre la parole ou de guider un groupe ?",
    "branches": {
      "A": {
        "text": "Vos réponses suggèrent une tendance moins marquée à vous décrire comme prenant l’initiative ou influençant les autres."
      },
      "B": {
        "text": "Vos réponses ne montrent pas d’orientation nette vers une prise d’initiative plus ou moins marquée."
      },
      "C": {
        "text": "Vos réponses suggèrent une tendance plus marquée à vous décrire comme prenant l’initiative ou influençant les autres."
      }
    }
  },
  "E.enthusiasm": {
    "name": "Enthousiasme",
    "definition": "Cet aspect explore la chaleur relationnelle, l’expression de soi et l’enthousiasme déclarés.",
    "question": "Avec qui et dans quelles circonstances vous ouvrez-vous le plus facilement ?",
    "branches": {
      "A": {
        "text": "Vos réponses suggèrent une expression de soi ou une chaleur relationnelle moins immédiatement manifestée dans les comportements abordés."
      },
      "B": {
        "text": "Vos réponses ne dessinent pas d’orientation nette pour cet ensemble de comportements."
      },
      "C": {
        "text": "Vos réponses suggèrent une expression de soi ou une chaleur relationnelle davantage manifestée."
      }
    }
  },
  "A.compassion": {
    "name": "Compassion",
    "definition": "Cet aspect explore l’attention déclarée aux émotions, aux besoins et au bien-être d’autrui.",
    "question": "Quand quelqu’un traverse une difficulté, de quelle manière choisissez-vous de l’aider ?",
    "branches": {
      "A": {
        "text": "Vos réponses expriment moins d’adhésion aux comportements d’attention à autrui décrits ; cela n’évalue pas votre valeur morale."
      },
      "B": {
        "text": "Vos réponses ne permettent pas de dégager une orientation nette sur cette forme d’attention."
      },
      "C": {
        "text": "Vos réponses expriment davantage d’adhésion aux comportements d’attention à autrui décrits."
      }
    }
  },
  "A.politeness": {
    "name": "Politesse",
    "definition": "Cet aspect explore notamment la retenue dans les conflits et la façon de se positionner face à autrui.",
    "question": "Comment exprimez-vous un désaccord tout en restant fidèle à ce que vous souhaitez dire ?",
    "branches": {
      "A": {
        "text": "Vos réponses expriment moins d’adhésion aux comportements de retenue abordés. Cela ne permet pas de vous qualifier d’impoli."
      },
      "B": {
        "text": "Vos réponses restent proches du milieu pour les comportements abordés."
      },
      "C": {
        "text": "Vos réponses expriment davantage d’adhésion aux comportements de retenue abordés. Cela ne signifie pas que vous évitez tout conflit."
      }
    }
  },
  "N.volatility": {
    "name": "Volatilité émotionnelle",
    "definition": "Cet aspect explore l’irritation, la colère et l’agitation rapportées.",
    "question": "Qu’est-ce qui vous aide à répondre plutôt qu’à réagir lorsque vous êtes irrité ?",
    "branches": {
      "A": {
        "text": "Vos réponses signalent moins de réactivité déclarée dans les situations décrites."
      },
      "B": {
        "text": "Vos réponses ne montrent pas d’orientation nette sur cet ensemble de réactions."
      },
      "C": {
        "text": "Vos réponses signalent davantage de réactivité déclarée dans les situations décrites. Ce n’est pas une mesure de dangerosité."
      }
    }
  },
  "N.withdrawal": {
    "name": "Retrait",
    "definition": "Cet aspect explore les sentiments d’inquiétude, d’embarras, de découragement ou de débordement rapportés. Il ne mesure pas l’introversion.",
    "question": "Qu’est-ce qui vous aide lorsque l’incertitude ou les événements deviennent difficiles à gérer ?",
    "branches": {
      "A": {
        "text": "Vos réponses signalent moins de ces expériences désagréables déclarées dans les items."
      },
      "B": {
        "text": "Vos réponses restent proches du milieu pour ces expériences."
      },
      "C": {
        "text": "Vos réponses signalent davantage de ces expériences désagréables déclarées. Ce score ne diagnostique aucun trouble."
      }
    }
  }
}

export const DIRECTIONAL_SUMMARIES: Record<Domain, Record<'A' | 'C', string>> = {
  "O": {
    "A": "Vos réponses expriment moins d’intérêt déclaré pour certaines expériences intellectuelles ou imaginatives.",
    "C": "Vous décrivez un intérêt marqué pour certaines expériences intellectuelles ou imaginatives."
  },
  "C": {
    "A": "Vous rapportez certaines difficultés relatives à l’organisation ou à la mise en route.",
    "C": "Vous décrivez une orientation vers l’organisation et l’assiduité."
  },
  "E": {
    "A": "Vous décrivez une expression sociale ou une prise d’initiative moins marquée.",
    "C": "Vous décrivez une expression sociale ou une prise d’initiative plus marquée."
  },
  "A": {
    "A": "Vous exprimez moins d’adhésion à certains comportements d’attention à autrui ou de retenue.",
    "C": "Vous exprimez une attention à autrui ou une retenue dans les désaccords plus marquée."
  },
  "N": {
    "A": "Vous rapportez moins de réactions émotionnelles désagréables parmi celles abordées.",
    "C": "Vous rapportez davantage de réactions émotionnelles désagréables parmi celles abordées."
  }
}

export const MIDDLE_SUMMARY = 'Vos réponses se situent autour du milieu de l’échelle pour les cinq dimensions. Cela peut correspondre à différentes configurations de réponses ; explorez chaque dimension pour mieux comprendre vos nuances.'
export const SOME_MIDDLE_SUMMARY = 'D’autres dimensions restent proches du milieu de l’échelle.'
export const OPPOSITE_ASPECTS = 'Les deux aspects de cette dimension ne s’orientent pas dans le même sens. Cette différence est une piste de réflexion, pas une différence statistiquement établie.'
