-- L'Éveil Analytics : formulaire du guide « Le deuxième regard ».
-- PRÉPARÉE, NON APPLIQUÉE. À appliquer seulement sur décision écrite, avant la mise
-- en ligne du code qui envoie ces événements (sinon ils sont refusés comme « invalid »,
-- sans autre effet).
--
-- Ajoute :
--   * la pseudo-page `guide`, limitée aux actions `exposure` (formulaire vu) et
--     `request` (inscription demandée) ; aucune `view` ne peut y être enregistrée ;
--   * la campagne `deuxieme-regard` (sans code de contenu) pour TikTok, Instagram,
--     YouTube et Facebook.
-- Toutes les nouvelles contraintes élargissent les anciennes, sauf la `view` sur
-- `guide`, qui n'a jamais existé : les lignes déjà enregistrées les respectent.
--
-- Noms des contraintes à VÉRIFIER en production avant application :
--   select conname, pg_get_constraintdef(oid) from pg_constraint
--   where conrelid = 'leveil_private.cells'::regclass and contype = 'c';
--   * `cells_page_check` : nom attribué par PostgreSQL à la contrainte de colonne `page`
--     (non vérifié) ;
--   * `cells_check` : contrainte des actions (vérifiée le 14/12/2026, voir
--     20261214053711_leveil_analytics_campagne_bigfive.sql) ;
--   * `cells_attribution_check` : créée par la migration du 14/12/2026.
-- Une seule instruction : la table n'est jamais sans contraintes.
alter table leveil_private.cells
  drop constraint cells_page_check,
  add constraint cells_page_check check (page in ('home', 'blog', 'neuroplasticite', 'ecoute', 'bfas40', 'guide')),
  drop constraint cells_check,
  add constraint cells_action_check check (
    (action = 'view' and page <> 'guide') or
    (page = 'bfas40' and action in ('start', 'finish', 'png', 'share', 'copy')) or
    (page = 'guide' and action in ('exposure', 'request'))
  ),
  drop constraint cells_attribution_check,
  add constraint cells_attribution_check check (
  (stream = 'audience' and source = '' and campaign = '' and content = '') or
  (stream = 'marketing' and (
    (source in ('unknown', 'google', 'instagram', 'facebook', 'tiktok', 'youtube') and campaign = '' and content = '') or
    (campaign = 'big-five-lancement' and (
      (source = 'instagram' and content in ('', 'reel-big-five')) or
      (source = 'facebook' and content in ('', 'post-big-five')) or
      (source = 'tiktok' and content in ('', 'tiktok-big-five')) or
      (source = 'youtube' and content in ('', 'short-big-five'))
    )) or
    (campaign = 'capsules-neuro' and (
      (source = 'instagram' and content in ('', 'reel-neuro')) or
      (source = 'youtube' and content in ('', 'short-neuro'))
    )) or
    (campaign = 'bigfive' and (
      (source = 'facebook' and content in ('', 'mbti', 'ambivert', 'en-boucle', 'maitrise', 'changer')) or
      (source in ('instagram', 'youtube', 'tiktok') and content = '')
    )) or
    (campaign = 'deuxieme-regard' and source in ('tiktok', 'instagram', 'youtube', 'facebook') and content = '')
  ))
);
