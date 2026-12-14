-- Campagne « Série vidéo Big Five » (code canonique `bigfive`, l'alias `bf`
-- est normalisé dans le navigateur et n'arrive jamais ici).
-- La campagne est acceptée sans contenu pour Facebook, Instagram, YouTube et
-- TikTok ; les cinq épisodes ne sont acceptés que pour Facebook.
-- Les deux campagnes existantes restent inchangées. La nouvelle contrainte
-- élargit l'ancienne : les lignes déjà enregistrées la respectent.
-- Nom vérifié en production le 14/12/2026 : la contrainte d'attribution s'appelle
-- `cells_check1` (`cells_check` est celle des actions et reste en place).
-- Une seule instruction : la table n'est jamais sans contrainte d'attribution.
alter table leveil_private.cells
  drop constraint cells_check1,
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
    ))
  ))
);
