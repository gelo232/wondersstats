# Guide d'utilisation — une sélection, puis une demi-saison

Ce guide suit un cas réel de bout en bout : la sélection U14 féminin de septembre,
la constitution de l'équipe, le second regard sur les recallées, puis le suivi
jusqu'à la mi-saison de décembre. Chaque écran est décrit au moment où l'on s'en
sert, et non dans l'ordre des menus.

Il complète le [`README`](README.md), qui décrit ce que fait l'application ; ici,
on la fait fonctionner.

**Le cas** — 10 athlètes, dossards 1 à 10. Deux évaluateurs : *Willy*, qui tranche,
et *Brittany*, coach de drill, qui compte. Objectif de la journée : retenir 5,
recaller 2, écarter 3.

---

## 0 · Se repérer

La barre du bas porte **trois axes**, et rien d'autre :

| | |
|---|---|
| 🗓️ **Saison** | le tableau de bord des six parties, et du suivi de l'effectif |
| 👥 **Athlètes** | la base du club, ses fiches (taille de maillot comprise), ses numéros |
| ⚙️ **Réglages** | saisons, jeu de maillots, tests physiques suivis, journal, sortie des données |

L'onglet Saison ouvre **six tuiles**, une par partie, chacune portant son chiffre
du moment : ce qui reste à trancher, le bilan des matchs, les offres en attente,
les objectifs atteints. C'est le seul endroit d'où l'on part, et il dit par où
commencer.

```
🗓️ Saison ─┬─ 🎯 Sélection     campagnes · convoquées · récap · scores · vues · soumissions
           ├─ 🎽 Entraînements  séances relevées
           ├─ 🤝 Matchs         amicaux et championnat — par set, par match, tous
           ├─ 🎪 Tournois       par tournoi, par match, par set
           ├─ 📈 Objectifs      par athlète et pour l'équipe
           ├─ 📊 Récap global   les cinq parties réunies
           │
           │  Suivi de l'effectif
           ├─ 📏 Physique       séances de tests, progression par athlète
           └─ 👕 Maillots       remise, retour, ce qui reste à récupérer
```

Dans chaque partie, `← Saison` ou `← Remonter` ramène d'un cran, et dit toujours où
l'on retombe. Retaper l'onglet Saison revient au tableau de bord.

Deux choses à savoir tout de suite, parce qu'elles changent des gestes anciens :

- **la saisie n'est pas un onglet.** On relève depuis la partie de la rencontre —
  `🎪 Tournois → ✏️ Relever` — et la nature du match est déjà choisie. Le relevé
  s'écrit dans **la feuille du match**, set par set, et se consulte à tout moment
  par `📊 Stats` (voir § 8) ;
- **retenir une athlète ne l'ajoute pas à l'équipe.** Elle reçoit une **offre en
  attente**. L'équipe se constitue par `👕 Constituer l'équipe`, en bas de la partie
  Sélection, où chaque offre se **confirme** ou s'**archive**.

---

## 1 · La veille — le terrain administratif

Rien de ce qui suit ne peut se faire dans le gymnase. Faites-le la veille.

### La saison et la campagne

`🎯 Sélection → barre de campagne → 📅 Campagnes`. Une saison neuve porte déjà une campagne ; renommez-la
en **« Sélection U14 — sept. 2026 »** et donnez-lui le type 🎯 *Sélection*.

> **Pourquoi le type compte.** La campagne de type *Sélection* devient la **base de
> référence** de toute la saison : c'est à elle que le suivi de chaque athlète
> retenue se comparera. Si vous la laissez en « Ponctuelle », vous perdez cette
> lecture.

### Les athlètes et les dossards

`👥 Athlètes → ⚡ Ajout en lot`. Une athlète par ligne :
**`Prénom Nom [naissance] [dossard]`**

```
Rosalie Béland 26/10/2011 1
Maëva Côté 2010 2
Anaïs Lavoie 3
Léa Tremblay
```

**Rien n'est deviné à la position.** La naissance se reconnaît à sa forme —
`26/10/2011`, ou `2011` si le jour n'est pas connu — et le dossard à la sienne, un à
trois chiffres en fin de ligne. Quatre chiffres ne peuvent pas être un dossard, un
dossard ne peut pas être une année : les deux ne se confondent jamais. Ce qui reste
est le nom.

Les deux sont facultatifs. Une **date impossible** (`31/02/2011`) fait refuser le lot
entier, en nommant la ligne fautive : mieux vaut corriger une ligne que retrouver
treize fiches à moitié saisies.

Le numéro est facultatif ici, mais **c'est la seule chose que verront vos
évaluateurs**. Un numéro manquant ou en double s'affiche en rouge dans
`🎯 Sélection → ⚖️ Récap`, avec un bandeau d'avertissement. Corrigez-les là,
directement dans la case de gauche, avant de composer les vues.

L'ajout en lot n'interdit pas les doublons — il les signale après coup. Sur 28
dossards, vérifiez le bandeau avant de partir.

> **La fiche accepte les deux formes elle aussi.** `Date de naissance` dans
> `+ Nouvelle joueuse` et dans la fiche : `26/10/2011`, ou `2011`. Une date illisible
> est refusée sur place, jamais devinée.

### Agir sur plusieurs athlètes à la fois

Partout où il y a une liste d'athlètes — `🗂️ Base de données` et `📋 Convoquées` —
un bouton **`☑️ Sélectionner`** fait passer la liste en mode sélection : on coche des
lignes, et **une barre apparaît en bas** avec ce qu'on peut en faire. `Quitter` en
sort. La recherche et le tri restent actifs pendant la sélection, et `Tout` ne prend
que ce qui est affiché — cherchez `2011`, puis `Tout`, puis l'action.

| Dans | La barre propose |
|---|---|
| `🗂️ Base de données` | `📋 Convoquer` · `📦 Archiver` · `↩ Réactiver` · `🗑️ Supprimer` |
| `📋 Convoquées` | `✕ Retirer de la convocation` |

La barre affiche aussi, **à chaque coche**, ce que la sélection engage :
`⚠️ Dont 2 avec un historique (matchs ou évaluations) · 3 convoquées dans 1
équipe-saison.` C'est ce qui distingue une correction anodine d'une perte.

> **Archiver ou supprimer ?** Une athlète qui quitte le club en fin de saison
> s'**archive** : elle sort des listes, garde tout son historique, et `↩ Réactiver`
> la ramène. **Supprimer** efface la fiche, ses convocations dans toutes les saisons,
> ses lignes de match et les relevés que les évaluateurs ont faits d'elle. Rien ne se
> récupère. La confirmation nomme les fiches et rappelle l'archivage.

### Retrouver une athlète dans la base : par nom, ou par âge

`👥 Athlètes → 🗂️ Base de données` porte deux ordres, sous `Trier :`

| Bouton | Ce qu'il donne |
|---|---|
| `A → Z` | l'ordre alphabétique — pour retrouver un nom qu'on connaît |
| `🎂 Plus âgées d'abord` | la date de naissance, **jour compris** ; un second clic inverse le sens et le bouton se relit `🎂 Plus jeunes d'abord` |

Triez par naissance, passez en `☑️ Sélectionner`, cochez la cohorte,
`📋 Convoquer` — c'est ainsi qu'on compose un U14 sans se tromper d'une année.

> **Une fiche qui ne porte que l'année se range avec son année**, après celles dont
> on connaît le jour ; **celles qui n'ont ni l'une ni l'autre restent en fin de
> liste**, dans les deux sens. Lui prêter un premier janvier la ferait passer devant
> des athlètes réellement plus âgées, et mettre une fiche vide en tête reviendrait à
> lui inventer un âge. Si une athlète vous manque à l'appel d'une tranche, sa
> naissance n'est pas saisie : ouvrez sa fiche.

### Poser les numéros : le volet 🔢 Numérotation

Vingt-huit dossards à attribuer, le soir avant le tryout. Les taper un par un dans le
tableau de sélection marche, mais on ne voit pas ce qui reste libre — et on se
retrouve à trois reprises sur le même 12.

`👥 Athlètes → 🔢 Numérotation` met la série sous les yeux :

1. **La série de chasubles que vous avez en main.** `du 1 au 28`, ou `du 4 au 19`
   pour un club qui garde ses maillots. Non réglée, elle se devine de l'effectif
   convoqué. Trois raccourcis (`1–28`, `1–20`, `1–99`) évitent la saisie.
2. **Touchez une athlète** dans la liste — le filtre `Sans numéro (16)` ne montre que
   celles qui en attendent un.
3. **Touchez un numéro.** La grille montre toute la série d'un coup d'œil : les
   numéros libres, et les numéros pris **avec le nom de qui les porte**.

**L'écran passe alors à la suivante sans numéro.** C'est là qu'est le gain : une
athlète, un doigt, la suivante. Vingt-huit dossards se posent d'une traite, sans
revenir à la liste.

| Geste | Effet |
|---|---|
| toucher un numéro libre | il est posé, on passe à la suivante |
| toucher **son** numéro | il est retiré |
| toucher un numéro **pris** | échange : l'autre reçoit celui qu'elle avait, et l'application le demande avant |
| `←` `→` | passer d'une athlète à l'autre sans quitter la grille |

> **Rien n'est jamais attribué d'office.** Chaque numéro vient d'un doigt sur une
> tuile — c'est la règle de l'application, et cet écran ne la change pas : il la rend
> juste supportable à vingt-huit. Et parce que l'échange remplace l'écrasement,
> **on ne peut pas y créer de doublon**.
>
> La série n'est pas une contrainte : un numéro saisi hors d'elle dans
> `🎯 Sélection` reste valable, et l'écran le signale plutôt que de l'effacer.

### Changer un numéro en cours de route

**Oui, à tout moment, et sans rien perdre.** Une athlète est identifiée par sa fiche,
jamais par son numéro : renuméroter conserve ses évaluations, ses avis reçus, ses
statistiques de match, sa progression entre campagnes et sa base de sélection. Le
changement est inscrit au journal (`⚙️ Réglages → 📜 Journal`, entrée 🔢 *Numéros*).

Ce qui suit le nouveau numéro : les classements, les fiches, les exports CSV, et une
vue ouverte sur place par `🎯 Ouvrir ici`.

> **Le seul piège : les vues déjà distribuées.** Un paquet publié par relais ou
> exporté en fichier emporte les numéros du moment — c'est ce qui le rend lisible
> hors-ligne. Renuméroter après coup ne le rattrape pas : le sélectionneur verrait
> l'ancien numéro sur son écran et le nouveau sur le dossard. L'application vous
> avertit alors, et il suffit de **republier la vue**.

Corrigez donc les dossards **avant** de distribuer les vues, pendant la préparation.

### Du dossard de sélection au maillot de la saison

Ce sont **deux numéros différents**, et c'est normal : le dossard 1 à 28 se rend en
sortant du gymnase, le maillot s'attribue une fois l'équipe formée. Après
`👕 Composer l'équipe`, saisissez les numéros de saison des retenues, toujours au
même endroit — la case de gauche de `🎯 Sélection → ⚖️ Récap`.

**Le dossard porté pendant la sélection n'est pas perdu pour autant.** Les écrans
d'évaluation affichent les deux, pour que les commentaires des évaluateurs restent
lisibles :

```
 3.8   #12 · dossard 1   Rosalie Béland
       « La 1 prend le jeu à son compte. »
```

Sans ce rappel, le classement du tryout montrerait des numéros que personne n'a vus
ce jour-là. On le retrouve dans la ligne du classement, dans la modale
`⚡ Appliquer les avis`, sur la fiche de saison campagne par campagne, et dans
l'export CSV sous la colonne `Dossard_campagne`.

Une athlète dont le numéro n'a pas changé n'affiche rien de plus : le rappel
n'apparaît que lorsqu'il y a vraiment deux numéros.


### Les postes du roster

Toujours dans `🎯 Sélection`, dépliez une athlète pour lui donner sa position. Ce
poste est celui de **l'entraîneur** ; l'avis des évaluateurs ne l'écrasera jamais.

### Défaire une convocation

On convoque vingt-huit athlètes d'un geste ; on doit pouvoir en retirer douze du
même. `👥 Athlètes → 📋 Convoquées` ouvre deux boutons :

- `☑️ Sélectionner` — vous cochez, puis `✕ Retirer de la convocation` en bas. Les
  raccourcis du haut prennent tout un statut d'un coup : `⛔ Non retenue (11)` après
  un tryout, `◻️ Candidate (4)` pour les fiches restées vides.
- `🗑️ Vider la convocation` — un seul bouton, une seule confirmation. C'est le geste
  de la liste montée sur la mauvaise saison, et il n'y a rien à y choisir.

**Ce que le retrait emporte est annoncé avant d'agir**, dans la barre de sélection
puis dans la confirmation : les retenues qui sortent de l'effectif de la saison, celles qui ont
déjà joué, les compteurs en cours de saisie qui seront effacés, les athlètes qui
figurent dans une vue déjà distribuée. Le journal (`⚙️ Réglages → 📜 Journal`) n'en
garde **qu'une ligne**, avec les noms : ce fut un seul geste.

> **Ce qui ne bouge pas.** Les fiches restent dans la base du club, avec leur
> historique. Les matchs déjà enregistrés gardent leurs statistiques et restent
> lisibles dans `📊 Récap global`. Et les évaluations reçues restent dans les
> soumissions : **reconvoquer une athlète les fait réapparaître**, notes et avis
> compris.
>
> **Ce qui est bien perdu**, pour cette saison seulement : son numéro, son poste,
> son statut, la note de l'entraîneur, ses compteurs en cours de saisie, sa fiche de
> saison dans `🎯 Sélection` et sa place dans les vues d'évaluation. Une vue déjà
> partie chez un évaluateur, elle, n'est pas rattrapée : republiez-la.

---

## 2 · Composer les vues des évaluateurs

`🎯 Sélection → + Nouvelle vue`. Une vue par personne qui saisit.

Chaque vue se règle sur quatre points :

| Réglage | Ce qu'il décide |
|---|---|
| **Athlètes** | qui cette personne observe |
| **Critères** | ce qu'elle note, de 1 à 5 |
| **Groupes de statistiques** | ce qu'elle compte |
| **Anonymat** | numéro seul, ou numéro + nom |

**La vue de l'évaluateur** — les 5 critères, les familles de compteurs du jeu, et
le poste proposé. Nominative si la personne connaît déjà le groupe, anonyme en
sélection pure.

**La vue d'un coach de drill** — un seul critère (Technique, souvent) et les
familles qu'il anime. Anonyme : il n'a pas à savoir qui il note.

> **Décocher tous les groupes est un choix valide** : vous obtenez une vue de notes
> seules, sans aucun compteur. C'est utile quand une personne ne fait que juger.
> Décochez, et la vue n'affichera rien d'autre que les notes.

Une même athlète peut figurer dans plusieurs vues, et c'est le cas normal : Willy
et Brittany voient les dix.

---

### Inviter un évaluateur sur une vue

`🔗 Inviter un sélectionneur`, sur la carte de la vue. C'est **un seul geste** : vous
donnez un nom, l'application crée la personne si elle n'existe pas, l'affecte à
l'équipe, lui émet son jeton, publie la vue **à son nom**, et vous rend le lien à
transmettre.

> **Le lien n'ouvre que cette vue.** C'est le relais qui le garantit, pas
> l'application : un paquet adressé n'est remis qu'à son destinataire. Deux
> évaluateurs invités sur deux vues ne voient jamais celle de l'autre.

La carte porte ensuite `🔗 réservée à Marie T.`, et le bouton devient
`🔗 Lien du sélectionneur` — pour recopier le lien, ou le réémettre si le jeton a
été révoqué.

> **Une vue publiée sans destinataire**, elle, est lisible par **tout** sélectionneur
> invité de l'équipe : c'est le mode « qui veut la prend ». L'écran vous en avertit
> dès qu'un jeton circule. Pour réserver une vue, invitez depuis elle.

---

## 3 · Pendant la séance — qui saisit quoi

`🎯 Ouvrir ici` passe l'appareil en mode évaluateur sur cette vue. (Sur trois
appareils, configurez le relais et utilisez `📡 Publier` ; hors-ligne,
`📤 Fichier`.)

L'écran présente les dossards en tuiles.

### Les groupes, et qui les compose

Vingt-huit numéros sur un écran de téléphone, personne ne s'y retrouve. La rangée du
haut porte `⚙️ Groupes`. Deux chemins dans la modale :

- **Découper la vue** — `par 2 · 3 · 4 · 5 · 6 · 7 · 8 · 10`. `par 7` fait de 28
  athlètes **4 groupes de 7**, nommés `Groupe A` à `Groupe D`, dans l'ordre des
  numéros. Le dernier est plus petit quand le compte ne tombe pas juste.
- **À la main** — `+ Groupe` en crée un, vous le renommez (« Passeuses », « 9 h »),
  puis vous touchez les numéros à y mettre. Une puce déjà prise affiche son groupe
  (`#8 · B`) ; la toucher l'y enlève et l'amène chez vous. **Un numéro n'appartient
  qu'à un seul groupe.**

Les deux se combinent : découpez d'un geste, puis rectifiez à la main.

Une fois enregistrés, la rangée devient `Toutes 12/28 · Groupe A 7/7 · Groupe B 5/7 …`
et vous n'avez devant vous **que la vague choisie**, avec son avancement.

> **Les groupes suivent la vue.** L'entraîneure peut les préparer avant d'inviter —
> `🎯 Ouvrir ici` sur la carte de la vue mène au même écran, au même `⚙️ Groupes` —
> et ils partent alors dans le paquet : l'invité les retrouve sur son appareil au
> lieu de vingt-huit numéros en vrac. La carte de la vue affiche `🧩 4 groupes`.
>
> **Mais ils restent à qui évalue.** Vous les recomposez comme vous voulez, ça tient
> au rechargement, et **une republication de l'entraîneure n'y touche pas** : elle
> recadre simplement vos groupes sur les athlètes encore dans la vue. Si vous n'en
> aviez aucun, ceux qui arrivent avec la vue vous servent de point de départ.

### Libérer l'écran pendant la saisie

- le **titre de la grille** la replie et la déplie (`▾ Groupe B · 3/7 évaluées ·
  replier`) — repliée, le panneau de saisie a tout l'écran ;
- `Masquer les faites` retire les numéros déjà évalués, pour ne garder que ce qui
  reste à faire ;
- **le titre de l'écran** (`Évaluation ▴`) replie les barres du haut — le contexte et
  la vue —, et `▾ Replier`, au bout des onglets, celles du bas ;
- chaque **groupe à en-tête** du panneau (`Évaluation ▾`, une famille de compteurs)
  se replie d'un toucher sur son titre. Ce qu'on a replié le reste à l'athlète suivante.

Les flèches `←` `→` du panneau restent **dans le groupe** : « athlète 3/7 », pas
3/28. Une tuile ouvre le panneau de l'athlète :

1. **Évaluation** — les critères, de 1 à 5. Un critère non touché reste *non noté*
   et n'entre dans aucune moyenne. Ce n'est pas un zéro.
2. **Statistiques observées** — des compteurs qu'on incrémente au fil de l'action,
   avec un `−` pour corriger. Ce ne sont pas des notes : on compte des gestes.
3. **Recommandation** — ✅ Retenir · 🔁 Recaller · ⛔ Non retenue.
4. **Poste proposé** — facultatif, et c'est un avis.
5. **Commentaire** — une phrase, rédigée pour pouvoir être lue telle quelle à
   l'athlète ou à ses parents.

Puis `📤 Soumettre la vue`, avant de quitter le gymnase.

> **Les compteurs comptent.** Depuis la v6.3, ce que l'évaluateur relève pèse sur la
> décision, aux côtés des notes. Voir §5.

---

## 4 · Lire le classement

Retour en entraîneur : `🎯 Sélection → 📊 Scores`.

Le bandeau rappelle la campagne lue et le nombre de soumissions. **Les campagnes ne
se mélangent jamais** — un onglet « Toutes » existe, il vous avertit qu'il mêle des
moments différents.

Chaque ligne porte :

```
 3.8   #1 Rosalie Béland          OH 1/1   ✅ 1/1   ▾
       2 notes · Willy, Brittany
```

- le **score**, de 1 à 5 — ou `—` si personne ne l'a notée ;
- le nombre de **notes**, et les relevés de compteurs comptés à part ;
- le **poste** majoritaire proposé, et l'**avis** majoritaire.

Le dénominateur des avis ne compte que ceux qui se sont prononcés. Un coach de drill
qui n'a relevé que des compteurs n'y figure pas : « ✅ 1/1 » veut dire *une personne
s'est prononcée, et elle dit oui*.

### D'où vient le score

Dépliez une ligne. Le premier bloc détaille le calcul :

```
D'OÙ VIENT LE SCORE
  Critères          4.00    à poids égal
  Statistiques      3.00    50 % du score
  Sévérité corrigée +0.15   l'évaluateur notait bas
  Peu de regards    −0.12   2 regards — ramené vers 3.42
  Score retenu      3.70
```

Puis les critères barre par barre — avec l'écart min–max quand les évaluateurs
divergent — et les efficacités relevées, famille par famille.

Ce détail n'est pas décoratif : **un chiffre qui décide d'une sélection doit pouvoir
être défendu** devant l'athlète et ses parents.

---

<a id="formule"></a>

## 5 · Régler la formule du score

### Où la trouver

Deux chemins mènent au même écran :

| Chemin | Quand l'utiliser |
|---|---|
| `🎯 Sélection → barre de campagne → ⚖️ Régler` | **avant la séance**, en préparant la campagne |
| `🎯 Sélection → barre de campagne → ⚖️ Régler` | une fois les évaluations reçues, pour ajuster |

La carte du premier écran affiche en permanence la formule en vigueur, sans
avoir à ouvrir quoi que ce soit :

```
Formule du score, pour toute la saison          ⚖️ Régler
Score : critères 50 % · statistiques 50 % ·
sévérité des sélectionneurs corrigée · amorti
selon le nombre de regards.
```

> **Réglez-la avant la séance.** La formule décide de ce sur quoi la sélection se
> jouera ; la découvrir une fois les notes tombées, c'est la découvrir trop tard.

### Sa portée : une équipe, une saison, toutes ses campagnes

| | Même formule ? |
|---|---|
| Deux **campagnes** d'une même équipe-saison — sélection de septembre et bilan de mai | **oui**, toujours |
| Deux **équipes** de la même saison — U14 et U16 | **non**, chacune la sienne |
| La **même équipe** d'une saison à l'autre — U14 2026 et U14 2027 | **oui**, elle est reprise |

Comparer septembre à décembre n'aurait aucun sens si les deux étaient mesurés
autrement : c'est pourquoi la formule ne se règle pas par campagne. Changer la
formule recalcule aussitôt tous les scores de la saison — les notes, les avis et les
statuts, eux, ne bougent jamais.

**La formule suit l'équipe d'une saison à l'autre.** Un club qui a décidé du poids
de ses critères ne le redécide pas chaque septembre, et la comparaison avec la
saison passée reste valable. Seul le réglage est repris : le roster, les campagnes,
les vues et les matchs naissent vierges — c'est une nouvelle saison.

Une **équipe créée après coup** part, elle, des valeurs par défaut : elle n'a pas de
passé dont hériter.

**Ce qui reste propre à chaque campagne**, même avec des réglages partagés : les
efficacités sont situées parmi les athlètes *de cette campagne*, la correction de
sévérité se mesure sur les recoupements *de cette campagne*, et l'amortissement
ramène vers la moyenne *de cette campagne*. Les réglages sont communs ; les calculs,
eux, ne se mélangent jamais d'un moment à l'autre.

### Comment le score se construit

```
        notes des critères            compteurs relevés
                │                            │
                ▼                            ▼
   ① sévérité de l'évaluateur      ③ efficacité par famille
          corrigée                          │
                │                    ④ notée de 1 à 5 parmi
   ② moyenne pondérée                 les athlètes de la campagne
      des critères                           │
                └──────────┬─────────────────┘
                           ▼
              ⑤ mélange selon la part des statistiques
                           ▼
              ⑥ amortissement si peu de regards
                           ▼
                      SCORE RETENU
```

Les six réglages ci-dessous agissent chacun sur une de ces étapes.

---

### ① Poids des critères

Cinq lignes — Technique, Physique, Lecture du jeu, Attitude, Potentiel — chacune
réglable sur quatre crans :

| Cran | Effet |
|---|---|
| **—** | le critère est **écarté** du score (il reste noté et affiché) |
| **×1** | poids normal *(défaut)* |
| **×2** | compte double |
| **×3** | compte triple |

Le score des critères est leur **moyenne pondérée** : `Σ(poids × note) ÷ Σ(poids)`.
Seuls les critères effectivement notés entrent au calcul.

> **Exemple.** Une athlète notée Technique 3, Physique 4, Lecture 5, Attitude 4,
> Potentiel 3.
> À poids égal : `(3+4+5+4+3)÷5 = 3,80`.
> Avec Lecture ×3 et Potentiel ×2 : `(3+4+15+4+6)÷(1+1+3+1+2) = 32÷8 = 4,00`.

**Quand y toucher.** Une sélection de passeuses met Lecture du jeu à ×2 ou ×3. Un
camp de développement met Potentiel à ×2. Une journée qui n'a pas permis de juger le
physique met Physique à **—** plutôt que de laisser une note molle peser.

---

### ② Part des statistiques

Un curseur de **0 à 100 %**, à **50 % par défaut**.

```
score = (1 − part) × score des critères  +  part × score des statistiques
```

| Réglage | Ce que ça veut dire |
|---|---|
| **0 %** | seules les notes comptent — le calcul d'avant la v6.3 |
| **50 %** | *(défaut)* ce qu'on a vu et ce qu'on a compté pèsent pareil |
| **100 %** | seuls les compteurs comptent, les notes deviennent indicatives |

> **Exemple.** Critères 4,00 · statistiques 3,00.
> À 0 % → **4,00** · à 30 % → **3,70** · à 50 % → **3,50** · à 100 % → **3,00**.

**Deux cas où la part est ignorée**, et c'est voulu :

- une athlète **notée mais sans compteur exploitable** garde son score de critères
  entier — on ne la pénalise pas d'un volume qu'on n'a pas relevé ;
- une athlète **avec des compteurs mais aucune note** est jugée sur ses seuls
  compteurs, et son score reste lisible plutôt que de tomber à zéro.

---

### ③ Poids des familles de compteurs

Sept lignes — Services, Réception, Passes, Attaques, Blocs, Défense, Habiletés — sur
la même échelle **—** / ×1 / ×2 / ×3.

Chaque famille est d'abord ramenée à une **efficacité** entre −1 et +1 :

| Famille | Compte pour | Compte contre | Neutre |
|---|---|---|---|
| Services | Ace | Erreur | En jeu |
| Réception | En jeu | Erreur | Hors sys. |
| Passes | Attaquable | Hors sys. | |
| Attaques | Kill | Erreur | Réussie |
| Blocs | Kill, Solo, Aide | Erreur | |
| Défense | Réussie, Soutien | Sout. err. | Hors sys. |
| Habiletés | Contrôlée, Avec appel, Couverture | *(rien)* | |

`efficacité = (gestes positifs − gestes négatifs) ÷ total des gestes de la famille`

> **Exemple.** 7 kills, 4 réussies, 2 erreurs → `(7−2) ÷ 13 = +0,38`.

**Habiletés n'a pas de geste manqué** : son efficacité mesure un volume propre, pas
un rendement. Beaucoup de clubs la mettent à **—**.

**Le cas du libéro.** Une libéro n'attaque pas : dans une formule où toutes les
familles pèsent pareil, ses quelques attaques la desservent. Pour une campagne
centrée sur la défense, mettez Attaques et Blocs à **—**, ou Réception et Défense à
×2. L'application ne le fait pas d'elle-même — c'est une décision de club.

---

### ④ Sévérité des évaluateurs

Un interrupteur, **activé par défaut**.

Deux personnes n'ont pas la même main. L'application compare chaque évaluateur aux
autres **sur les athlètes qu'ils ont vues en commun** — jamais à la moyenne
générale, qui ferait passer pour complaisant celui qui n'a observé que les
meilleures — et retire l'écart qui lui est propre.

**Sans effet dans trois cas** : un seul évaluateur ; aucune athlète vue par deux
personnes ; des évaluateurs qui notent déjà pareil.

> **Exemple.** Willy et Brittany voient les mêmes dix athlètes, Brittany note
> systématiquement un point plus bas. La correction ramène les deux sur une échelle
> commune, et le classement cesse de dépendre de qui a vu qui.

Le min–max affiché à côté de chaque critère montre toujours les **notes réellement
mises** : la correction ajuste la moyenne, elle n'efface pas le désaccord.

> **Une limite à connaître.** Le biais est mesuré sur les critères recoupés, puis
> appliqué à toutes les notes de la personne. Quand un coach de drill ne note que la
> Technique, le biais mesuré là déborde sur les autres critères. L'effet est amorti
> selon le nombre de recoupements, borné à ±1,5 et recentré pour ne pas déplacer
> l'échelle — mais il existe. Voir [`AUDIT.md`](AUDIT.md).

---

### ⑤ Amortir un score peu observé

Quatre crans : **—** / ×1 *(défaut)* / ×2 / ×3.

Un score tiré d'un seul regard est ramené vers la moyenne du groupe, à proportion du
peu sur quoi il repose :

```
score final = (n × score + K × moyenne du groupe) ÷ (n + K)
```
où `n` est le nombre d'évaluateurs qui ont **noté** l'athlète, et `K` le cran choisi.

| Cran | Une athlète vue 1 fois | Vue 2 fois | Vue 3 fois |
|---|---|---|---|
| **—** | aucun amortissement | — | — |
| **×1** | 50 % de son score, 50 % de la moyenne | 67 % / 33 % | 75 % / 25 % |
| **×2** | 33 % / 67 % | 50 % / 50 % | 60 % / 40 % |

> **Ce que ça évite.** Une athlète vue par un seul évaluateur généreux coiffait
> celles que trois personnes avaient jugées. Elle ne le peut plus.

**Quand toutes les athlètes sont vues autant de fois, ce réglage ne change aucun
classement** — il ne fait que resserrer l'échelle. Il n'agit que sur les écarts de
nombre de regards.

Mettez **—** si chaque athlète est vue par le même nombre de personnes et que vous
préférez des scores non tassés.

---

### ⑥ Gestes minimum par famille

De **0 à 10**, à **5 par défaut**.

En dessous de ce seuil, l'efficacité d'une famille **n'est pas notée** : six services
ne disent rien, et une efficacité tirée de deux gestes serait du bruit. La famille
est alors marquée « trop peu » dans le détail et ne pèse pas.

Montez-le à 8 ou 10 pour une longue séance où chacune touche beaucoup de ballons ;
descendez-le à 3 pour un format court où les volumes sont faibles.

---

### Le bouton `Moyenne simple`

En bas de la modale. Il remet d'un coup :

- tous les critères à ×1 ;
- la part des statistiques à **0 %** ;
- la sévérité **désactivée** ;
- l'amortissement à **—**.

C'est **exactement** le calcul d'avant la v6.3. Utilisez-le si les scores de vos
saisons passées doivent rester ceux que vos coachs connaissent.

---

### Trois réglages types

| | Sélection classique | Journée très comptée | Bilan qualitatif |
|---|---|---|---|
| **Part des statistiques** | 50 % | 70 % | 20 % |
| **Poids des critères** | tous ×1 | tous ×1 | Lecture ×2, Attitude ×2 |
| **Familles** | Habiletés — | toutes ×1 | Habiletés — |
| **Sévérité** | activée | activée | activée |
| **Amortissement** | ×1 | ×1 | ×2 |
| **Gestes minimum** | 5 | 8 | 3 |

---

### Vérifier l'effet de son réglage

Ne réglez pas à l'aveugle. Après chaque changement, **dépliez une ligne du
classement** : le bloc « D'où vient le score » montre la part des critères, celle
des statistiques, ce que la sévérité a déplacé et ce que l'amortissement a retiré.

Le bandeau au-dessus de la liste rappelle en permanence la formule en vigueur :

```
Score : critères 50 % · statistiques 50 % · sévérité des sélectionneurs
corrigée · amorti selon le nombre de regards.
```

Toute modification est inscrite au **journal des décisions**
(`⚙️ Réglages → 📜 Journal`, entrée 🎚️ *Formule*) : on sait qui a changé quoi, et quand.

---

<a id="equipes"></a>

## 5bis · Ce qui appartient à quoi

Une question revient dès qu'un club gère plus d'une équipe : **qu'est-ce qu'une
nouvelle équipe emporte avec elle ?** Tout, sauf les joueuses.

### Chaque équipe-saison a son propre lot

Créez une équipe U16 à côté de vos U14, et elle arrive avec :

| Ce qu'elle a en propre | À la création |
|---|---|
| **Roster** — qui est convoqué, les dossards, les postes, les statuts | vide |
| **Campagnes** d'évaluation | une, nommée *Sélection* |
| **Vues sélectionneur** et **soumissions** | aucune |
| **Rencontres** et **matchs** | aucun |
| **Formule du score** | valeurs par défaut |
| **Effectif**, composition de terrain, sous-équipes | vide |
| **Remises de maillots**, **séances de tests physiques** | aucune |
| **Jeu de maillots**, **tests physiques suivis** | vides — puis repris d'une saison à l'autre |

Rien ne déborde d'une équipe sur l'autre. Régler les U14 à 80 % de statistiques
laisse les U16 à 50 %. Convoquer une athlète chez les U14 ne la convoque pas chez
les U16. Une campagne *Sélection* ouverte chez les unes n'existe pas chez les autres.

### Ce qui est commun au club

| Ce qui est partagé | Portée |
|---|---|
| **Base de joueuses** | tout le club, toutes saisons |
| **Personnes et rôles** — entraîneurs, sélectionneurs | le club |
| **Catégories** (U12, U14…) | le club — **portées par l'équipe**, jamais par la saison |
| **Relais de synchronisation** | le club |
| **Journal des décisions** | le club, filtrable par équipe |

La **base de joueuses est commune** : une athlète qui passe des U14 aux U16 garde sa
fiche, son historique et ses évaluations passées. C'est elle qu'on convoque dans
l'une ou l'autre équipe, jamais un doublon.

Une **saison n'a pas de catégorie** : elle est l'axe de temps du club, et les U13 y
jouent en même temps que les U21. La catégorie se règle sur l'équipe, dans
`🛡️ Administration → 👕 Équipes`, et chaque équipe-saison en tient sa copie.

### D'une saison à l'autre

Pour une **équipe qui existait déjà**, la nouvelle saison reprend **la formule du
score**, et rien d'autre : roster, campagnes, vues et matchs repartent de zéro. Si
vous voulez aussi reprendre l'effectif, `⚙️ Réglages → 🗓️ Saisons → + Nouvelle saison`
propose **« reprendre l'effectif d'une saison précédente »** — les joueuses
reviennent au statut *Candidate*, avec leur numéro et leur position, à
re-sélectionner.

Le **jeu de maillots** appartient à l'équipe durable : il ne se recopie pas, il est
le même — et un maillot non rendu la saison passée y paraît encore « à
récupérer ». Les **tests physiques suivis** sont repris comme la formule.

```
Nouvelle saison d'une équipe existante
  ├── formule du score ........ reprise
  ├── tests physiques suivis .. repris
  ├── jeu de maillots ......... le même (il appartient à l'équipe)
  ├── effectif ................ sur demande, au statut Candidate
  └── campagnes, vues,
      soumissions, matchs,
      remises de maillots,
      séances de tests ........ vierges
```


## 6 · Trancher

`🎯 Sélection → ⚖️ Récap`. Les athlètes y sont classées par score, les non notées
en fin de liste.

Trois boutons par ligne : ✅ 🔁 ⛔. Ou, pour aligner d'un coup sur les avis reçus :
**`⚡ Appliquer les avis`**. La modale liste chaque changement avant de l'appliquer —
lisez-la, c'est le dernier moment où la décision est réversible sans trace.

> **Le score ordonne, il ne tranche pas.** Le statut vient des avis ou de votre main,
> jamais du chiffre. Il est normal qu'une recallée devance une retenue au classement :
> ce sont deux lectures différentes.

**Un évaluateur ne compte qu'une voix**, celle de son dernier avis. S'il revoit une
athlète à une seconde séance, sa nouvelle parole remplace l'ancienne. Quand les avis
se partagent, le badge porte un ⚖ et c'est le plus récent qui l'emporte — la modale
vous le signale avant d'appliquer.

### Composer l'équipe

`👕 Composer l'équipe` verse toutes les **Retenues** dans l'effectif de la saison.
C'est ce qui rend la saisie de match possible : seules les joueuses de l'effectif
apparaissent dans `✏️ Saisie`.

---

## 7 · Le second regard sur les recallées

Les recallées ne sont ni prises ni écartées : elles attendent une seconde séance.

1. `🎯 Sélection → barre de campagne → + Nouvelle campagne`. Type *Ponctuelle*, nom
   **« Second regard — oct. 2026 »**. Elle devient active.
2. `🎯 Sélection → + Nouvelle vue` : ne cochez que les recallées.
3. Une vue par séance de pratique — les notes des deux séances s'additionnent,
   mais l'avis de la seconde remplace celui de la première.
4. Évaluez, soumettez, puis `⚡ Appliquer les avis`.

Les recallées retenues rejoignent l'équipe par `👕 Composer l'équipe` ; les autres
passent en ⛔.

> **Pourquoi une campagne séparée** et non la même qu'en septembre : les moyennes ne
> se mélangent pas, et vous pourrez lire la progression de l'une à l'autre.

---

## 8 · La saison — rencontres et cumul

### Relever un match : la feuille de match

Le relevé s'écrit **dans le match**, et le match naît avant le premier geste.

1. `🎪 Tournois → ✏️ Relever` (ou `🤝 Matchs`, `🎽 Entraînements`). La fenêtre
   **Nouveau relevé** demande la **nature**, le **tournoi** — un nouveau, ou l'un de
   ceux de la saison —, l'**adversaire de ce match**, la date et le lieu. Le tournoi
   du jour, ou celui dont un match est en cours, est proposé d'emblée.
2. `▶️ Commencer le match` ouvre la **feuille**. En tête : « 🎪 Match 1 —
   Tournoi de Laval · contre Lions ». Dessous, la **bande des sets** : `Set 1` est
   choisi, un point rouge dit qu'il se joue.
3. `🏐 12/12` dit qui est sur le terrain : touchez-le pour en retirer ou en ajouter,
   ou pour ne montrer qu'un poste. Une blessée ou une partie n'y entre pas d'office.
   Puis une athlète, et ses gestes : `+` compte, `−` dessous corrige. La pastille de
   la puce compte ses gestes **dans ce set**.
4. À la fin du set, `⏭ Set 2` : la fenêtre **Fin du set 1** prend le score — deux
   champs, ou `−` / `+` pour le suivre point par point — et `▶️ Commencer le set 2`.
   **Un seul chiffre suffit** : tapez `22` pour vous, `25` se pose pour l'adversaire
   (en pointillé, pour qu'on voie qu'il n'a pas été tapé) ; tapez `19` pour eux, `25`
   se pose pour vous. À `25` ou plus, rien ne se pose : 25–23 ou 27–25 se saisissent
   en entier. Un set décisif, 15–10, se tape dans l'ordre que vous voulez — ce que
   vous avez saisi n'est jamais écrasé.
5. À la fin du match, `🏁 Terminer` : les scores de chaque set se relisent et se
   corrigent, l'issue (V/D/N) s'en déduit. Dans un tournoi, `➕ Match suivant`
   termine et ouvre aussitôt le match 2 du même tournoi.

**Corriger pendant le match.** Touchez `Set 1` dans la bande pendant le set 3 : vous
y êtes, ses compteurs sous les doigts. Un `−` corrige le set 1, le total du match
suit — rien ne glisse d'un set à l'autre. `↶` en haut annule le dernier geste. Toucher
le set **déjà choisi** ouvre sa fenêtre : son score, `Vider`, `Supprimer ce set` (ses
gestes et son score quittent le match ; le bandeau propose `Annuler`).

**Consulter en tout temps.** `📊 Stats`, en bas de la feuille, remplace les
compteurs par le tableau des statistiques, sans rien quitter :

- le **niveau** — `Set 2` (celui qu'on relève), `Match`, `Tournoi` ;
- l'**élément de stat** — `Tout` (chaque famille compilée en efficacité, de −1 à +1,
  avec son volume en petit, et le nombre de gestes), ou `Service`, `Réception`,
  `Passe`, `Attaque`, `Bloc`, `Défense`, `Habiletés` (leurs compteurs, leur total et
  leur efficacité) ;
- l'**équipe** en tête, chaque athlète dessous ; touchez une colonne pour trier.

Touchez une ligne : la **fiche** de l'athlète — ou de l'équipe — se lit un niveau
plus bas, **par set** pour un match, **par match** pour un tournoi, avec son total.
`✏️ Saisie` ramène aux compteurs.

**Quitter et reprendre.** `‹` ramène à la page du match ; il reste **en cours**.
La tuile `🎪 Tournois` du tableau de bord le dit (`▶️ 1 match en cours`), la partie
le montre en tête, et `▶️ Reprendre` rouvre sa feuille où vous l'aviez laissée — même
après avoir fermé l'application. Un match en cours compte déjà dans tous les cumuls,
mais pas au bilan : un set à 12–10 n'est pas une victoire.

Un match terminé sans un geste ni un score est retiré : il ne dirait rien.

### Suivre l'évolution d'un set, d'un match, d'un tournoi à l'autre

Dans `🎪 Tournois` — comme dans `🤝 Matchs`, `🎽 Entraînements` et le Récap global —,
au-dessus du tableau, touchez `📈 Évolution`. Elle se règle comme le tableau.

- **Le pas** : `Par tournoi` pour comparer vos tournois, `Par match` pour suivre la
  saison match après match, `Par set` pour voir un match ou un tournoi se jouer. Dans
  un match, on suit ses sets.
- **L'indicateur** : une rangée de pastilles — `Service`, `Réception`, `Passe`,
  `Attaque`, `Bloc`, `Défense`, puis `Pts / set`, `Fautes / set`, `Gestes / set`. C'est
  la famille choisie dans le tableau : passer de l'un à l'autre ne la change pas.
- **Trier** : touchez une étape (`M3`), `Tendance` ou `Athlète` ; l'équipe reste en
  tête. Les athlètes sans valeur se replient — `+ 2 athlètes sans valeur en attaque`
  les rappelle. `▴ Replier la courbe` ne garde que la matrice.

En haut, la courbe de l'équipe ; touchez une étape pour sa valeur. Dessous, chaque
athlète sur une ligne, une case par étape, et sa **tendance** au bout : `↗ +0.60`
(en progrès), `↘ −0.18` (en recul), `→ stable`. Une case pâle compte moins de trois
gestes : elle ne pèse pas dans la tendance. Touchez une athlète : sa courbe s'ouvre,
l'équipe en gris derrière elle, avec son meilleur match, son plus faible, et l'écart
d'un match au suivant.

Le même `📈 Évolution` est dans la fiche de chaque athlète (onglet à côté de
`Détail`) et dans le `📊` de la feuille de match, au niveau du tournoi.

### Annuler un match, un set — ou les supprimer

**Pendant la saisie.** Au bout de la bande des sets, `Match · N gestes ⋯` ouvre le
match :

- `Annuler le set 3` — un `⏭` de trop : le set vide disparaît, vous revenez au set 2 ;
- `Annuler ce match` — commencé par erreur : il disparaît, et son tournoi avec lui si
  c'était le seul match ;
- `Nom, adversaire et scores`.

`🏁 Terminer` propose aussi `🗑️ Annuler ce match`. Toucher le set choisi dans la bande
offre `Vider` et `Annuler ce set` (ou `Supprimer ce set` s'il porte des gestes).

**Après la saisie.** Chaque page a son bouton : `🗑️ Supprimer ce set` sur la page d'un
set, `🗑️ Supprimer ce match` sur celle d'un match, `🗑️ Supprimer le tournoi` sur celle
du tournoi — tous ses matchs partent avec lui. La confirmation dit ce qui part
(« 4 matchs et 837 gestes ») ; `Annuler` dans le bandeau rend tout.

**Un match commence vide.** Ses compteurs, sa pastille et `📊` partent de zéro —
`📊` s'ouvre sur son set 1, même si vous lisiez le tournoi entier dans le match
d'avant. Une saisie commencée avant la mise à jour n'y entre que si vous cochez
`Reprendre ces N gestes dans ce match` ; `Effacer cette saisie d'avant` la retire.

### Modifier un match ou un set après coup

Descendez jusqu'au match (`🎪 Tournois → le tournoi → le match`) :

- `✏️ Corriger`, en haut, rouvre **sa** feuille — la même qu'au bord du terrain — sur
  le set 1. Touchez un autre set, corrigez, ajoutez un set oublié avec `⏭`, puis
  `✅ Fini`. On corrige le match lui-même : il n'y a jamais de doublon ;
- `ⓘ Match et scores` change le nom, l'adversaire, la date, les scores de chaque set,
  et la **rencontre** — un match rangé dans le mauvais tournoi s'y déplace avec ses
  compteurs. `🗑️ Supprimer ce match` est au bas de la même fenêtre ;
- **relevé dans la mauvaise partie ?** `🤝 Vers Matchs` (sur un match de tournoi) ou
  `🎪 Vers Tournois` (sur un amical, une journée de championnat) ouvre **Déplacer**.
  Vers les Matchs : `Amical` ou `Championnat`, un nom, la date et le lieu sont déjà
  remplis. Vers les Tournois : le tournoi du même jour est proposé, ou `➕ Nouveau
  tournoi` à nommer. `Déplacer` — ses gestes, ses sets et son score le suivent, rien
  n'est recopié ; on arrive sur le match dans sa nouvelle partie, et `Annuler` dans le
  bandeau le remet où il était. Le même bouton est dans `ⓘ Match et scores`, feuille
  comprise ;
- un set (`→ Set 2`) se corrige aussi depuis sa page : `✏️ Corriger` ouvre la
  feuille sur lui.

Au niveau du tournoi, `➕ Match` en ajoute un, et `ⓘ Infos du tournoi` change son
nom, sa date, son lieu ou sa nature — tous ses matchs d'un coup ; l'écran la suit dans
sa nouvelle partie.

**Une saisie d'avant la mise à jour** — des compteurs relevés mais jamais
enregistrés — n'est pas perdue : la fenêtre **Nouveau relevé** l'annonce. Cochez
`Reprendre` pour la verser, sets compris, dans le match qu'on ouvre ; sinon il
commence vide.

### Lire le cumul

`📊 Récap global` est le **bilan** de la saison ; sa tuile en donne déjà le chiffre
(`5–3–1 · bilan V–D–N`). En haut, **`🏐 Bilan · Compétition`** : le bilan des matchs
terminés, les sets, les points et l'écart, puis l'attaque, la réception et le service —
matchs et tournois réunis, sans les séances. Dessous, **`Par partie`** : un tableau,
une ligne par partie (`🤝 Amicaux`, `🏆 Championnat`, `🎪 Tournois`, `🎽 Entraînements`)
avec son bilan (`3V–2D–1N`), ses sets et ses points ; touchez une ligne pour ouvrir sa
partie. Puis le **même tableau que chaque partie**, sur la `Compét.` ou une seule
nature (`Matchs`, `Tournois`, `Entr.`) : `📊 Tableau` ou `📈 Évolution` ; les éléments,
`/ match` et `/ set` pour comparer une titulaire à 8 matchs et une arrivante à 1, le
poste, le tri, l'export. Les objectifs d'équipe et la sélection ferment la page.
Touchez une athlète : sa fiche sur la nature lue.

`👥 Les athlètes` dit pour chacune combien de matchs elle a joués et ses points
directs ; triez par `Matchs joués` ou `Points directs`. Sa fiche — à montrer à
l'athlète ou à ses parents — lit un seul périmètre, dit en titre : ses chiffres-clés,
ses jauges, puis **par partie** sur une ligne chacune, son évolution, ses objectifs, sa
sélection ; `‹ ›` passe à la suivante. L'ancien tableau détaillé, avec sa fenêtre des
3, 5 ou 10 derniers matchs, s'ouvre par `🗂 Détaillé`.

### Lire un tournoi, un match, un set

`🎪 Tournois → Invitation de Sherbrooke`. En tête, six chiffres : `Bilan V–D–N 2–1–1`
(les matchs terminés), `Sets 6–4`, `Points 235–211` et l'écart, puis les efficacités
d'attaque, de réception et de service. Dessous, les matchs (`contre Ours · 2–1 V`),
puis le **tableau** : l'équipe en tête, chaque athlète dessous.

- **Ce qu'on lit** : `Tout` pour toutes les familles d'un coup — leur efficacité de −1
  à +1, les **points directs** (aces, attaques gagnantes, blocs gagnants et blocs solo) et les **fautes
  directes** —, ou un élément : `Attaque` montre Kill, Réussie, Erreur, le total et
  l'efficacité. La passeuse et les libéros, sans attaque, sont repliées : `+ 4
  athlètes sans geste en attaque` les rappelle.
- **Comment on le lit** : `Total`, ou `/ match` et `/ set` pour comparer une
  titulaire et une remplaçante sur ce que chacune a joué, ou `%` pour la part de
  chaque compteur (« 41 % de kills »).
- **Qui** : `Postes` n'en garde qu'un, et la première ligne devient leur total.
- **Dans quel ordre** : touchez une colonne, puis encore pour l'inverser ; `Athlète`
  trie par numéro, puis par nom.
- `📤 Exporter` ouvre **Exporter les statistiques**. Choisissez **quoi** — le
  tableau affiché, *tous les compteurs* (une ligne par athlète, chaque geste, les
  efficacités), *le barème et les volumes par geste* (ce que vaut chaque geste —
  `+1` réussi, `0` en jeu, `−1` raté — et combien de fois il a été relevé), *le
  détail par match* ou *par set* (une ligne par athlète et par étape, pour un
  tableau croisé), ou l'évolution — puis **sous quelle forme** : un
  fichier CSV pour le tableur, une copie à coller, une feuille à imprimer ou à
  enregistrer en PDF, ou le partage du téléphone quand il sait envoyer un fichier.
  La fenêtre redit ce qui part : le tournoi, la sous-équipe, le poste, le bilan.
  Toute feuille imprimée se termine par le barème et les volumes par geste : chaque
  efficacité se refait à la main, feuille en main.

Touchez une athlète : sa **fiche** montre chaque famille sur une jauge — à droite du
zéro ce qui rapporte, à gauche ce qui coûte —, puis son détail **match par match**
(chacun avec son adversaire et son issue ; un match non joué le dit). `‹ ›` passe à la
suivante sans refermer. La ligne `Équipe` ouvre la même fiche pour toute l'équipe.

Descendez d'un cran — un match, puis un set — et tout se relit au même endroit, avec
le fil en tête (`Invitation de Sherbrooke › Match 2 › contre Ours`). Sur une tablette
en paysage, la liste reste à gauche et le tableau à droite. Le bilan ne compte que
les matchs terminés.

---

## 9 · La mi-saison

### Réévaluer

Nouvelle campagne, type 📈 *Mi-saison*. Puis, au choix :

- **`🔁 Réévaluer`** sur une vue existante — elle est dupliquée dans la nouvelle
  campagne avec des données **vierges**. Aucune note périmée ne peut être resoumise
  par inadvertance.
- ou une vue neuve sur l'effectif (`L'équipe` coche les joueuses retenues).

### Lire la progression

`🎯 Sélection → 📊 Scores → 📈 Progression`, dès qu'il existe deux campagnes avec
des soumissions. Choisissez « De » et « À » : l'écart s'affiche globalement et
critère par critère. Une athlète n'apparaît avec un écart que si elle a été évaluée
**dans les deux**.

### Fixer des objectifs pour la seconde moitié

`Saison → 📈 Objectifs → + Nouvel objectif`. Disons que Léa, réceptionneuse-
attaquante, est à **+0,30** en attaque sur les matchs, et ses coéquipières autour de
+0,10.

1. **Pour** : Léa. **Ce que l'objectif compte** : `Compétition` — ses ateliers du
   mardi ne doivent pas tirer sa mesure.
2. **Sur quoi porter l'effort** : la ligne `Attaques` dit `Son niveau +0,30 · 200
   gestes`. Une famille fermée dit pourquoi : déjà suivie, ou trop peu sollicitée
   pour être jugée.
3. **La cible** : départ `+0,30 · niveau mesuré`, cible proposée `+0,35` — un pas,
   réglé sur la dispersion de l'équipe. `+` `+` : `+0,37`. Échéance le 15 mars,
   consigne « Viser la ligne ».
4. `🎯 Fixer l'objectif` : la fiche de Léa s'ouvre sur la carte — départ, aujourd'hui,
   cible, la piste de l'un à l'autre, la courbe relevé après relevé.

Ensuite, l'application **constate** et l'entraîneur **décide** :

- Léa passe +0,37 : la carte dit `🏅 Atteint` et propose `⬆ Viser +0,50`. Tant qu'on
  n'y touche pas, la cible reste celle qu'on a fixée. Pour choisir soi-même la suite,
  `✏️ Modifier` : sur un objectif atteint, il part d'**aujourd'hui** (+0,45), la cible
  suivante déjà proposée, et le `+` monte autant qu'on veut.
- Au service, Maya passe de −0,10 à +0,10 face à des réceptions fragiles : au-dessus
  de l'équilibre, ce qui est rare plus haut mais courant en U15. La carte propose
  `⬆ Viser +0,14` ; l'équilibre ne retient que les propositions faites à une serveuse
  qui est encore en dessous, jamais la cible que vous choisissez.
- Elle retombe à +0,25 : `↘ Recul à confirmer` — un seul relevé ne suffit pas à le
  dire à une athlète de quinze ans. Au relevé suivant, toujours là : `↘ En recul`, et
  `↘ Réajuster à +0,30`. Si toute l'équipe a reculé autant, la carte le dit : c'est le
  calendrier, pas elle.
- `✏️ Modifier` change la cible, ce que l'objectif compte, l'échéance, la consigne —
  et ouvre `🔒 Clore` (fini, gardé dans l'historique, `Rouvrir` le rend) et
  `🗑️ Supprimer` (une erreur de saisie).

Pour toute l'équipe : `📊 L'équipe → + Fixer un objectif d'équipe`. Son départ est le
niveau de l'équipe — la somme des gestes de toutes —, pas la médiane des athlètes.

> **Les compteurs disent aujourd'hui.** L'en-tête, le bandeau `Suivis · Atteints ·
> En recul · À mesurer`, la tuile du tableau de bord et le récap comptent l'état du
> jour. Un objectif atteint puis relevé redevient « en cours » ; le palier franchi
> reste dans son historique.

### Depuis la sélection

Dépliez une athlète dans `🎯 Sélection → ⚖️ Récap`. Sous son cumul de matchs, le
bloc **« Depuis la sélection »** met face à face ce qu'elle valait au tryout et ce
qu'elle vaut aujourd'hui :

```
                sélect.   saison    écart
Réception        +0,73     +0,58    −0,15
Attaques         +0,38     +0,49    +0,11
```

La comparaison porte sur les **efficacités**, jamais sur les volumes : une séance de
sélection et vingt matchs ne se comparent pas en nombre de gestes. Une famille
absente d'un côté se lit `—` plutôt que zéro — ne pas avoir servi n'est pas avoir
mal servi.

---

### Si une invitation n'aboutit pas

L'invité doit arriver sur **🎯 Mes vues**. S'il voit autre chose :

| Ce qu'il voit | Ce que ça veut dire |
|---|---|
| `✉️ J'ai une invitation` / `👑 Je suis le propriétaire` | le lien n'est pas arrivé entier — ce qui suit le `#` porte le jeton, et certaines messageries le coupent. Qu'il touche `Ouvrir mon invitation` et y recolle le lien complet |
| `Ce lien d'invitation est incomplet` | même chose, dite par l'application |
| `Votre invitation est de sélectionneur, mais le relais vous répond administrateur` | le salon a expiré (120 jours sans usage) ou a été réclamé par un autre appareil. Réémettez le jeton et renvoyez le lien |
| `Jeton inconnu du relais` | le jeton a été révoqué ou réémis depuis. Renvoyez le lien courant |
| `Adresse injoignable` | le relais ne répond pas : vérifiez son adresse dans `🛡️ Administration → 📡 Relais` |

Côté entraîneur, si la modale `🔗 Inviter` dit **« Le relais n'est pas branché »**,
aucun lien ne peut exister : c'est le relais qui délivre les identités. Branchez-le
d'abord, puis émettez le jeton.

---

### Supprimer une soumission : sans retour

`🎯 Sélection → 📥 Soumissions`, la corbeille sur la carte. **Rien ne la ramènera :**

- le bouton ↩ ne couvre pas ce geste ;
- `📥 Relever les soumissions` ne redemande au relais que ce qui est **plus récent**
  que le dernier relevé — la supprimée est plus ancienne, elle ne revient jamais ;
- `📥 Restaurer / fusionner` **n'écrase pas** une équipe-saison déjà présente sur
  l'appareil : le squad entier est ignoré, et la soumission avec.

D'où le bouton **`📤`** à côté de la corbeille : il enregistre la soumission dans un
fichier que `📥 Importer un fichier de soumission` reprend telle quelle, scores
compris. Exportez avant de jeter, et vous gardez le choix.

Sans fichier, il reste une porte : **demander à l'évaluateur de soumettre à
nouveau**. Son application garde sa vue et toutes ses saisies, et chaque envoi porte
un identifiant neuf.

Le journal (`⚙️ Réglages → 📜 Journal`, nature 📥 *Soumissions*) garde la trace de la
suppression — qui, quelle vue, quand — mais pas le contenu.

---

<a id="effectif"></a>

## 9bis · Le suivi de l'effectif — maillots et physique

### Les maillots, athlète par athlète

Les athlètes ne choisissent pas leur numéro : vous le leur attribuez
(`👥 Athlètes → 🔢 Numérotation → 👕 Maillot`). Ce **numéro de maillot** n'est
pas celui de la sélection : il est rattaché à la **sous-équipe** et n'y est porté
qu'une fois — l'Équipe A et l'Équipe B peuvent avoir chacune leur 7 —, quand le
numéro de sélection reste unique dans toute l'équipe, parce que c'est le seul que
voient les sélectionneurs. Une athlète de deux sous-équipes porte un numéro dans
chacune : la liste range chaque sous-équipe avec toutes ses athlètes, remplaçantes
et soutiens compris. `Reprendre (N)` donne à celles qui n'en ont pas le numéro de
leur principale, sinon leur numéro de sélection, sans créer de doublon. Le maillot
se fait ensuite pour chacune, au numéro de sa **sous-équipe principale** et à sa
taille.

1. **Les tailles** : `🗓️ Saison → 👕 Maillots → ① Tailles`. Une ligne par
   athlète, une taille par ligne. Elles restent sur la fiche, d'une saison à
   l'autre.
2. **La production** : `② Produire`. Le volet compte les maillots par taille ;
   `📋 Copier la commande` donne le texte pour le fournisseur, `🏭 Produire (N)`
   enregistre les maillots — un par athlète, à son numéro, à sa taille. Un maillot
   de rechange qui lui va déjà est repris au lieu d'être commandé.
3. **La remise** : `③ Remise → 👕 Remettre (N)` — chacune reçoit le sien.
4. **En fin de saison** : `↩ Rendu` sur chaque ligne au fil des retours. Usé ou
   perdu : touchez la ligne, puis `〰 Rendu usé` ou `✖ Perdu`. Un maillot perdu se
   refait : l'athlète repasse à « à produire ».

Un numéro changé après la production rend le maillot « à refaire » ; produire le
nouveau rend l'ancien au stock de rechange (`⚙️ Réglages → 👕 Maillots`). Un
maillot pas rendu reste « à récupérer » jusque dans la saison suivante ; si
l'athlète le garde : `↻ Elle le garde cette saison`.

### Les tests physiques

`⚙️ Réglages → 📏 Tests physiques` dit ce que l'équipe mesure. Puis, le jour des
tests : `🗓️ Saison → 📏 Physique → + Séance`. On saisit **station par station** —
la taille de toute l'équipe, puis l'atteinte, puis les reach — comme les athlètes
passent devant la toise. ↵ passe à l'athlète suivante ; sur la dernière, à la
station suivante. Les stations restent en haut de l'écran. Pour mesurer une
sous-équipe à la fois, touchez-la dans la rangée `🧩`. La détente au bloc et en
attaque se calculent seules.

### Par sous-équipe, et de la place

Toute la saison se lit **par sous-équipe** : la rangée `🧩 Toute l'équipe · Équipe
A · Équipe B · ＋ Combiner` paraît dans chaque partie dès que l'équipe en a. Un
toucher en choisit une ; `＋ Combiner` en lit plusieurs ensemble. Le choix suit d'un
écran à l'autre, et jusque dans la saisie, où il met ses athlètes sur le terrain.

**Une remplaçante, ses deux sous-équipes.** Jade joue dans l'Équipe B, et dépanne
l'Équipe A : `👥 Athlètes → 🧩 Sous-équipes`, carte de l'Équipe A, `+ Ajouter des
athlètes`, rôle `Remplaçante`, Jade. Elle garde l'Équipe B comme principale, et son
numéro si personne ne le porte en A — sinon touchez-la dans la carte de l'Équipe A
pour lui en donner un. Pendant le match, touchez `Équipe A` dans la rangée
« Groupes » de la feuille : Jade est sur le terrain avec l'Équipe A, à son numéro
d'Équipe A, et ce que vous relevez pour elle compte pour l'Équipe A. Au set suivant,
`Équipe B` : ce qu'elle fait compte pour l'Équipe B.

Lue ensuite par sous-équipe, chaque équipe n'a que **ses** gestes : l'Équipe A voit
les réceptions de Jade du set 1, l'Équipe B celles du set 2, et chacune ses sets et
ses points : la page du match, lue par l'Équipe B, dit `Sets 0–1` (le `match 2–1` en
légende) et nomme les sets de l'autre, `joué par Équipe A`. Un set relevé sous la
mauvaise sous-équipe — on a oublié de toucher
`Équipe B` — se corrige d'un geste : touchez le set dans la bande des sets, puis
`🧩 Ces gestes comptent pour`.

### Quel line-up marche le mieux

Dans `👥 Athlètes → 🧩 Sous-équipes`, l'Équipe A a ses line-ups : `Six de départ`,
`Rotation jeune`. Pendant le match, touchez `Six de départ` dans la rangée « Groupes »
de la feuille : ce que vous relevez lui appartient. Un changement ? Touchez `Rotation
jeune`, ou faites entrer et sortir à la main dans le panneau `🏐` — la composition est
retenue telle quelle. Sur `Toutes`, rien n'est retenu.

**Le score à chaque changement.** À 12–9, vous faites entrer `Rotation jeune` : sous la
rangée du terrain paraît « 🏐 Changement · « Rotation jeune » entre — « Six de départ »
sort. À quel score ? ». Tapez 12 et 9 (ou `+`), `Noter 12–9`. Vous pouvez continuer à
relever et répondre plus tard ; `Sans score` si vous ne savez plus. Une substitution —
Rose sort, Zoé entre — ne demande qu'une fois. Un score mal noté se corrige en touchant
le set dans la bande : **🏐 Line-ups de ce set**.

Après le match — ou pendant, dans `📊 Stats` —, `🏐 Line-ups` à côté de `📊 Tableau` :
une ligne par line-up, l'équipe en tête. Les trois premières colonnes sont son score :
`Pts +`, `Pts −`, `+/−` — `Six de départ` 37–27, `+10`. Choisissez `Attaque` et
`/ set` : chaque line-up se lit sur les sets qu'il a joués. Touchez `Rotation jeune` :
tout ce que vous lisez ensuite — son score, les chiffres, les athlètes, leurs fiches, le
Récap — ne compte que lui, et la puce `🏐 Line-up : Rotation jeune ✕` le rappelle
jusqu'à ce que vous l'ôtiez.

**Placer le line-up.** Dans la fenêtre du line-up, **Sur le terrain** : Sofia en 1 (au
service), Alice en 2, Maya en 3, Léa en 4, Rose en 5, Emma en 6, Jade à la libéro.
`↻ Tourner` donne la rotation suivante. Pendant le match, le line-up se dispose à ses
zones dans la feuille, filet en haut ; `↻` le fait tourner avec le set.

Pendant une saisie de statistiques, deux familles de gestes entières tiennent déjà
sur un téléphone de 375 × 667. `▾ Replier` (au bout de la barre d'onglets ou de la
barre de la feuille) replie les barres du bas : la grille de compteurs reprend
encore la place. `▴ Onglets` les rend. **Le titre de la feuille** (`🏆 Journée 1 ▴`)
replie celles du haut — la bande des sets et la rangée du terrain — en gardant `‹`,
`↶` et la rangée des athlètes. Et chaque famille de compteurs se replie d'un toucher
sur son nom : une équipe qui ne relève pas les habiletés replie `Habiletés ▾` une
fois, et la retrouve repliée au match suivant.

La progression se lit dans `👥 Les athlètes` (rangées par le test qu'on veut), et
dans la feuille de chaque athlète, d'une saison à l'autre.

---

## 10 · Ce qui se passe mal, et ce qu'il faut savoir

**Les statuts et l'effectif sont deux axes distincts.** Une joueuse blessée ou partie
conserve son statut *Retenue*, ses matchs joués et son cumul ; seule son appartenance
courante change. On ne réécrit pas l'histoire d'une athlète.

**Une athlète non notée n'est pas une athlète à zéro.** Si l'on n'a d'elle que des
compteurs, son score se lit `—` et elle se range après les athlètes notées, jamais
sous elles.

**Une famille à faible volume n'est pas notée.** Six services ne disent rien. Le seuil
se règle dans `⚖️ Formule`.

**L'échelle des statistiques est relative à la campagne.** Une efficacité est située
parmi les athlètes du même moment, pas contre un barème absolu — c'est ce qui permet
de servir une U13 et une senior sans réglage. En contrepartie, un score statistique
n'est pas comparable d'une campagne à l'autre si les groupes diffèrent entièrement.

**Un groupe sans dispersion donne 3 à tout le monde.** C'est voulu : si toutes
réussissent autant, la famille ne départage rien.

**Les scores d'une saison antérieure à la v6.3 changent au premier chargement**, la
part des statistiques étant à 50 % par défaut. Notes, avis et statuts ne bougent pas.
`⚖️ Formule → Moyenne simple` rétablit l'ancien calcul.

**Sauvegardez.** `⚙️ Réglages → 🗓️ Saisons → 📤 Sauvegarde` avant chaque séance de
sélection. Les données vivent dans le navigateur ; la phrase de passe ne se retrouve pas.

**Mieux : laissez la sauvegarde se faire seule.** `⚙️ Réglages → 💾 Données →
☁️ Sauvegarde sur mon serveur → Configurer` : téléchargez le fichier serveur, déposez-le
sur votre hébergement OVHcloud (par exemple dans `www/wonderstats/`, depuis l'espace
client → Hébergements → FTP-SSH, ou avec FileZilla), collez son adresse, `🔌 Tester`,
`Enregistrer`. Ensuite, chaque changement part tout seul, chiffré, une minute après —
et tout de suite quand vous quittez l'application. L'iPad du bord de terrain et le
téléphone partagent le même serveur : donnez au second la même adresse et la même clé
(`📋`). Si l'un a déposé pendant que l'autre travaillait, l'application ne l'écrase
pas : elle vous demande laquelle garder, et le serveur garde de toute façon ses trente
versions précédentes (`🕘 Versions`).

---

## 11 · Le chrono d'entraînement

Le chrono vit sur sa propre page, `chrono.html`, à côté de l'application. Il ne
demande ni phrase de passe ni rôle. Il s'installe comme WonderStats, sous son propre
logo — celui des Wonders, au cadran d'un chronomètre : `📲 Installer`, en haut de la page, lance
l'installation sur Chrome et Android, et donne sur iPhone et iPad le chemin de Safari
(`Partager → Sur l'écran d'accueil → Ajouter`). Il s'ouvre ensuite depuis l'écran
d'accueil, en plein écran, même sans réseau.

Sur iPhone et iPad, l'application installée ne voit pas les séances préparées dans
Safari : installez-la d'abord et préparez vos séances dedans, ou faites-les passer
par `Séances → Exporter` puis `Importer`.

**Préparer la séance, la veille.** `Séances → + Nouvelle séance`, un nom, l'heure de
début. Chaque exercice tient sur une ligne ; **touchez-la** pour ouvrir ses réglages
dessous : son nom, sa durée, ses répétitions, sa pause. `+ Sous-exercice` en met un
dessous, `+ Exercice après` à côté ; `→ Dans « … »` range l'exercice dans celui qui
le précède, `← Sortir de « … »` l'en ressort. `Terminé` referme.

Seuls les exercices du dernier niveau (pastille ambre) prennent une durée. Elle se
règle sans clavier : `−` et `+`, ou une durée toute faite (`30″`, `45″`, `1′`, `5′`,
`10′`…) ; au besoin, les minutes et les secondes se tapent chacune dans sa case. Un
exercice qui regroupe des sous-exercices (pastille creuse) affiche la somme, rien
d'autre. Les durées s'écrivent `7′30″`, les heures `18:05` : on ne confond plus
« 18′30″ de bloc » et « début à 18:30 ».

`−` et `+` règlent aussi les **répétitions** — d'un exercice, ou d'un groupe entier
(« Gainage en circuit, 3 tours »). Dès deux répétitions, la **pause** paraît : le
temps de récupération entre deux répétitions. `Libre`, elle se chronomètre mais ne
sonne pas.

Une longue séance se lit mieux **repliée** : le chevron devant un groupe le replie
(la ligne dit alors « 4 exercices »), `Tout replier` ne laisse que les grands blocs.
Le repli tient d'une visite à l'autre. En haut, la durée totale, la fin prévue, et
`▶ Lancer la séance`.

**Au gymnase.** Posez la tablette, ouvrez `Chrono`, touchez `🔔 Tester` : vous devez
entendre trois bips. Montez le volume des médias. Sur iPhone et iPad, l'interrupteur
silencieux ne coupe pas les sonneries ; il les couperait si `Laisser jouer la
musique` est coché, dans `Séances`.

`▶ Lancer la séance` (ou `▶ Démarrer la séance` dans `Chrono`). Le grand compteur décompte l'exercice en cours ; au-dessus,
le chemin (`Échauffement › Gainage en circuit (tour 1/3)`), dessous une barre par
niveau, et l'avance ou le retard sur l'horaire.

- **À la fin d'un exercice**, l'écran entier sonne et clignote, jusqu'à ce que vous
  le touchiez. S'il est suivi d'une pause, elle a déjà commencé : la récupération
  se compte depuis la sonnerie, pas depuis votre toucher.
- **À la fin de la pause**, nouvelle sonnerie. Si l'équipe n'est pas prête, la pause
  continue de se compter en dépassement (`+0:12`), en rouge.
- **L'exercice suivant attend votre signal** : `▶ Démarrer la répétition 2/3`, ou
  `▶ Démarrer : Réception sur service`. Le temps d'attente est relevé.
- `⏸ Suspendre` arrête l'exercice (pas l'horloge : le retard se creuse),
  `↺ Recommencer` le reprend à zéro, `⏭ Terminer` le clôt avant l'heure, sans
  sonnerie. Entre deux exercices, `⏭ Passer` saute celui qui attend et
  `⏮ Refaire le précédent` y revient.

Le déroulé, à côté sur tablette, dessous sur téléphone, se lit par **blocs**, comme
la séance : celui en cours est ouvert et dit son tour (`tour 2/3`), les autres sont
repliés — un toucher les ouvre. Chaque exercice y montre une pastille par passage
(verte : fait, ambre : en cours, barrée : sauté), son heure prévue et sa durée,
réelle une fois faite, pauses prises comprises. La séance finit sur un bilan : durée
prévue et réelle, temps d'exercice, de pauses, d'attentes.

Sur téléphone, les onglets `Séances`, `Préparer` et `Chrono` sont en bas de l'écran.

**Ce qu'il faut savoir.** Gardez la page au premier plan : écran verrouillé ou
application quittée, iPhone et iPad endorment la page et la sonnerie peut rester
muette. La page garde l'écran allumé d'elle-même ; si elle ne le peut pas, elle
vous demande de régler le verrouillage automatique sur « Jamais ». Une séance en
cours survit à un rechargement ; le son, lui, attend un toucher pour revenir — le
bandeau `🔕 Son inactif` le rappelle. Pour passer les séances de la tablette au
téléphone : `Séances → Exporter`, puis `Importer` sur l'autre appareil.

---

## 12 · Comprendre le 6-2, avec les athlètes

La page `six-deux.html` explique le 6-2 sans libéro aux athlètes, sur un terrain
animé. Elle ne demande rien : ni compte, ni nom. Envoyez le lien, ou montrez-la sur
la tablette au gymnase — elle s'ouvre aussi sans réseau.

**Une première fois, ensemble.** La page s'ouvre en R1, `On reçoit`. Le pion à
l'anneau doré est la passeuse. Touchez `▶` : elle court à la cible dès le service,
la réception lui arrive, et tout s'arrête. Trois cibles `4`, `3`, `2` clignotent au
filet : demandez « où va la passe ? », touchez-en une. L'attaquante frappe ; les
disques verts et bleus montrent le soutien — trois proches, deux plus loin. Touchez
une autre cible pour comparer, puis `R2 ▸` pour la rotation suivante.

**Revenir sur un instant.** Faites glisser la barre de temps : l'échange se place où
vous voulez, à l'arrêt. C'est le moyen le plus simple de montrer « regarde où tu es
au moment de la réception ».

**Puis chacune son poste.** Chaque athlète touche son pion : il s'entoure, seul son
trajet reste, et la phrase lui parle (« Reçois vers la cible »). Enchaînez R3, R4,
R5 avec `▸` : en R4, le pion de l'athlète Opp affiche `S` et la page dit « Tu passes
à l'arrière : tu deviens S, la passeuse ». Pour une centrale, regardez R4 à R6 :
elle reste sur le terrain et défend en 5.

**Ce que la page enseigne.** Trois formations de réception seulement, où l'on se
déplace peu : la passeuse court, les autres sont déjà presque à leur place. En R1 et
R4, l'Opp reste à gauche et l'ailière avant à droite — la phrase le rappelle au
départ de ces rotations. Au soutien, regardez les disques depuis l'attaquante :
trois proches, deux plus loin dans les intervalles, personne derrière une autre.

**La défense, dans `On sert`.** Après le service, chacune rejoint sa base : la
centrale (5) et la passeuse (1) un pied sur la ligne de côté, l'ailière (6) au fond.
L'échange s'arrête alors : touchez d'où attaque l'adversaire — à droite, au centre
ou à gauche. Le contre se forme et son ombre se dessine sur le terrain : faites
remarquer que personne ne défend dedans, sauf l'ailière arrière, au fond, pour les
ballons touchés par le contre. L'arrière du côté de l'attaque garde la ligne et la
piscine ; l'arrière opposée la grande diagonale ; l'avant qui ne contre pas la
petite diagonale. Rejouez en changeant de côté : à gauche, la passeuse et la
centrale échangent leurs rôles.

**Découvrir** (`💡`). Huit cartes, une image chacune : touchez-en une et la
démonstration se joue sur le terrain — les deux passeuses qui se relaient, la cible,
le soutien, le ballon contré, le dépannage quand la passeuse touche le premier
ballon, la défense, la rotation. La dernière est un **quiz de vingt-deux questions** : on
répond en touchant un pion, un endroit ou une cible, sans chrono, et la bonne
réponse se joue aussitôt sur le terrain. Comptez cinq minutes ; `✕` l'arrête quand
on veut.

**Réglages** (`⚙`). `Ralenti` (la vitesse ½ est le réglage de départ ; décochez-la
pour la vitesse réelle), `Réduire les mouvements` (des états successifs au
lieu de l'animation), `English`, et `Copier le lien de cette vue` : le lien rouvre
la même rotation, le même poste et la même situation — pratique pour un devoir du
type « regarde R4 en suivant ton poste ».

Les placements sont décrits dans le README ; ils se règlent en tête du script de
`six-deux.html`. Relisez R1, R3, R4 et R6 avant la première séance : elles couvrent la
passeuse en 1, la passeuse en 5 et le changement de passeuse.
