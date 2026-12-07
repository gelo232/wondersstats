# WonderStats

Application de statistiques, de **sélection** et d'**évaluation** pour le volleyball féminin.
Fichier unique, sans dépendance, installable et **fonctionnelle hors-ligne** (PWA).

```
index.html      application complète (HTML + CSS + JS vanilla)
manifest.json   métadonnées PWA
chrono.html     chrono d'entraînement — une page à part, sans lien avec les données
chrono.webmanifest  métadonnées PWA du chrono
chrono-icon-*.png   logo du chrono (192, 512, 180 pour iOS) ; source : chrono-icon.svg
six-deux.html   « Comprendre le 6-2 » — page pédagogique des athlètes, sans lien avec les données
sw.js           service worker (app-shell en cache-first, chrono et 6-2 compris)
server/         relais de synchronisation optionnel (deux implémentations),
                et server/ovh/ : la sauvegarde automatique sur votre hébergement (PHP)
AUDIT.md        audit du workflow, modèle de données, suivi des corrections
ROLES.md        profils, matrice des accès, contrat de relais
GUIDE.md        guide d'utilisation — une sélection, puis une demi-saison
tests/          suite de non-régression Playwright — quarante-trois suites
```

---

## Ouvrir l'application

Au premier lancement, l'application ne donne aucun droit : elle demande qui vous
êtes.

- **Créer un club** — vous mettez le club en place, vous en êtes l'administrateur.
- **Rejoindre comme sélectionneur** — vous avez reçu un lien d'invitation.

Puis elle vous demande une **phrase de passe**. Les données du club sont ensuite
chiffrées dans le navigateur — AES-GCM 256, clé dérivée par PBKDF2-SHA256, dont le
coût est calibré sur votre appareil. La clé ne quitte jamais la mémoire, la phrase
n'est stockée nulle part, et rien de lisible ne reste sur le disque.

> **Personne ne peut retrouver cette phrase.** Si vous l'oubliez, les données de
> cet appareil sont perdues. Configurez la sauvegarde automatique sur votre
> serveur, ou la sauvegarde GitHub, ci-dessous — ou exportez une sauvegarde
> régulièrement.

**Ce que le chiffrement protège** : quelqu'un qui récupère l'appareil, ou qui lit
`localStorage`, ne voit que du bruit.

**Ce qu'il ne protège pas** : la séparation des rôles reste côté client. Un site
statique ne peut rien imposer à qui ouvre la console de son navigateur. Seul le
relais autorise réellement — voir [`ROLES.md`](ROLES.md).

Ouverte depuis un fichier local (`file://`) plutôt que par une adresse `https`,
l'application le signale et propose de continuer sans chiffrement, plutôt que de
faire semblant.

---

## Sauvegarde sur votre serveur (OVHcloud)

`⚙️ Réglages → 💾 Données → ☁️ Sauvegarde sur mon serveur` (et `Administration →
📡 Relais`) dépose vos données sur **votre propre hébergement** — OVHcloud, ou tout
hébergement qui exécute PHP — **toute seule**, sans geste de votre part.

Ce qui part est le **même bloc chiffré** que sur l'appareil (AES-GCM 256) : votre
hébergement n'en voit que du bruit, et c'est votre phrase de passe qui l'ouvre.

**La mise en place, une seule fois :**

1. `Configurer` engendre une **clé** pour cet appareil.
2. `⬇️ Télécharger le fichier serveur` remet `wonderstats-sauvegarde.php` —
   celui de [`server/ovh/`](server/ovh/wonderstats-sauvegarde.php), l'**empreinte**
   SHA-256 de votre clé déjà inscrite dedans (jamais la clé elle-même).
3. Déposez-le sur votre hébergement, par exemple dans `www/wonderstats/` : espace
   client OVHcloud → Hébergements → FTP-SSH, ou un logiciel FTP comme FileZilla.
4. Collez son adresse (`https://votre-domaine/wonderstats/wonderstats-sauvegarde.php`),
   `🔌 Tester`, `Enregistrer` : la première sauvegarde part aussitôt.

**Quand ça part.** Une minute de calme après un changement, au plus tard dix
minutes après le premier changement non envoyé, et dès que l'application passe en
arrière-plan. Pas à chaque toucher : une saison pèse quelques Mo, et un match se
relève au bord du terrain, sur les données du téléphone. Un envoi raté — réseau,
serveur éteint — se retente de lui-même, de plus en plus espacé ; le travail reste
sur l'appareil, et l'écran dit l'état : `✅ À jour`, `⏳ Modifications à envoyer`,
ou la cause d'un échec, nommée (clé refusée, adresse fausse, PHP absent…).

**Deux appareils.** Le serveur numérote ses versions. Un appareil n'écrase jamais
une version qu'il n'a pas vue : il s'arrête, le dit, et vous choisissez —
`⬇️ Récupérer celle du serveur` ou `⬆️ Garder celle-ci`. Rien ne se perd : le
serveur garde ses **trente versions précédentes**, et `🕘 Versions` en reprend une.
Sur le second appareil, collez la même adresse et la même clé (`📋` la copie) : le
fichier déjà déposé la reconnaît.

**La clé** est un secret d'appareil : rangée avec vos données chiffrées, absente de
toute sauvegarde exportée et du bloc déposé. Le dossier des sauvegardes est fermé au
web par un `.htaccess` que le fichier pose lui-même. Le contrat HTTP est dans
[`server/README.md`](server/README.md).

---

## Sauvegarde GitHub

`Administration → 📡 Relais → 🗄️ Sauvegarde GitHub` dépose vos données dans un
dépôt **privé** : sauvegarde, historique, et passage d'un appareil à l'autre.

Ce qui est déposé est le **même bloc chiffré** que sur l'appareil. GitHub n'en voit
que du bruit, et c'est votre phrase de passe qui l'ouvre ailleurs — pas votre mot de
passe GitHub.

Le jeton d'accès est saisi à la main, jamais présent dans le code. Il est rangé avec
les secrets, donc chiffré au repos ; il n'apparaît dans aucune sauvegarde exportée
et n'est jamais déposé dans le dépôt. Chaque appareil a le sien.

Un jeton **fine-grained** limité à ce seul dépôt, avec la permission `Contents` en
lecture et écriture, suffit — l'assistant détaille les cinq étapes.

Si le dépôt a été modifié depuis un autre appareil, l'envoi s'arrête et vous
demande quoi faire, plutôt que d'écraser en silence.

**Pourquoi les sélectionneurs ne passent pas par GitHub** : leur donner le droit
d'écrire dans le dépôt leur donnerait aussi la lecture de toutes les soumissions,
y compris celles de leurs collègues. C'est exactement ce que le relais à jetons
refuse. Ils passent donc par le relais, ou par lien et fichier.

---

## Mettre l'application en service

Une seule fois, sur l'appareil qui sera le vôtre.

1. Ouvrez l'application. Elle indique qu'**aucun propriétaire n'est déclaré** —
   si vous l'utilisiez déjà, un bandeau 👑 le dit en haut de l'écran, et vos
   données restent en place.
2. **Je suis le propriétaire** → votre nom, une phrase de passe (sur une
   installation déjà en service, la phrase existante est conservée).
3. L'écran affiche le contenu de `superadmin.json`. Copiez-le, créez ce fichier
   **à la racine du dépôt**, à côté de `index.html`, et publiez.
4. **J'ai publié — continuer.**
5. Aussitôt : `👑 Propriétaire → 🗝️ Ma clé → Exporter`. Gardez ce fichier
   ailleurs que sur l'appareil. Sans lui, une clé perdue oblige à refonder.

Ensuite seulement : `🏛️ Clubs` pour créer et charter, `🛡️ Administrateurs` pour
nommer. Un club déjà présent avant la fondation attend votre signature — le
bouton **Signer** est sur sa carte.

---

## Le propriétaire, et un seul

Le système a **un propriétaire**, établi une fois pour toutes à la fondation. Lui
seul crée des clubs et nomme leurs administrateurs.

Ce n'est pas un rôle qu'on s'attribue : c'est une clé. La fondation engendre une
paire ; la privée reste chiffrée sur l'appareil du propriétaire, la publique se
publie dans `superadmin.json`, à côté de `index.html`. Toutes les installations la
lisent au démarrage.

- Tant qu'aucun propriétaire n'est déclaré, **aucune installation ne propose de
  créer un club** — elle propose de fonder le système.
- Une fois la clé publiée, une installation qui ne la détient pas ne peut plus rien
  fonder : elle attend une invitation.
- Un club porte une **charte signée**, une nomination d'administrateur porte une
  **autorisation signée**. Forgées ou modifiées après coup, elles sont rejetées.

> **La clé se perd si vous ne l'exportez pas.** Elle n'est ni dans vos sauvegardes,
> ni dans votre dépôt — c'est voulu. `👑 Propriétaire → 🗝️ Ma clé → Exporter`
> produit un fichier scellé, à garder ailleurs que sur l'appareil.

**Ce que la signature empêche vraiment** : qu'un club ou une nomination inventés
soient acceptés **ailleurs** — sur un autre appareil, ou par le relais. Sur sa
propre machine, qui modifie sa copie de la page fait ce qu'il veut ; c'est la même
limite qu'ailleurs dans cette application, et [`ROLES.md`](ROLES.md) la détaille.

---

## Catégories

Les catégories ne sont pas figées dans le code : ce sont des **données du club**,
que son administrateur remanie depuis `🛡️ Administration → 👕 Équipes → 🏷️
Catégories` (le propriétaire y accède aussi depuis la carte du club).

**La catégorie appartient à l'équipe, jamais à la saison.** Un club fait jouer ses
U13 et ses U21 dans la même saison — celle-ci n'est que son axe de temps. Elle se
règle donc dans `👕 Équipes`, d'où les équipes-saisons en tiennent leur copie.

La liste de départ d'un club neuf est `U12 · U13 · U14 · U15 · U16 · U18 · U21 ·
Senior`, mais chaque fédération a les siennes et elles changent : ajoutez,
retirez, ou repartez de la liste par défaut.

Deux garde-fous :

- Une catégorie **portée par une équipe** ne peut pas être retirée — sa puce
  affiche le nombre d'équipes concernées et sa croix est inactive. Changez
  d'abord la catégorie de l'équipe.
- Une catégorie **héritée** d'une base plus ancienne reste proposée dans le menu
  même si elle ne figure plus dans la liste du club, pour qu'une simple
  modification d'équipe ne la reclasse pas en silence.

---

## Clubs, équipes, administrateurs

Un club regroupe des équipes et peut compter **plusieurs administrateurs**. Un
administrateur ne voit que son club. Un entraîneur peut être administrateur du
sien — les deux rôles se cumulent sans se confondre — et une personne qui
n'entraîne rien le peut tout autant.

---

## Trois profils, des rôles par équipe

Un rôle n'appartient pas à une personne : il la relie à **une équipe**. Sofia est
*entraîneuse des U15* et peut être *sélectionneuse des U18* — les deux coexistent.
Le bouton en haut à droite ouvre le **sélecteur de contexte** : « j'agis en tant
que… ».

### 🛡️ Administrateur

Gère le club : les personnes, les **équipes durables** (qui traversent les saisons),
les affectations, les saisons, la base de joueuses et le relais. Il ne saisit pas
les matchs et n'évalue pas — ce sont des actes de terrain qui engagent leur auteur.

| Onglet | Rôle |
|---|---|
| 👤 **Personnes** | Créer, affecter à une équipe, inviter (émission d'un jeton personnel) |
| 👕 **Équipes** | Créer, catégorie, réglage *vue imposée / vue libre* |
| 🗓️ **Saisons** | Créer, dater, clôturer · sauvegarde complète du club |
| 🗂️ **Joueuses** | Base commune au club |
| 📡 **Relais** | Configuration, jetons en circulation, révocation |
| 📜 **Journal** | Toutes les décisions du club, signées et datées |

### 👔 Entraîneur

La barre du bas porte **trois axes**, pas une liste d'écrans :

| Onglet | Rôle |
|---|---|
| 🗓️ **Saison** | Le tableau de bord des **six parties** de la saison, et du **suivi de l'effectif** |
| 👥 **Athlètes** | La base du club, partagée entre toutes les saisons — la fiche porte la **taille de maillot** |
| ⚙️ **Réglages** | Saisons · **jeu de maillots** · **tests physiques suivis** · journal · sortie des données |

Six onglets auraient tenu 62 px chacun sur un téléphone de 375 px, et tronqué
quatre libellés sur six. Une barre d'onglets annonce des axes ; les contenus
vivent dessous. L'onglet Saison ouvre donc un **tableau de bord de six tuiles**,
chacune portant son chiffre du moment — ce qui reste à trancher, le bilan, les
offres en attente. Une saison vide dit par où commencer.

| Partie | Ce qu'elle porte |
|---|---|
| 🎯 **Sélection** | Les **campagnes**, et pour chacune : convoquées, récap, scores, vues, soumissions, décisions, offres |
| 🎽 **Entraînements** | La performance en séance, par athlète et pour l'équipe |
| 🤝 **Matchs** | Amicaux **et** championnat — par set, par match, sur tous les matchs |
| 🎪 **Tournois** | Tous tournois confondus, par tournoi, par match, par set |
| 📈 **Objectifs** | Objectifs d'athlète et d'équipe, recalculés à chaque relevé |
| 📊 **Récap global** | La compilation des cinq autres, par athlète et pour l'équipe |

Sous les six tuiles du jeu, un intertitre **Suivi de l'effectif** en porte deux de
plus — ce que la saison porte et rend sans que ce soit du jeu :

| Tuile | Ce qu'elle porte |
|---|---|
| 📏 **Physique** | Les séances de tests (taille, atteinte, reach bloc, reach attaque, saut…) et la progression de chaque athlète |
| 👕 **Maillots** | Par athlète : ① sa taille, ② son maillot produit à son numéro, ③ la remise et le retour |

Chaque chose est rangée selon ce à quoi elle appartient :

| Donnée | Elle appartient à… | Elle se règle dans… |
|---|---|---|
| Taille de maillot | l'**athlète** | `🗓️ Saison → 👕 Maillots → ① Tailles`, ou sa fiche |
| Numéro de maillot (floqué) | l'**athlète dans une sous-équipe** — un par sous-équipe dont elle fait partie, unique dans chacune ; attribué par l'entraîneur | `👥 Athlètes → 🔢 Numérotation → 👕 Maillot`, ou `🧩 Sous-équipes` |
| Sous-équipes d'une athlète | l'**athlète** : une principale, et d'autres où elle est remplaçante ou soutien | `👥 Athlètes → 🧩 Sous-équipes` |
| Maillots produits et rechanges | l'**équipe**, toutes saisons | `🗓️ Saison → 👕 Maillots → ② Produire` · stock dans `⚙️ Réglages → 👕 Maillots` |
| Remise et retour d'un maillot | la **saison** | `🗓️ Saison → 👕 Maillots → ③ Remise` |
| Tests suivis par l'équipe | l'**équipe**, repris d'une saison à l'autre | `⚙️ Réglages → 📏 Tests physiques` |
| Séance de tests, mesures | la **saison** | `🗓️ Saison → 📏 Physique` |

La **saisie** n'est pas un onglet : c'est l'acte d'une partie de rencontres —
« ✏️ Relever », qui propose d'emblée la nature de la partie d'où l'on vient (les
Matchs filtrés sur « Championnat » relèvent du championnat). Elle ouvre la
**feuille d'un match** (voir [Rencontres](#rencontres)) : son en-tête dit le match,
son tournoi et l'adversaire (« 🎪 Match 2 — Tournoi de Laval · contre Lions ») ; la
barre de contexte n'y paraît pas, la place va aux compteurs. `‹` ramène à la page du
match ; à côté, `↶` annule le dernier geste.

L'écran, de haut en bas, sur un téléphone de 375 × 667 :

| Rangée | Ce qu'elle porte |
|---|---|
| Sets | `Set 1 · 25–20` · `● Set 2 · 8 gestes` — où l'on relève ; toucher un autre set y emmène, toucher le set choisi ouvre son score, `Vider`, `Supprimer ce set`. Au bout, le total du match |
| Groupes | `🏐 12/12` — qui est sur le terrain, et son panneau : les athlètes à ajouter ou retirer, les **blessées et les parties** à part (hors du terrain d'office), le **filtre de poste** ; puis `Toutes`, les sous-équipes, les line-ups. Un filtre de poste posé se lit en puce (`Poste L ✕`) et s'ôte d'un geste |
| Athlètes | Le numéro de maillot et le prénom, en rangées entières ; la pastille verte dit combien de gestes sont relevés sur elle **dans ce set** |
| Compteurs | Une rangée par famille : `+` qui compte, `−` dessous qui corrige — grisé à zéro — dans le set choisi. Deux familles entières tiennent à l'écran |
| Barre | `⏭ Set 3` (score de fin de set, puis le set suivant) · `📊 Stats` · `🏁 Terminer` — une seule rangée |

Une blessée ou une partie n'entre jamais d'office sur le terrain — ni par
`Toutes`, ni par une sous-équipe, ni quand on retire quelqu'un d'autre ; on l'y met
à la main, depuis le panneau, pour rattraper une feuille de match ancienne. La
dernière athlète sur le terrain ne se retire pas : un terrain vide se lirait
« toutes ».

### Par sous-équipe, partout

Quand l'équipe a des **sous-équipes** (Équipe A, Équipe B…), chaque partie de la
saison porte une rangée `🧩 Toute l'équipe · Équipe A · Équipe B · ＋ Combiner`. Un
toucher choisit **une** sous-équipe ; `＋ Combiner` en lit **plusieurs ensemble** —
chaque toucher en ajoute ou en retire une —, `Toute l'équipe` vide le choix. Le
choix vaut pour toute la saison et suit d'un écran à l'autre : on relève l'équipe
B, on lit ensuite les chiffres de l'équipe B, sans refaire le choix.

**Une athlète, plusieurs sous-équipes.** Elle peut faire partie de plusieurs
sous-équipes, mais n'en a qu'**une principale** ; dans les autres, elle est
**remplaçante** ou **soutien**. `👥 Athlètes → 🧩 Sous-équipes → + Ajouter des
athlètes` propose le rôle de celles qui ont déjà leur principale ; toucher une
athlète dans la carte d'une sous-équipe change son rôle, son numéro de maillot
**dans cette sous-équipe**, ou l'en retire. Faire d'une sous-équipe sa principale
garde l'ancienne en remplaçante, avec son numéro. Sa seule sous-équipe ne peut pas
cesser d'être sa principale ; la retirer de sa principale en donne le rôle à une
autre.

**Le geste appartient à la sous-équipe qu'on relève.** Dans la feuille, toucher
`Équipe B` met ses athlètes sur le terrain — remplaçantes et soutiens compris — et
inscrit chaque geste relevé ensuite **pour l'Équipe B**. Les statistiques d'une
sous-équipe sont ses gestes et seulement ceux-là : une remplaçante y compte ce
qu'elle y a joué, pas ce qu'elle a fait avec sa principale. Un geste relevé sur
`Toutes` — ou avant la v7.27 — appartient à la principale de l'athlète. Un set
relevé sous la mauvaise sous-équipe se corrige dans sa fenêtre (toucher le set
choisi dans la bande) : `🧩 Ces gestes comptent pour`.

| Où | Ce que la sous-équipe borne |
|---|---|
| 🎽 Entraînements · 🤝 Matchs · 🎪 Tournois | ses gestes, les matchs et les sets où elle en a, et le total d'équipe — qui reste la somme de ses athlètes |
| 📊 Récap global | les compteurs, le bilan et la liste des athlètes (la sélection et les objectifs restent ceux de l'équipe) |
| 📈 Objectifs | la liste des athlètes, tous rôles confondus |
| 📏 Physique | la liste, **et la séance de tests** : on mesure l'équipe A, puis l'équipe B — chacune une fois, dans sa principale |
| 👕 Maillots | les tailles, la commande, la remise — de ses principales : le maillot produit est celui de la sous-équipe principale |
| ✏️ Saisie | la rangée « Groupes » : toucher une sous-équipe met ses athlètes disponibles sur le terrain **et** la choisit pour la saison |

**Le bilan.** Lu par sous-équipe, un match ne compte que si elle y a relevé un geste,
et un match ventilé ne lui compte que **ses sets et leurs points** : l'Équipe A au
set 1, l'Équipe B au set 2, chacune les siens. La victoire, elle, appartient au
match : elle compte pour chaque sous-équipe qui l'a joué. La page du match suit la
même règle : lue par l'Équipe B, elle dit `Sets 0–1` et `Points 18–25`, avec le
score du match en légende (`match 2–1`), et ses sets joués par une autre se
nomment — `Set 1 · 25–20 · joué par Équipe A`. Un match relevé sans aucun
geste — son score seul — compte pour toutes : on ne sait pas qui l'a joué. Le
tableau de bord, qui ne montre pas la rangée `🧩`, dit toujours toute l'équipe. Une
équipe sans sous-équipe ne voit pas la rangée.

### Par line-up

Un **line-up** est un groupe nommé d'une sous-équipe (`👥 Athlètes → 🧩 Sous-équipes`,
ou `+ Line-up` dans la rangée « Groupes » de la feuille) — `Six de départ`, `Rotation
jeune`. Le toucher dans la feuille le met sur le terrain.

**Le geste appartient au terrain où il a été relevé.** Chaque geste retient qui était
sur le terrain à ce moment : le line-up dont la puce est allumée, ou la composition
faite à la main dans le panneau `🏐 6/8` (une remplaçante entrée, une libéro sortie).
Une athlète a donc, dans un set, une ligne par terrain ; la feuille montre toujours son
set entier, et `−` défait le dernier geste, quel que soit le line-up qui l'avait reçu.
Rien ne s'inscrit sur `Toutes` — la grille entière n'est pas un line-up —, ni avant la
v7.28 : ces gestes se lisent **sans line-up**, jamais attribués après coup.

**Lire.** À chaque niveau — partie, rencontre, match, set, Récap global, `📊` de la
feuille —, `🏐 Line-ups`, à côté de `📊 Tableau` et `📈 Évolution`, compare les line-ups
du périmètre dans le même tableau que les athlètes : chaque ligne est un line-up,
l'équipe en tête, `Sans line-up` en dernier. Mêmes éléments (`Tout`, `Attaque`…),
mêmes valeurs : `/ match` et `/ set` divisent par ce que **ce line-up** a joué — un
line-up de deux sets se compare à un line-up de six. Une composition sans nom se lit
par ses numéros (`#3 #4 #5 #7 #11 #12`) et prend le nom du line-up qu'on crée ensuite
avec ces athlètes. `📤 Exporter` propose **Par line-up**.

**Choisir.** Toucher un line-up le choisit : tout ce qu'on lit ensuite — chiffres-clés,
tableau des athlètes, fiches, évolution, Récap, export — ne compte que **ses** gestes,
et la puce `🏐 Line-up : Rotation jeune ✕` le dit en tête de chaque écran de lecture ;
`✕` l'ôte. Il se combine avec la sous-équipe choisie.

**Le score par line-up : noté à chaque changement.** Un set se partage entre les
line-ups qui s'y succèdent. Pour dire le score de chacun, la feuille retient à quel
score chacun est entré :

- le set **commence** avec le line-up sur le terrain, à 0–0 — rien à noter ;
- un **changement en plein set** (un autre line-up touché dans la rangée « Groupes »,
  `Toutes`, ou une entrée et une sortie dans le panneau `🏐`) fait paraître, sous la
  rangée du terrain, **🏐 Changement · « Rotation jeune » entre — « Six de départ » sort.
  À quel score ?** — `Nous`, `Eux`, avec `−` / `+`, pré-remplis du score du set.
  `Noter 12–9` le retient, et le score du set suit ; `Sans score` le laisse inconnu.
  La question **ne bloque rien** : on relève, et on répond quand on peut ;
- sortir une athlète puis en faire entrer une autre ne fait qu'**un** changement, tant
  qu'aucun geste n'est relevé entre les deux ; revenir au terrain d'avant l'efface ;
- un score qui **recule** sur le changement d'avant est refusé.

Un **passage** va d'un changement au suivant, ou à la fin du set : son score est l'écart
entre ses deux bouts (de 12–9 à 25–21 : 13–12). Un changement sans score laisse ses deux
passages sans score — on ne le devine pas. Toucher le set dans la bande ouvre sa
fenêtre : **🏐 Line-ups de ce set** y liste chaque entrée, son score (modifiable) et ce
que le passage a donné ; `✕` retire un changement, et ses points reviennent au line-up
d'avant. On ne note que dans le set qui se joue : corriger un match fini ne crée aucun
changement.

**Lire le score.** Dans `🏐 Line-ups`, trois colonnes ouvrent le tableau : `Pts +` (points
marqués pendant que le line-up était sur le terrain), `Pts −` (encaissés) et `+/−` ;
`/ match` et `/ set` les divisent comme le reste, et une ligne dit `1 passage sans
score` quand il en manque. La ligne de l'équipe dit le score des sets eux-mêmes. Un
line-up choisi a sa tuile `Score` (`31–28 · +3 d'écart`), le Récap, partie par partie,
dit `Joués · Sets · Score`, la page d'un set liste ses passages, et l'export **Par
line-up** porte les trois colonnes. Ni victoire ni bilan par line-up : un match se gagne
à plusieurs. Le tableau de bord dit toujours toute l'équipe.

### Le line-up sur le terrain

Dans la fenêtre d'un line-up (`👥 Athlètes → 🧩 Sous-équipes → ✏️`, ou `+ Line-up`),
**Sur le terrain** place ses athlètes : zones 4 3 2 devant le filet, 5 6 1 derrière — la
zone 1 sert —, et la **libéro** à part. Choisir dans une zone une athlète déjà placée
échange les deux ; `↻ Tourner` fait passer l'équipe à la rotation suivante (la 2 sert,
la 1 passe en 6) ; `Vider` repart de zéro. Une athlète retirée du line-up quitte sa zone.

La carte de la sous-équipe montre chaque line-up positionné en petit terrain (`#7 #3 #5`
/ `#4 #11 #12`, `L #9`). Dans la feuille, quand ce line-up est sur le terrain, ses
athlètes s'y disposent **à leurs zones** au lieu d'une bande, la libéro et les autres
dessous : on trouve « qui est en 4 » sans lire les noms. `↻` suit les rotations du set
(`R2`, `R3`…), `Départ` revient aux positions de départ — un repère pour la saisie,
rien ne s'enregistre.

### Les barres du bas se replient

Pendant une saisie, ou devant une longue liste, la barre d'onglets et les barres
d'action prennent jusqu'à 130 px d'un écran de 667. `▾ Replier`, au bout de la
barre d'onglets ou de la barre d'enregistrement de la saisie, les replie toutes :
les onglets deviennent une poignée fine (`▴ Onglets`), la barre d'enregistrement
tient sur une rangée (`⏭ S2` · `💾 Enregistrer` · `▴`), le set en cours dans le
bouton. Le choix est retenu d'une ouverture à l'autre.

### Les barres du haut aussi — et tout groupe à en-tête

**Le titre de l'écran** (`Saison 🗓️ ▴`, `🏆 Journée 1 ▴`) replie le groupe d'en-tête :
la barre de contexte, l'en-tête de la partie et ses rangées de choix, et dans la
feuille de match la bande des sets et la rangée du terrain. L'en-tête reste, avec
`‹` et `↶` ; la rangée des athlètes de la saisie rapide et les familles de la grille
restent aussi — ce sont elles qu'on touche pour saisir. Le chevron passe à `▾`, et
le choix est retenu d'un écran à l'autre et d'une ouverture à l'autre.

**Chaque groupe à en-tête porte son chevron** — un titre de section, une famille
de compteurs de la saisie rapide (`Services ▾`, `Habiletés ▾`), l'en-tête d'une
carte, dans les écrans comme dans les fenêtres. Toucher le titre ou son chevron
replie ce qui le suit jusqu'au titre suivant ; le choix est retenu par écran et par
titre : qui a replié `Habiletés` la retrouve repliée au match suivant.

Il ne voit que **son** équipe : roster, statistiques, campagnes et soumissions.
Il peut ajouter des athlètes à la base du club et inviter des sélectionneurs sur
son équipe, mais ni nommer un entraîneur, ni exporter le club entier.

### 🎯 Sélectionneur

Interface réduite : chaque athlète est désignée par son **numéro**. Pour chacune,
5 critères notés de 1 à 5, des compteurs de statistiques, une recommandation, un
**poste proposé** (facultatif) et un commentaire. Puis `📤 Soumettre`.

Le poste proposé est un **avis**, jamais une donnée d'effectif : il est compté par
joueuse comme les recommandations, s'affiche en violet sous le badge *Avis*, et ne
touche pas au poste du roster — que seul l'entraîneur écrit.

Deux façons de recevoir du travail :

- **vue imposée** — l'entraîneur compose la vue et la lui adresse ;
- **vue libre** — l'entraîneur publie le *catalogue* de l'équipe (numéros et
  postes) et le sélectionneur **choisit lui-même** les athlètes qu'il observe.

Il ne voit que les équipes où il est affecté, et **jamais** l'avis d'un collègue.

> Le détail des profils, la matrice complète des accès et ce que l'application
> peut réellement garantir : [`ROLES.md`](ROLES.md).

---

## Rencontres

Un match s'enregistre dans une **rencontre**, qui porte sa nature, son nom, sa date
réelle et son lieu.

| Nature | Usage |
|---|---|
| 🏆 **Championnat** | Une journée de calendrier |
| 🎪 **Tournoi** | Une journée à plusieurs matchs — un seul bloc, plusieurs matchs |
| 🤝 **Amical** | Hors concours, préparation |
| 🎽 **Entraînement** | Séance chiffrée |

Les trois parties de rencontres — **Entraînements**, **Matchs**, **Tournois** —
lisent les **mêmes** rencontres, filtrées par nature. Rien n'est dupliqué : un match
rangé dans la mauvaise rencontre s'y déplace (`ⓘ Match et scores → Rencontre`), un
match relevé dans la mauvaise partie passe des **Tournois aux Matchs et inversement**
(`🤝 Vers Matchs`, `🎪 Vers Tournois` — voir
[Déplacer un match](#déplacer-un-match-entre-tournois-et-matchs)), une rencontre mal
classée change de nature.

Le **championnat n'a pas de partie à lui** : il se compte et s'affiche exactement
comme un amical, et lui donner son propre écran en aurait fait le jumeau de celui
des amicaux. La partie **Matchs** couvre les deux, derrière un sélecteur
`Amicaux · Championnat · Tous` qui n'apparaît que si la saison en contient.

### La feuille de match

Le relevé s'écrit **dans le match, et dans le set**. `✏️ Relever` ouvre
**Nouveau relevé** : la nature, le tournoi (un nouveau, ou l'un de la saison — celui
du jour, ou celui dont un match est en cours, est proposé d'emblée), l'adversaire
**de ce match**, la date et le lieu. `▶️ Commencer le match` crée la rencontre si elle
est neuve et son match, **en cours**, avec un set 1. Les matchs d'un tournoi se
numérotent dès le premier (`Match 1`, `Match 2`) et gardent chacun leur adversaire.

- **Chaque set porte ses compteurs**, et le total du match est leur somme — par
  construction, toujours. On revient corriger le set 1 pendant le set 3 d'un
  toucher dans la bande des sets : rien ne glisse d'un set à l'autre.
- **`⏭ Set suivant`** demande le score du set qui se clôt (deux champs « nous – eux »,
  ou `−` / `+` pour le suivre point par point), puis ouvre le suivant. **Un seul
  chiffre suffit** : taper `22` d'un côté pose `25` de l'autre (voir
  [Le score d'un set](#le-score-dun-set)).
- **`📊 Stats`** consulte sans quitter la feuille : le set, le match ou tout le
  tournoi ; l'équipe en tête et chaque athlète dessous ; un élément de stat ou tous
  compilés (voir [Lire les statistiques](#lire-les-statistiques)).
- **`🏁 Terminer`** relit et corrige les scores de chaque set, puis range le match au
  bilan. Dans un tournoi, `➕ Match suivant` termine et ouvre le match suivant du même
  tournoi. Un set vide en fin de match (un `⏭` de trop) tombe ; un match sans un
  geste ni un score est retiré.

Un match **en cours** compte déjà dans tous les cumuls — on consulte en tout temps —
mais **pas au bilan** : un set à 12–10 n'est pas une victoire. Ses sets clos et ses
points, eux, comptent dans les sets et les points de sa partie comme sur sa page — la
tuile `Sets` le dit (`1 match en cours`). Son set ouvert n'est
ni gagné ni perdu : à 25–22 puis 8–6 le match se lit `Sets 1–0 · en cours`, le set
`8–6 · en cours`, et sa fenêtre dit « nous menons ». Il survit au
rechargement ; sa partie, et la tuile du tableau de bord, proposent `▶️ Reprendre`.

### Le score d'un set

Un set se gagne à 25 : le score du perdant suffit à le dire. Dans chaque fenêtre qui
porte un score — la fin d'un set, un set déjà clos, `🏁 Terminer`, `ⓘ Match et
scores` —, **taper un score sous 25 pose 25 en face**. Le champ posé d'office est en
pointillé, et une ligne le dit (« 25 posé d'office pour l'adversaire — corrigez-le si
le set est allé au-delà »).

| On tape | Il se passe |
|---|---|
| `22` pour nous | `25` se pose pour eux : 22–25 |
| `19` pour eux | `25` se pose pour nous : 25–19 |
| `25`, `27`… | rien — 25–23, 27–25, 31–29 ne se devinent pas ; « 2 » puis « 5 » ne laisse pas 25–25 |
| un score en face, puis le sien | rien n'est écrasé : un set décisif, 15–10, se tape dans un ordre comme dans l'autre |
| `−` / `+` | rien : on suit le set point par point |
| le score du set **en cours** | rien : à 8–6, on suit, on ne conclut pas |

### Annuler, supprimer

- **Pendant la saisie**, le bouton `Match · N gestes ⋯` au bout de la bande des sets
  ouvre le match : ses infos et ses scores, `Annuler le set 3` (un set ouvert de trop
  — on revient au set d'avant), `Annuler ce match` (commencé par erreur : il disparaît,
  avec sa rencontre si c'était le seul). `🏁 Terminer` propose aussi `Annuler ce match`.
- **Après la saisie**, chaque page porte son geste : `🗑️ Supprimer ce set` (sauf le seul
  set d'un match), `🗑️ Supprimer ce match`, `🗑️ Supprimer le tournoi` — tous ses matchs.
- Chaque geste dit ce qu'il emporte avant de le faire, et `Annuler` dans le bandeau
  rend tout, compteurs et scores compris. « Annuler » quand rien n'est encore joué,
  « Supprimer » sinon.

Un match **commence vide** : `📊` s'ouvre sur son set 1, jamais sur le niveau lu dans
un autre match, et une saisie d'avant la mise à jour n'y entre que si on coche
« Reprendre ».

### Modifier un set, un match

- **Un set** : le toucher dans la bande (ou `✏️ Corriger` sur sa page) ; ses
  compteurs se corrigent par `−` et `+`, sa fenêtre change son score, le vide, ou le
  supprime — ses gestes et son score quittent le match, les sets suivants remontent
  d'un rang. `Annuler` rend tout.
- **Un match terminé** : `✏️ Corriger` sur sa page rouvre **sa** feuille, la même
  qu'au bord du terrain, puis `✅ Fini`. On corrige le match lui-même : l'ancien
  « Charger », qui recopiait un match dans la saisie et faisait un doublon à
  l'enregistrement, n'existe plus.
- **`ⓘ Match et scores`** : nom, adversaire, date, rencontre — parmi celles de sa
  partie —, score de chaque set ; `🗑️ Supprimer ce match`, et le passage dans l'autre
  partie. Une rencontre vidée de son dernier match disparaît avec lui.
- **`ⓘ Infos du tournoi`** (ou de la rencontre) change son nom, sa date, son lieu ou
  sa **nature** ; une nature qui la fait changer de partie l'y suit, et `Annuler` la
  rend.

### Déplacer un match entre Tournois et Matchs

Un match de tournoi relevé comme un amical, ou l'inverse : on ne le ressaisit pas, on
le **déplace**. Sur la page du match (et dans `ⓘ Match et scores`, feuille comprise),
`🤝 Vers Matchs` ou `🎪 Vers Tournois` ouvre **Déplacer** :

| Vers | Ce qu'on choisit | Ce qui se passe |
|---|---|---|
| 🤝 **Matchs** | `Amical` ou `Championnat`, le nom (`Amical contre Ours` par défaut), la date et le lieu — ceux du match | Le match devient sa propre rencontre, dans la partie Matchs |
| 🎪 **Tournois** | un tournoi de la saison — **celui du jour du match est proposé** — ou `➕ Nouveau tournoi`, à nommer | Il en devient le match suivant de sa journée (« Il devient le match 4 ») et prend la date du tournoi |

Rien n'est recopié : le match change de rencontre, et **ses gestes, ses sets et son
score le suivent** tels quels — la saison ne compte ni un geste de plus ni un de
moins. La rencontre quittée disparaît si c'était son seul match (la fenêtre le dit), et
les matchs qui restent dans un tournoi se renumérotent sans trou (`Match 1`,
`Match 2`) ; un nom choisi (`Finale`) ne bouge pas. On arrive sur le match dans sa
nouvelle partie — sur la feuille, on y reste — et `Annuler` dans le bandeau rend tout.
Une séance d'entraînement ne se déplace pas : sans adversaire ni score, elle n'a rien
d'un match.

La date de la rencontre est distincte de l'horodatage de saisie : un tournoi joué
samedi et saisi dimanche reste daté de samedi, et ses matchs avec lui.

### Suivre l'évolution

`📈 Évolution`, à côté de `📊 Tableau`, lit le même périmètre **dans le temps** —
dans chaque partie, à chaque niveau, dans le Récap global, et dans le `📊` de la
feuille. Il se règle comme le tableau : l'indicateur en pastilles (le même que
l'élément du tableau, et les deux restent d'accord), le pas et le poste sur une
rangée, une matrice qui se trie par étape, par tendance ou par nom.

| Réglage | Ce qu'il fait |
|---|---|
| Pas | `Par tournoi` (une partie entière), `Par match` (`Par séance` en Entraînements : E1, E2…), `Par set` — dans l'ordre où ils ont été joués. Un match d'avant la ventilation n'a pas de sets à montrer, et c'est dit |
| Indicateur | Efficacité en attaque, réception, service, passe, bloc, défense ; ou points directs, fautes directes, gestes **par set joué** — sans quoi un match en trois sets « progresserait » sur un match en deux |
| Postes | Ne garde qu'un poste ; la première ligne devient son total |

En tête, la courbe de l'équipe : une seule valeur écrite, la dernière ; toucher une
étape (ou la parcourir au clavier) donne sa valeur et ce qu'elle était — le match,
l'adversaire, le résultat. Dessous, la **matrice** : une ligne par athlète, une
colonne par étape, teintée en vert au-dessus de zéro, en rouge en dessous, et la
**tendance** au bout : `↗ +0.60`, `↘ −0.18`, `→ stable`.

La tendance est la pente des moindres carrés sur toutes les étapes, rapportée à
l'écart entre la première et la dernière — pas deux points pris au hasard. En deçà de
0,10 d'efficacité, ou de 15 % d'un rythme, elle se dit « stable ». Une efficacité
calculée sur moins de trois gestes se montre, pâle, mais n'y entre pas : un 1 sur 1
n'est pas un progrès. Pour les fautes, descendre est un progrès, et se lit en vert.

Une ligne ouvre la **fiche** de l'athlète sur son évolution : sa courbe, l'équipe en
référence grise, la tendance, l'étape la meilleure et la plus faible, puis chaque
étape avec son volume, son écart à la précédente et la valeur de l'équipe. `📤 Exporter`
propose d'emblée la matrice (voir [Exporter les statistiques](#exporter-les-statistiques)).

### Lire les statistiques

Chaque niveau — partie → tournoi → match → set — se lit de la même façon. Son
**fil** dit d'où il vient (`Invitation de Sherbrooke › Match 2 › contre Ours`).
Puis :

- **six chiffres-clés**, trois par rangée : le **bilan** qui nomme son ordre
  (`Bilan V–D–N`, matchs terminés seulement), les **sets** gagnés–perdus et les
  **points** pour–contre avec leur écart (ceux d'un match en cours compris, comme sur
  sa page) — ou, pour un match, son résultat et ses
  points ; pour un set, son score — puis les efficacités d'**attaque**, de
  **réception** et de **service** ;
- ce que le niveau contient — les rencontres (avec leurs nuls : `2V–1D–1N`), les
  matchs (`2–1 V`), les sets — et ses gestes de correction ;
- **un seul tableau** : l'**équipe** en tête — la somme de ses athlètes, jamais une
  donnée à part —, **chaque athlète** dessous.

Le tableau se règle sans quitter l'écran :

| Réglage | Ce qu'il fait |
|---|---|
| Élément de stat | `Tout` compile les familles en efficacité (−1 à +1, volume en petit), puis **Pts** (aces, attaques gagnantes, blocs gagnants et blocs solo), **Fautes** (service, attaque, réception, bloc) et gestes. `Service`, `Réception`, `Passe`, `Attaque`, `Bloc`, `Défense`, `Habiletés` montrent leurs compteurs, leur total et leur efficacité — sauf les habiletés, qui n'ont aucun compteur négatif et se lisent en volume |
| Valeurs | `Total`, `/ match`, `/ set` — divisés par ce que **chacune** a joué : une titulaire à quatre matchs et une remplaçante à un se comparent —, ou `%` de la famille (« 41 % de kills »). Une **sous-équipe** et la ligne d'un **poste** se divisent par *leurs* matchs et *leurs* sets : ceux où l'une des leurs a un geste |
| Poste | N'affiche qu'un poste ; la première ligne devient le total de ce poste |
| Colonnes | Un toucher trie, un second inverse. `Athlète` trie par numéro, puis par nom, puis rend l'ordre de l'équipe |
| `📤 Exporter` | Ouvre **Exporter les statistiques** : le tableau, tous les compteurs, le détail par match ou par set, l'évolution |

L'en-tête et la colonne des noms restent en place quand on fait défiler ; une ombre
dit qu'il reste des colonnes à droite. Une athlète sans geste dans l'élément lu est
repliée (`+ 4 athlètes sans geste en attaque` la rappelle).

Une ligne ouvre la **fiche** de l'athlète, ou de l'équipe, sur ce périmètre :
chaque famille sur une jauge centrée sur zéro avec ses compteurs, ou la répartition
d'une famille en barre ; ses points et fautes directs ; et son détail **un niveau
plus bas** — par set pour un match, par match pour un tournoi (chacun avec son
adversaire et son issue), par rencontre pour la partie. Un match qu'elle n'a pas
joué se dit tel quel. `‹ ›` passe à l'athlète précédente ou suivante, dans l'ordre
du tableau. Le même tableau, les mêmes chiffres-clés et la même fiche servent dans
la feuille (`📊 Stats`), au set, au match et au tournoi.

Sur tablette en paysage, deux colonnes : on parcourt à gauche, on lit à droite.

Les matchs relevés avant la ventilation par set ne sont **pas ventilés**. Ils
s'affichent « Match (non ventilé) » et jamais « Set 1 » — on n'affirme pas une
donnée qu'on n'a pas — et comptent à l'identique dans tous les cumuls. Leur page
offre la **Ventilation** : reporter les sets d'une feuille papier, sans que le total
bouge d'un compteur.

### Exporter les statistiques

`📤 Exporter`, en tête du tableau comme de l'évolution — dans chaque partie, à chaque
niveau, au Récap global et dans le `📊` de la feuille —, ouvre une fenêtre qui redit
le périmètre lu (`🎪 Coupe d'automne · « Équipe B » · 2 matchs · bilan 2V–0D`) et
pose deux questions.

| Quoi exporter | Ce que le fichier porte |
|---|---|
| **Le tableau affiché** | L'élément, les valeurs (`Total`, `/ match`, `/ set`, `%`), le poste et le tri de l'écran ; les athlètes repliées n'y reviennent pas. En `Tout`, le **volume** de chaque famille suit son efficacité (`Att` puis `Att gestes`), comme à l'écran où il se lit dessous |
| **Tous les compteurs** | Une ligne par athlète : matchs et sets joués, chaque geste de chaque famille, son total et son efficacité, points directs, fautes directes, gestes — 44 colonnes. Chaque colonne de geste dit son **barème** : `Attaque · Kill (+1)`, `Attaque · Réussie (0)`, `Attaque · Erreur (−1)` |
| **Le barème et les volumes par geste** | Une ligne par geste : ce qu'il vaut dans l'efficacité (`+1`, `0`, `−1`), s'il compte comme point ou faute directe, son volume, sa part de la famille, son rythme par match et par set — puis une colonne par athlète. Chaque famille se clôt sur son total et son efficacité |
| **Le détail par match** (par séance) | Une ligne par athlète **et par match**, l'équipe en tête de chacun, avec sa date, l'adversaire et le score — la forme qu'attend un tableau croisé |
| **Le détail par set** | La même chose, set par set, avec le score du set |
| **L'évolution** | La matrice de l'indicateur lu, étape par étape, et sa tendance |
| **Par line-up** | Une ligne par line-up du périmètre — l'élément et les valeurs de l'écran, l'équipe en tête, « Sans line-up » en dernier (voir [Par line-up](#par-line-up)) |

| Sous quelle forme | Ce qui en sort |
|---|---|
| `📄 Fichier CSV` | Un fichier pour Excel, Numbers ou Sheets : point-virgule, décimales à virgule, accents lisibles |
| `📋 Copier` | Le même tableau au presse-papiers, à coller dans un tableur, une note ou un courriel |
| `🖨️ Imprimer · PDF` | Une feuille claire : l'équipe, la saison, le périmètre et son bilan en tête ; pour « Tous les compteurs », une table par famille. Chaque efficacité y porte son volume entre parenthèses (`+0,73 (11)`), et **toute feuille se termine par le barème et les volumes par geste** de l'équipe. La fenêtre d'impression de l'appareil l'enregistre en PDF |
| `↗️ Partager` | N'apparaît que si l'appareil sait envoyer un fichier : le CSV part par la feuille de partage — message, courriel, nuage |

**Le barème** est ce que vaut un geste dans l'efficacité de sa famille : `+1` s'il
est réussi, `−1` s'il est raté, `0` s'il laisse la balle en jeu sans rien décider —
une réception hors système, une attaque défendue. Les habiletés n'ont pas
d'efficacité, donc pas de barème. Avec lui et les volumes, chaque efficacité d'un
export se refait à la main : (réussis − ratés) ÷ total.

L'export part des mêmes fonctions que l'écran : il ne peut pas dire un autre chiffre
que le tableau dont il sort. La **sous-équipe** et le **poste** choisis le bornent,
et se lisent dans la fenêtre comme dans le nom du fichier. Un nom qui porte un
point-virgule est mis entre guillemets ; un nom qui commence par `=` ne se lit pas
comme une formule. Rien ne quitte l'appareil sans votre geste.

### Lire le cumul

Trois axes se composent : la **nature** (toutes, championnat, tournoi, amical), la
**rencontre** (un tournoi précis) et la **fenêtre** (toute la saison, 3, 5 ou 10
derniers matchs). Le bandeau rappelle en clair ce qui est cumulé.

`÷ Par match` divise par le nombre de sessions jouées par chaque joueuse : une
titulaire à 8 matchs et une arrivante à 1 se lisent alors sur la même échelle. Le
total de l'équipe, lui, se divise par les matchs relevés — ce n'est pas la somme des
moyennes. « Les 3 derniers » sont les trois derniers matchs **joués** : une feuille
rattrapée après coup ne passe pas devant ceux d'après.

---

## Numéros : la sélection et le maillot

Une athlète porte **deux numéros**, qui ne servent pas à la même chose.

| | Numéro de **sélection** | Numéro de **maillot** |
|---|---|---|
| Ce que c'est | la chasuble des tryouts | le numéro floqué |
| Unique dans… | **toute l'équipe-saison** | **sa sous-équipe** — l'Équipe A et l'Équipe B ont chacune leur 7 |
| Combien | un | **un par sous-équipe** dont elle fait partie : sa principale, et celles où elle est remplaçante ou soutien |
| Qui le voit | les sélectionneurs — c'est le seul qu'ils voient | l'entraîneur : saisie des stats, rencontres, objectifs, récap, physique, maillots |
| Qui en a un | toute convoquée | les athlètes de l'équipe (offre confirmée) |
| Où il se pose | `🔢 Numérotation → 🎯 Sélection`, la fiche, l'ajout en lot, le tableau des convoquées | `🔢 Numérotation → 👕 Maillot`, la fiche (sa principale), `🧩 Sous-équipes` (toucher l'athlète) |

Aucun des deux n'est **jamais attribué automatiquement** — vous les saisissez.

**Le numéro de sélection** se pose à la création d'une fiche (champ *Numéro de
sélection*), en fin de ligne dans l'ajout en lot (`Léa Tremblay 7`), dans la case de
gauche du tableau des convoquées, ou dans la grille de `🔢 Numérotation`. Un numéro
déjà pris est refusé, un doublon s'affiche en rouge, et les joueuses sans numéro
sont signalées — c'est la seule information que verront vos sélectionneurs.

**Le numéro de maillot** est rattaché à la **sous-équipe**. `🔢 Numérotation →
👕 Maillot` range la liste par sous-équipe, **chacune avec toutes ses athlètes** —
une remplaçante figure dans les deux, avec son numéro de chacune —, et la grille
d'une ligne ne grise que les numéros déjà portés **dans cette sous-équipe** : un 7
porté en Équipe A reste libre pour l'Équipe B. Toucher un numéro pris dans la
sous-équipe propose l'échange. `Reprendre (N)` donne à celles qui n'en ont pas le
numéro qu'elles portent déjà dans leur principale, sinon leur numéro de sélection,
seulement là où il ne crée pas de doublon. Quand deux athlètes de sous-équipes
différentes partagent un numéro, chacune s'affiche avec **son** numéro, « 7 », et
son nom les distingue — jamais « A·7 », qui n'est le numéro de personne.

**Le numéro affiché est celui de la sous-équipe qu'on lit** : Léa, principale en A
où elle porte le 7, remplaçante en B où elle porte le 14, s'affiche « 14 » quand on
lit l'Équipe B — dans la saisie comme dans les tableaux —, et « 7 » partout
ailleurs. Une athlète qui entre dans une autre sous-équipe y garde son numéro s'il
y est libre ; sinon elle y entre sans numéro, et l'écran le dit. Devenue principale
d'une sous-équipe où son numéro est déjà porté, elle le garde, et le doublon
s'affiche en rouge jusqu'à ce qu'on le règle. Un maillot en double ne se produit
pas, et **le maillot produit est celui de la sous-équipe principale**.

En passant à la v7.10, une athlète **déjà dans l'équipe** garde comme numéro de
maillot celui qu'elle portait : rien ne change sous vos yeux. Une athlète qui entre
dans l'équipe ensuite n'a pas de numéro de maillot tant que vous ne le lui donnez
pas.

---

## Campagnes d'évaluation

Une **campagne** est un moment d'évaluation daté : la sélection d'août, un point de
mi-saison, le bilan de mai. Chaque vue sélectionneur appartient à une campagne, et
**les moyennes ne se mélangent jamais d'une campagne à l'autre**.

```
Sélection (août)     Léa · 2,5  ─┐
Mi-saison (janvier)  Léa · 3,5  ─┼─▶  chaque campagne garde son score
Fin de saison (mai)  Léa · 4,5  ─┘    Sélection → 📊 Scores : +2,0
```

Pour réévaluer les mêmes athlètes plus tard, **🔁 Réévaluer** duplique la vue dans
une autre campagne avec des données **vierges** : aucune note périmée ne peut être
resoumise par inadvertance.

La **barre de campagne**, en tête de la partie Sélection, porte le nom de la
campagne ouverte et son avancement. Elle ouvre la feuille **📅 Campagnes** : créer,
renommer, clore, supprimer, et régler la formule du score. Les cinq volets —
Convoquées, Récap, Scores, Vues, Soumissions — sont **bornés à la campagne
ouverte**, ce qui est la seule garantie qu'on ne tranche pas la journée 1 en
croyant trancher la 2.

Une campagne close, comme une saison clôturée, disparaît du rôle sélectionneur.
Supprimer une campagne emporte ses convocations et ses offres, et le dit avant.

---

## Comment se calcule le score

Le score d'une athlète dans une campagne se construit en cinq temps. Chacun corrige
un travers que la moyenne simple laissait passer.
`🎯 Sélection → barre de campagne → ⚖️ Régler` règle l'ensemble — **pour une équipe, sur toute sa saison, et pour chacune de ses
campagnes**. Comparer septembre à décembre n'a de sens que si les deux sont mesurés
pareil. Chaque équipe a la sienne ; elle la conserve d'une saison à l'autre, tandis qu'une
équipe créée après coup part des valeurs par défaut.

**1 · Les notes, corrigées de la sévérité.** Deux évaluateurs n'ont pas la même main.
L'application compare chacun aux autres **sur les athlètes qu'ils ont vues en commun**
— jamais à la moyenne générale, qui ferait passer pour complaisant celui qui n'a vu
que les meilleures — et retire l'écart qui lui est propre. Sans recoupement, rien
n'est corrigé. La correction est amortie quand elle repose sur peu de comparaisons,
bornée à ±1,5, et recentrée pour ne pas déplacer le niveau général.

**2 · Les critères, pondérés.** Chaque critère porte un poids de — (écarté) à ×3.
À poids égal, c'est la moyenne d'avant.

**3 · Les compteurs, ramenés à une efficacité.** Douze kills ne disent rien sans le
nombre de tentatives. Chaque famille se réduit donc à une **efficacité** entre −1 et
+1 — la part nette de gestes réussis — et à un **volume**. En dessous du volume
minimum, la famille n'est pas notée : trop peu de gestes pour en tirer quoi que ce
soit.

| Famille | Compte pour | Compte contre |
|---|---|---|
| Services | Ace | Erreur |
| Réception | En jeu | Erreur |
| Passes | Attaquable | Hors sys. |
| Attaques | Kill | Erreur |
| Blocs | Kill, Solo, Aide | Erreur |
| Défense | Réussie, Soutien | Sout. err. |

*Hors sys.* en réception et en défense ne compte ni d'un côté ni de l'autre : la balle
est restée en jeu.

**4 · Les efficacités, situées dans la campagne.** Une efficacité d'attaque de +0,30
est excellente en U13 et ordinaire chez les seniors. Plutôt qu'un barème importé,
l'application situe chaque athlète **parmi celles du même moment** et ramène cela sur
la même échelle 1–5 que les critères. Un groupe sans dispersion donne 3 à tout le monde.

**5 · Le mélange, puis l'amortissement.** La part des statistiques est réglable
(50 % par défaut : notes et compteurs pèsent à égalité). Enfin, un score qui ne
repose que sur un seul regard est ramené
vers la moyenne du groupe, à proportion du peu sur quoi il repose : une athlète vue
une fois cesse de coiffer celles que trois personnes ont jugées.

> Chaque ligne du classement se déplie sur **« D'où vient le score »** : la part des
> critères, celle des statistiques, ce que la correction de sévérité a déplacé et ce
> que l'amortissement a retiré. Un chiffre qui décide d'une sélection doit pouvoir
> être défendu devant l'athlète et ses parents.

`⚖️ Formule → Moyenne simple` rétablit d'un bouton le calcul d'avant : critères à
poids égal, statistiques à 0 %, aucune correction.

### Le score ordonne, il ne tranche pas

Le statut *Retenue · Recallée · Non retenue* ne vient jamais du score : il vient des
**avis** des sélectionneurs, comptés à part, ou de la main de l'entraîneur. `⚡ Appliquer
les avis` aligne les statuts sur l'avis majoritaire — et le dénominateur ne compte que
ceux qui se sont prononcés, pas ceux qui n'ont relevé que des compteurs.

---

## La sélection comme point de départ

Les compteurs relevés le jour de la sélection ne sont pas un souvenir : c'est la
**première mesure** de l'athlète. Une fois retenue, sa fiche de saison
(`🎯 Sélection → ⚖️ Récap`, ouvrez sa feuille) porte un bloc **« Depuis la sélection »** qui met
face à face l'efficacité relevée ce jour-là et celle du cumul des matchs, famille par
famille, avec l'écart.

```
                sélect.   saison    écart
Réception        +0,73     +0,58    −0,15
Attaques         +0,38     +0,49    +0,11
```

La comparaison porte sur les **efficacités**, jamais sur les volumes : une séance de
sélection et vingt matchs ne se comparent pas en nombre de gestes. Une famille absente
d'un côté se lit « — » plutôt que zéro — ne pas avoir servi n'est pas avoir mal servi.

---

## Le circuit de sélection

```
Base de joueuses ──convocation──▶ Roster de la saison (numéros saisis)
                                        │
                                        ├──▶ Vue sélectionneur A  (#7 #12 #3)   ─┐
                                        ├──▶ Vue sélectionneur B  (#3 #9 #14)   ─┤ une joueuse
                                        └──▶ …                                  ─┘ peut être
                                                                                   dans plusieurs vues
   chaque sélectionneur soumet ──▶ Soumissions (figées, rattachées à leur campagne)
                                        │
                                   compilation par joueuse
                     (somme des stats · moyenne/min/max par critère · avis)
                                        │
                     ▼ Sélection → 📊 Scores   et   📈 Progression
                     ▼ Sélection → ⚖️ Récap : Retenir / Recaller / Non retenue
                     ▼ une retenue reçoit une OFFRE en attente
                     ▼ 👕 Constituer l'équipe : Confirmer / Archiver
                                        │
                             joueuses retenues ──▶ équipe de la saison
```

### Trois façons de distribuer une vue

**Sur un seul appareil** — `🎯 Ouvrir ici` passe le téléphone au sélectionneur.

**Sur son propre appareil, par le réseau** *(recommandé)* — configurez un relais une
fois (voir ci-dessous), invitez la personne depuis 🛡️ Administration → Personnes
(un **jeton personnel** est émis), puis `📡 Publier` la vue. Le sélectionneur ouvre
son lien : l'application se configure seule, reconnaît son identité auprès du
relais, il récupère ses vues, évalue, et `📡 Téléverse` sa soumission.

**Par fichier, hors-ligne** — `📤 Fichier` produit un paquet JSON ; le sélectionneur
l'importe, évalue, et renvoie un fichier de soumission. Aucun réseau requis.

### Anonymat

Par défaut une vue est **anonyme** : ni l'interface du sélectionneur, ni le paquet
exporté, ni ce qui transite par le relais ne contiennent de nom. Pour un bilan de fin
de saison, où l'évaluateur connaît déjà l'équipe, la vue peut être passée en
**nominative** — un libellé court (« Léa T. ») accompagne alors le numéro.

---

## Synchronisation

Optionnelle. Sans elle, tout fonctionne par échange de fichiers.

Le relais est un petit service que **vous** déployez, gratuitement et sans carte
bancaire : un Cloudflare Worker ou un script Google Apps Script. Les deux sont
fournis dans [`server/`](server/README.md) avec leurs instructions.

Ensuite, dans `🎯 Sélection → Configurer` : collez l'URL, générez un code de salon,
testez, enregistrez.

Chaque invitation émet un **jeton personnel**, révocable. Le relais ne restitue à
chacun que ce qui lui revient : un sélectionneur reçoit ses vues et le catalogue de
son équipe, jamais les soumissions — pas même la sienne une fois déposée.

> Un jeton identifie, il n'authentifie pas : quiconque obtient un lien d'invitation
> en prend l'identité. Révoquez-le si un appareil est perdu, et changez de salon
> entre deux saisons.

---

## Offres — être retenue n'est pas avoir dit oui

Retenir une athlète ne la met plus dans l'effectif. Elle reçoit une **offre de
rejoindre l'équipe**, qui a trois états :

| État | Ce qu'il veut dire |
|---|---|
| ⏳ **En attente** | Elle est retenue, elle n'a pas encore répondu |
| 🤝 **Acceptée** | Elle est dans l'équipe |
| ✖️ **Refusée** | Elle n'en sera pas — archivée |

L'équipe se constitue par **👕 Constituer l'équipe**, en barre du bas de la partie
Sélection. La feuille liste les retenues, et devant chacune deux gestes :

- **Confirmer** — l'offre passe à *acceptée* et l'athlète entre dans l'effectif ;
- **Archiver** — l'offre passe à *refusée* et l'athlète en sort. **Ni sa fiche, ni
  ses statistiques, ni les matchs qu'elle a joués ne sont touchés** : elle a joué,
  cela reste vrai.

Une offre tranchée ne se réécrit pas — c'est un acte daté — mais elle se **rouvre**
explicitement, et le journal le note. Retirer une décision annule une offre encore
en attente ; elle reste en base, datée, parce qu'elle n'a engagé personne.

Un effectif ne se remplit donc plus de joueuses qui n'ont pas répondu. C'est la
seule différence de comportement entre la v6 et la v7 sur un geste existant.

---

## Objectifs

Chaque athlète — et l'équipe — peut porter des **objectifs de progression** sur
l'efficacité d'une famille de gestes, mesurés à chaque relevé. **L'application
constate et propose ; l'entraîneur décide** : la cible ne change jamais d'elle-même.

**Fixer un objectif** (`+ Nouvel objectif`, ou le `+` au bout d'une athlète) se fait
dans une seule fenêtre, qui montre tout avant de créer :

| Champ | Ce qu'il fait |
|---|---|
| Pour | l'athlète (l'objectif d'équipe se fixe depuis `📊 L'équipe`) |
| Ce que l'objectif compte | `Tout`, `Compétition` (matchs et tournois) ou `Entraînement` |
| Sur quoi porter l'effort | chaque famille dit le niveau d'aujourd'hui, ou pourquoi elle est fermée |
| La cible | le départ, sa source, et une cible proposée — ajustable au centième (`−` / `+`) |
| Échéance, consigne | facultatives ; l'échéance se compte en jours sur la carte |

**Le départ est le niveau de celle qu'on mesure** : son efficacité sur la fenêtre
fiable ; à défaut, sa valeur provisoire dès qu'elle a assez de gestes ; à défaut, la
médiane de l'équipe ; à froid, le barème de la catégorie. Un objectif d'équipe part
du niveau de l'équipe — la somme des gestes, ce qu'il mesurera. **La cible proposée**
est le départ plus un pas, que la dispersion de l'équipe règle.

**La carte** dit trois chiffres — départ, aujourd'hui, cible —, la piste de l'un à
l'autre, la courbe relevé après relevé, et pourquoi l'état est ce qu'il est :

| État | Ce qu'il veut dire | La décision proposée |
|---|---|---|
| ⏳ À mesurer | trop peu de gestes ; la valeur affichée est provisoire, et la carte dit combien de relevés il manque | — |
| → En cours | la distance qui reste, sur combien de gestes | — |
| 🏅 Atteint | la cible est franchie ; une variation dans le bruit ne défait pas l'atteinte | `⬆ Viser +0,45` |
| ↘ Recul à confirmer | un recul net est apparu ; le prochain relevé tranchera | — |
| ↘ En recul | le recul est confirmé | `↘ Réajuster à +0,30` |

`✏️ Modifier` change la cible, le périmètre, l'échéance ou la consigne, et ouvre
`🔒 Clore` (l'objectif sort du suivi, son historique reste, `Rouvrir` le rend) et
`🗑️ Supprimer`. Sur un objectif **atteint**, il s'ouvre pour viser plus haut : `Partir de
· Aujourd'hui +0,35` (le niveau du jour devient le départ), la cible suivante déjà
proposée et libre de monter ; `L'origine` garde le départ d'avant, et la fenêtre dit
quand la cible choisie est déjà franchie. `📜 Historique` garde chaque mesure et chaque
décision.

**Les compteurs disent l'état d'aujourd'hui** — l'en-tête de la partie, son bandeau
(`Suivis`, `Atteints`, `En recul`, `À mesurer`), la tuile du tableau de bord, le récap.
Un objectif atteint puis relevé ne compte plus parmi les atteints ; ses paliers
restent dans l'historique. Dans la liste, chaque objectif a son jeton
(`🏅 Attaque`, `→ Réception 57 %`, `⏳ Passe`), et le filtre `Famille` retrouve celles
qui travaillent la même.

**Les seuils se calculent sur votre équipe**, pas sur un barème venu d'ailleurs :
sa dispersion donne la hauteur du pas, sa médiane le repère d'une athlète pas encore
mesurée. Un classement universitaire américain n'a rien à dire d'une U13
québécoise ; son équipe, si. Un barème par catégorie ne sert que d'amorce, au tout
premier match, et une seule de ses cellules est réellement sourcée.

### Ce que l'application refuse de dire

C'est le plus important. Un objectif faux coûte plus cher que pas d'objectif.

- **Sous le volume minimal, elle se taît.** Une efficacité sur trois services ne
  dit rien. Chaque geste vaut +1, 0 ou −1, donc une efficacité fluctue d'environ
  ±0,10 d'un match à l'autre par pur hasard quand l'athlète fait quarante gestes.
  C'est ce bruit qui fixe tous les seuils — le pas vaut environ une fois et demie
  l'erreur-type, le seuil de recul le double du pas.
- **Un recul n'est déclaré qu'après confirmation** sur une seconde fenêtre. On ne
  dit pas à une joueuse de quatorze ans qu'elle régresse sur une seule mesure.
- **Un recul partagé par toute l'équipe n'est pas imputé à l'athlète** : si tout le
  monde a baissé autant, c'est le calendrier, pas elle.
- **Pas d'objectif sur les habiletés** : cette famille n'a aucun compteur d'erreur,
  donc sa valeur décrit le type de ballon reçu, pas la qualité du geste.
- **Au service, l'application ne propose pas de cible au-dessus de l'équilibre**
  tant que l'athlète est en dessous. L'efficacité y est la différence entre les aces
  et les fautes ; au plus haut niveau, elle passe rarement au-dessus de zéro. Chez les
  jeunes, face à des réceptions fragiles, une serveuse le dépasse : mesurée au-dessus,
  on lui propose plus haut. Et la cible que fixe l'entraîneur n'est jamais bornée — la
  fenêtre dit seulement « au-delà de l'équilibre ».
- **Si les attaques « réussie » ne sont pas saisies**, l'efficacité d'attaque est
  gonflée et n'est plus un pourcentage d'attaque. L'application affiche « saisie
  incomplète » plutôt qu'un objectif faux.

La fenêtre d'observation se définit par le **volume**, jamais par un nombre de
matchs : une centrale fait six attaques un soir et trente le lendemain. Elle remonte
jusqu'à vingt relevés pour réunir ses gestes — à huit, une athlète qui sert six fois
par match n'était jamais jugeable au service. Une famille où l'athlète est trop peu
sollicitée pour être jugée, même sur vingt relevés, n'est pas offerte, et la fenêtre
le dit.

---

## Récap global

Le **bilan** de la saison : la compilation des cinq autres parties, par athlète et
pour l'équipe entière. **Rien n'y est stocké** : tout se recalcule à l'affichage,
depuis les mêmes fonctions que les parties. C'est la seule façon qu'un total ne puisse
pas contredire le détail dont il sort — un cache se serait désynchronisé au premier
score corrigé, sans que personne le voie. Sa tuile, au tableau de bord, porte le bilan
de la compétition (`5–3–1 · bilan V–D–N · 9 matchs`).

Il lit la **compétition** — matchs et tournois — et **jamais les séances mêlées aux
matchs** : une séance n'est pas un match, et l'efficacité d'un exercice ne se fond pas
dans celle d'un samedi de tournoi. `Compét. · Matchs · Tournois · Entr.` choisit la
nature lue ; chaque bouton n'apparaît que si la saison en contient.

`📊 L'équipe`, de haut en bas — l'essentiel d'abord :

1. **`🏐 Bilan · Compétition`** — six chiffres : `Bilan V–D–N` des matchs
   **terminés**, sets, points et leur écart, puis les efficacités d'attaque, de
   réception et de service ;
2. **`Par partie`** — le même bilan dans un seul tableau, une ligne par partie :
   `🤝 Amicaux` et `🏆 Championnat` (ou `🤝 Matchs` s'il n'y a pas de championnat),
   `🎪 Tournois`, `🎽 Entraînements`. Le bilan s'y écrit `3V–2D–1N` ; chaque ligne est
   la **porte** de sa partie, sous le bon filtre ;
3. la nature choisie au même bloc que chaque partie — `📊 Tableau` et `📈 Évolution`,
   élément de stat, valeurs, poste, tri, export, fiches ;
4. les **objectifs** d'équipe ;
5. la **sélection**, en fin de page — dans l'équipe, retenues (avec ce qui reste **à
   trancher** ou les offres **en attente**), campagnes.

`👥 Les athlètes` liste l'effectif : chaque ligne dit **ce qu'elle a joué** sur la
nature lue (`10 matchs`) et ses points directs ; la décision se lit au liseré, et son
jeton ne paraît que lorsqu'elle sort de l'ordinaire. On trie par numéro, nom, âge,
**matchs joués** ou **points directs**. La fiche d'une athlète lit **un seul
périmètre**, dit en titre (`🏐 Compétition`) : ses chiffres-clés, ses familles en
jauges avec ses points et fautes directs ; puis **par partie**, une ligne chacune
(joués, attaque, réception, service, points / fautes) ; son **évolution** (l'équipe en
référence) ; ses objectifs ; sa sélection. `‹ ›` passe à la suivante dans l'ordre de
la liste. Sur tablette, le bilan est à gauche et le tableau à droite. L'ancien tableau
détaillé s'ouvre par `🗂 Détaillé`.

---

## Maillots

La gestion des maillots se fait **par athlète**, dans l'ordre où un club la vit.
`🗓️ Saison → 👕 Maillots` porte trois volets, et s'ouvre sur la première étape
qui n'est pas finie.

**① Tailles.** On prend d'abord la taille de chaque athlète — une liste, une
taille par ligne. Elle est rangée sur sa fiche, vaut pour toutes ses équipes et se
garde d'une saison à l'autre.

**② Produire.** Chaque maillot est fait **pour une athlète** : à **son numéro de
maillot**, celui que l'entraîneur lui attribue dans `🔢 Numérotation → 👕 Maillot`
— les athlètes ne choisissent pas leur numéro ; il est unique dans la sous-équipe —,
et à **sa taille**. La commande dit à quelle sous-équipe va chaque maillot, et un
numéro en double dans une sous-équipe bloque la production de ces deux maillots. Le volet compte ce qu'il faut
produire par taille (`S × 3 · M × 6 · L × 4`), et :

- `🏭 Produire (N)` fait les maillots d'un geste, annulable ;
- `📋 Copier la commande` met dans le presse-papiers le texte à envoyer au
  fournisseur : le compte par taille, puis une ligne par athlète — numéro, nom,
  taille ;
- un maillot de **rechange** du stock qui lui va déjà (même numéro, même taille)
  est **repris** au lieu d'être commandé ;
- une athlète sans taille ou sans numéro attend : son maillot ne peut pas encore
  se faire, et le volet le dit ;
- si son numéro ou sa taille change après coup, son maillot est **à refaire** ;
  produire le nouveau rend l'ancien au stock de rechange.

**③ Remise.** `👕 Remettre (N)` donne à chacune le maillot fait pour elle ; sur
chaque ligne, `👕 #7` remet d'un appui et `↩ Rendu` enregistre le retour. La
feuille de l'athlète dit dans quel état un maillot revient — `↩ Rendu`,
`〰 Rendu usé`, `✖ Perdu` — et c'est l'état qu'il garde. **Un maillot perdu se
refait** : l'athlète repasse à « à produire ». Au besoin, la feuille prête un
maillot de rechange.

Un maillot est **dehors tant qu'il n'est pas rendu, quelle que soit la saison**.
Celui qu'on n'a pas récupéré en mai paraît « à récupérer » en septembre, avec la
saison d'où il vient. Si l'athlète le garde, `↻ Elle le garde cette saison` clôt
l'ancienne remise et en ouvre une nouvelle.

**En fin de saison** — saison clôturée, ou date de fin passée — la tuile compte les
maillots à récupérer, et la clôture de la saison prévient s'il en reste. Les
retours restent possibles après la clôture. Une athlète partie en cours de saison
reste dans la liste tant qu'elle détient un maillot.

Le **stock** (`⚙️ Réglages → 👕 Maillots`) liste tous les maillots de l'équipe :
pour qui chacun a été fait, chez qui il est, son état. On y ajoute des maillots de
**rechange** (`+ Rechange`, en plages : `1-18, 20`). La tuile du tableau de bord
dit toujours le prochain geste : tailles à prendre, numéros à attribuer, maillots
à produire, à remettre, à récupérer.

Chaque production, remise, retour ou perte s'inscrit au journal (👕 Maillots).

---

## Suivi physique

Les tests suivis se choisissent dans `⚙️ Réglages → 📏 Tests physiques`. Par
défaut : **taille, atteinte debout, reach bloc, reach attaque, saut vertical** ;
l'envergure est proposée, et l'équipe ajoute les siens — un sprint, un lancer —
avec leur unité et leur sens (*plus bas = mieux* pour un chrono). Le réglage suit
l'équipe d'une saison à l'autre : sans quoi deux saisons ne se compareraient plus.

**La détente se calcule seule** : reach moins atteinte debout, au bloc comme en
attaque. Seulement avec une atteinte prise le même jour ou moins de 60 jours
avant — une atteinte de l'an passé, chez une athlète qui a grandi, gonflerait la
détente.

Une **séance de tests** se saisit dans `🗓️ Saison → 📏 Physique → + Séance`, **en
stations** : un test à la fois, toute l'équipe — ou la sous-équipe choisie — à la
file, comme sur le terrain. L'en-tête **reste collé en haut** : stations (avec
leur avancement, `✓` quand elles sont complètes), sous-équipe et consigne du test
restent sous les yeux quand on descend dans la liste. La date et la note sont
repliées sur une ligne, avec la suppression de la séance. ↵ passe à l'athlète
suivante, et **sur la dernière, ouvre la station suivante** en y plaçant le
curseur. La mesure précédente est rappelée sous chaque nom, pour qu'une faute de
frappe (452 pour 45,2) se voie avant d'être gardée. Une case vide n'est pas un
zéro : le test n'a pas été passé. Une séance refermée sans mesure ne laisse rien.

Le volet **Les athlètes** montre, pour chacune, ses reach et son saut avec l'écart
depuis la première mesure, et se **range par n'importe quel test**. Sa feuille
réunit chaque test, sa courbe et ses valeurs datées — **toutes saisons
confondues**, pour les équipes que l'on entraîne : l'athlète passée des U15 aux
U16 garde sa progression.

---

## Corriger une soumission

Un évaluateur se trompe. Il note 2 au lieu de 5, il écarte une athlète
qu'il voulait retenir. Jusqu'ici, soumettre une seconde fois **ajoutait**
une observation : les deux notes se moyennaient, et la fausse survivait
pour toujours dans le score.

L'écran de soumission pose donc la question, à qui a déjà soumis :

| Choix | Ce qui se passe |
|---|---|
| **✎ Je corrige** | La soumission précédente est remplacée. Ses notes, ses compteurs et son avis ne comptent plus. |
| **➕ Nouvelle séance** | Elle est conservée. Les deux séances s'additionnent, et l'avis retenu est le plus récent. |

L'application ne peut pas trancher à la place de qui a vu jouer : deux
séances valent mieux qu'une, mais une erreur ne vaut rien. Côté
entraîneur, une soumission corrigée reste visible — c'est une pièce du
dossier — estompée, et marquée « Corrigée — ne compte plus ».

---

## La place occupée sur l'appareil

Une saison de deux équipes, cent soixante relevés et soixante-dix fiches
pèse environ **700 Ko** une fois chiffrée. Les navigateurs accordent à peu
près 5 Mo par site : **quatre à cinq saisons tiennent, pas dix**.

`⚙️ Réglages → 💾 Données` affiche en permanence la place occupée. Passé
3,5 Mo, un bandeau le signale — avant le mur, et non après l'échec d'une
sauvegarde, qui serait le pire moment pour l'apprendre. Le geste qui aide :
exporter une sauvegarde, puis archiver les saisons qu'on ne consulte plus.

---

## Statuts

Deux axes indépendants, pour ne jamais réécrire l'histoire d'une joueuse.

| Sélection | | Effectif *(une fois retenue)* | |
|---|---|---|---|
| ◻️ Candidate | convoquée, en cours d'évaluation | ● Active | sur le terrain |
| 🔁 Recallée | rappelée pour la suite | 🩹 Blessée | hors terrain, reste dans l'équipe |
| ✅ Retenue | fait partie de l'équipe | → Partie | a quitté l'équipe en cours de saison |
| ⛔ Non retenue | écartée | | |

Une joueuse blessée ou partie **conserve son statut *Retenue*, ses matchs joués et
son cumul** ; elle est simplement retirée du terrain.

---

## Créer une nouvelle saison

`Saison → Saisons → + Nouvelle saison`, puis au choix :

- **partir d'une base vide** — vous convoquez ensuite qui vous voulez ;
- **reprendre l'effectif d'une saison précédente** — toutes ses joueuses reviennent
  au statut *Candidate*, avec leur numéro et leur position, à re-sélectionner.

Dans les deux cas la **base de joueuses reste commune** : l'historique de chacune est
conservé d'une saison à l'autre.

---

## Données

Tout est stocké localement (`localStorage`). Rien ne sort de l'appareil, sauf ce que
vous publiez explicitement sur votre propre relais, et le bloc chiffré que vous
envoyez à votre propre serveur ou à votre dépôt GitHub.

- `⚙️ Réglages → 💾 Données → ☁️ Sauvegarde sur mon serveur` envoie le bloc chiffré,
  tout seul, sur votre hébergement (voir [plus haut](#sauvegarde-sur-votre-serveur-ovhcloud)) :
  c'est le seul cas, avec le relais et GitHub, où quelque chose sort de l'appareil —
  et c'est vous qui le configurez.
- `⚙️ Réglages → 💾 Données → 📤 Sauvegarde complète` produit un fichier complet :
  le club, ses équipes, ses saisons et sa base de joueuses. C'est lui qu'il faut pour
  repartir d'un appareil neuf. Il ne contient **aucun jeton d'invitation** — restaurer
  une sauvegarde suppose donc de réémettre les liens.
- `📤 Exporter mon équipe`, à côté, n'emporte qu'une équipe-saison : de quoi passer
  la main sans emporter les données des collègues.
- `📥 Restaurer / fusionner` réimporte en dédoublonnant les joueuses sur `nom + année`,
  les équipes et les clubs sur leur nom. Rien n'est écrasé : une équipe-saison déjà
  présente n'est pas fusionnée, et l'écran vous la **nomme** plutôt que de la taire.
  Les exports de l'ancienne version (v7 et antérieurs) sont acceptés.
- `⚙️ Réglages → 🔒 Sécurité` verrouille l'appareil sur-le-champ, et permet de
  **changer la phrase de passe** — les données sont rechiffrées sur place.
- Au premier lancement, les données de l'ancienne version sont migrées automatiquement.
- Les saisons enregistrées avant les rencontres sont reprises : les matchs d'un même
  tournoi se regroupent d'eux-mêmes, la nature est devinée du nom, l'adversaire lu
  dans « vs X ».

---

## Chrono d'entraînement

`chrono.html` est une page à part, à côté de l'application : le chronomètre des
exercices d'une séance d'entraînement. Elle ne lit ni n'écrit rien de WonderStats —
pas de phrase de passe, pas de rôle. Elle vise la tablette posée au bord du terrain
autant que le téléphone.

**Une application à part entière.** Comme WonderStats, le chrono s'installe : son
propre manifeste (`chrono.webmanifest`, identifiant et portée `chrono.html`, distincts
de ceux de WonderStats), son propre logo — le logo des Wonders au cadran d'un
chronomètre, l'arc ambre du temps sur la lunette, taillé pour le masque rond
d'Android —, et le service worker
commun pour le hors-ligne. Sur Chrome, Edge et Android, le bouton `📲 Installer` de
l'en-tête lance l'installation ; sur iPhone et iPad, il mène au mode d'emploi de
Safari (`Partager → Sur l'écran d'accueil`). Une fois installé, il ne s'affiche plus.
Sur iOS, l'application installée garde ses séances à part de Safari : on les prépare
dedans, ou on les fait passer par `Exporter` puis `Importer`.

**Le modèle**

- Une **séance** a un nom, une **heure de début**, et des exercices joués dans l'ordre.
- Un **exercice** peut contenir des **sous-exercices**, sans limite de profondeur.
- Seul un exercice **du dernier niveau** porte une durée. Un parent n'en a pas
  d'autre que la somme de ses sous-exercices.
- Tout exercice, parent compris, a un nombre de **répétitions** (1 par défaut) et
  une **pause** entre deux répétitions. Répéter un parent rejoue tous ses
  sous-exercices : « Gainage, 3 tours, 1 min de pause ». Une pause laissée vide est
  **libre** : chronométrée, sans sonnerie.
- L'heure de chaque exercice se déduit : début de la séance, plus tout ce qui le précède.

**Préparer**

- Chaque exercice tient sur une ligne : son nom, ses répétitions et sa pause, son
  total, son heure. La toucher ouvre ses réglages juste dessous, un seul à la fois.
- Un **groupe se replie** d'un toucher sur son chevron, et reste replié d'une visite
  à l'autre ; replié, il dit combien d'exercices il contient. `Tout replier` et
  `Tout déplier` font la séance entière.
- Une durée se règle **sans clavier** : `−` et `+` par pas qui grandissent avec elle
  (5″ sous la minute, 15″ jusqu'à cinq minutes, 30″ jusqu'à vingt), des durées toutes
  faites (`30″`, `45″`, `1′`, `5′`…), ou les minutes et les secondes au pavé
  numérique — celui de l'iPad n'a pas de « : ».
- Les durées prévues s'écrivent à la façon du sport — `40″`, `7′30″` — pour ne
  jamais se confondre avec une heure (`18:30`) ; le décompte, lui, reste `7:30`.
- `▶ Lancer la séance` part de la préparation : il ouvre le chrono et démarre.

**En séance**

1. La fin d'un exercice du dernier niveau **sonne**, et sonne **jusqu'à ce qu'on
   l'arrête** : tout l'écran devient le bouton d'arrêt.
2. La pause entre deux répétitions part **seule**, au moment où l'exercice finit, et
   sonne à son tour quand elle est écoulée. Son dépassement se compte (`+0:12`).
3. L'exercice suivant ne démarre **que sur votre geste**. L'attente se chronomètre.
4. Un écart avec l'horaire s'affiche en continu ; suspendre, recommencer, terminer
   avant l'heure, passer ou refaire un exercice sont à un toucher.
5. Le **déroulé se regroupe** comme la séance : un bloc par exercice de premier
   niveau, replié sauf celui en cours, qui s'ouvre de lui-même quand le chrono y
   entre et dit son tour (`tour 2/3`). Dedans, une ligne par exercice et une pastille
   par passage — fait, en cours, à venir, sauté. Chaque ligne donne son heure prévue
   et sa durée, réelle une fois faite, pauses prises comprises. La séance finit sur
   un bilan.

Sur téléphone, les trois onglets passent en bas de l'écran, sous le pouce ; sur
tablette, ils restent en haut, et le déroulé se tient à côté du chrono.

**Le son, sur iPhone, iPad et Android**

- Un navigateur ne joue aucun son avant un premier toucher. La page le dit tant que
  le son n'est pas actif (`🔕 Son inactif`), et `🔔 Tester` le vérifie.
- Chaque sonnerie à venir est **programmée d'avance sur l'horloge audio** : elle tombe
  à l'heure même quand le navigateur ralentit la page.
- Sur iPhone et iPad, les sonneries passent **même interrupteur sur silencieux**
  (session audio « lecture », Safari 16.4 et plus ; avant, un son muet joué au premier
  toucher obtient le même effet). Elles coupent alors la musique d'une autre
  application ; `Séances → Laisser jouer la musique` la garde, mais le mode silencieux
  coupe alors aussi les sonneries. Le volume qui compte est celui des médias.
- La page garde l'**écran allumé** pendant la séance. Sur Android la sonnerie vibre aussi.

**Ce que la page ne peut pas faire.** Une page web ne programme pas le réveil du
téléphone. Écran verrouillé ou application quittée, iPhone et iPad mettent la page en
veille, et la sonnerie peut rester muette : gardez la page **au premier plan**. Si une
sonnerie est tombée pendant que la page était cachée, la page le dit au retour. Une
séance en cours survit à un rechargement, à la seconde près.

**Les données** restent sur l'appareil. `Exporter` puis `Importer` font passer les
séances d'un appareil à l'autre : une séance déjà connue est mise à jour, pas
dupliquée. La page fonctionne hors ligne une fois ouverte.

---

## Comprendre le 6-2

`six-deux.html` est une page à part, pour les athlètes de 12-13 ans : où se placer,
quand se déplacer et comment aider l'équipe dans un **6-2 sans libéro**. Comme le
chrono, elle ne lit ni n'écrit rien de WonderStats : pas de compte, pas de nom, pas
de score. Elle fonctionne hors ligne une fois ouverte.

**Un écran, une boucle.** Sur téléphone, tout tient sans défiler : la situation
(`On reçoit` / `On sert`), les six rotations, le terrain, **une phrase**, et la barre
de lecture.

1. Choisir une rotation (`R1` à `R6` ; le trait sous chaque bouton a la couleur de
   la passeuse du moment).
2. `▶` lance l'échange. Il s'arrête **à la passe** : trois cibles `4`, `3`, `2`
   apparaissent au filet, avec le nom de l'attaquante. En toucher une joue l'attaque.
3. À la fin, les deux autres cibles restent offertes — une autre attaque repart
   exactement du même instant — et `R2 ▸` passe à la rotation suivante : les joueuses
   glissent à leur nouvelle place. Les six rotations s'enchaînent d'un seul bouton.

**La barre de temps** place l'échange où l'on veut : on la fait glisser, à l'arrêt,
en avant comme en arrière. Les petits repères marquent la réception, la passe (en
doré) et la frappe.

**Se suivre.** Toucher son pion — ou une puce de `Je suis…` — l'entoure, ne montre
plus que son trajet, et fait parler la phrase à la deuxième personne (« Cours à la
cible ! »). Le retoucher revient à toute l'équipe.

**Identité et rôle.** Chaque athlète garde sa couleur sur les six rotations. Pour la
paire S/Opp, le pion affiche en grand le **rôle du moment** — `S` à l'arrière (anneau
doré : c'est la passeuse), `Opp` à l'avant — et une petite étiquette rappelle
l'identité quand elle diffère. En R4, l'athlète suivie Opp lit « Tu passes à
l'arrière : tu deviens S, la passeuse ».

**Le contenu : on se déplace peu.** Le 6-2 n'a que trois formations de réception
— passeuse en 1, en 6 ou en 5 — rejouées deux fois. Chacune place déjà les joueuses
au plus près de leur travail suivant :

- seule la passeuse court, vers la cible `2,5` ; en 5 elle part à 3 m environ ;
- **passeuse en 6 (R2, R5)** : S et Opp sont déjà au filet, autour de la cible `2,5`
  (la passeuse juste derrière l'Opp), et la centrale avant sur la ligne des 3 m,
  côté 2. Au service, l'Opp recule vers son élan à droite, la centrale glisse au
  centre le long des 3 m, la passeuse fait un pas ;
- les trois réceptionneuses (les deux ailières et la centrale arrière : pas de
  libéro, elle reste sur le terrain) ne bougent pas tant que le ballon n'est pas joué ;
- les attaquantes qui ne reçoivent pas sont déjà à leur départ d'élan ;
- **en réception, passeuse en P1 (R1, R4), les ailes ne permutent pas** : l'Opp
  reste en 4, l'ailière avant reste en 2. Partout ailleurs, et dans `On sert`,
  ailière à gauche, centrale au centre, S/Opp à droite ;
- au **soutien**, les cinq partenaires forment une coupe autour de l'attaquante.
  Vues depuis le ballon, elles occupent cinq directions régulièrement espacées :
  trois places proches (disques verts) et, dans les intervalles, deux places plus
  loin (disques bleus). Aucune n'est derrière une autre par rapport au ballon, et il
  ne reste pas de trou entre deux voisines. Chacune garde son côté — la passeuse au
  filet, côté intérieur ; la centrale avant juste derrière ; l'attaquante opposée
  plus loin — et s'arrête sur sa direction au plus près d'où elle vient ;
- dans `On sert`, les joueuses se serrent près de leur base avant le service, la
  serveuse sert du côté où elle défend, puis chacune rejoint sa **base de défense, sur
  le périmètre** : la centrale (5) et la passeuse (1) un pied sur la ligne de côté,
  l'ailière (6) au fond. De là, chaque zone de défense est à un pas (1 m au plus), et
  l'on ne se déplace que vers le centre.
- **la défense** : l'échange s'arrête quand l'adversaire va attaquer — trois cibles
  demandent d'où. Le contre ferme un couloir, dessiné en ombre sur le terrain ; les
  autres couvrent le reste, et la « piscine » (le milieu du terrain) est tracée :
  - *attaque à droite, du côté de la passeuse* : la centrale avant et l'Opp contrent
    à deux. La **passeuse**, un pied sur la ligne, garde la ligne et reste à portée de
    la piscine ; la **centrale arrière**, un pied sur sa ligne, couvre la grande
    diagonale que le contre laisse ; l'**ailière avant** recule du filet sur la petite
    diagonale ; l'**ailière arrière** reste au fond, dans l'axe du trou du contre,
    pour les ballons touchés par le contre ;
  - *attaque à gauche, du côté de l'ailière* : le même scénario en miroir — la
    centrale arrière garde la ligne, la passeuse la grande diagonale, l'Opp recule sur
    la petite diagonale ;
  - *attaque au centre* : la centrale contre, aidée de l'avant de droite ; les autres
    couvrent autour du contre.

  Le ballon défendu, la centrale et l'ailière arrière se recentrent pour le soutien,
  la passeuse court à la cible, et l'on retrouve le choix 4 / 3 / 2.

Les placements au contact du service respectent l'ordre de rotation (Volleyball
Canada 2026-2027). Les rôles se calculent depuis la rotation et la situation, jamais
depuis la place d'un pion.

**Découvrir** (`💡`, ou la colonne de droite sur ordinateur) remplace les
explications écrites par huit cartes : une image, quelques mots, et la démonstration
sur le terrain — `Deux passeuses` (les six rotations défilent), `La cible`,
`Le soutien`, `Ballon contré`, `Dépannage` (la passeuse touche le premier ballon :
sa partenaire avant fait la passe, l'attaque qu'elle aurait jouée se retire),
`Défense`, `On tourne`, et un `Quiz` de **vingt-deux questions** où l'on répond **en
touchant le terrain** : un pion, un endroit ou une des cibles 4 / 3 / 2. Chaque
question pose sa rotation et son instant — qui passe, qui est à l'avant, qui reçoit,
qui attaque en 4 ou en 2, où attaque l'Opp, qui couvre court ou loin, qui sert, qui
garde la ligne, qui couvre la grande ou la petite diagonale, qui contre, qui dépanne
— et la bonne réponse se joue aussitôt sur le terrain. Pas de chrono ; le score
compte les réponses justes du premier coup.

**Réglages** (`⚙`) : français / anglais, ralenti (**la vitesse ½ est activée par
défaut** ; la décocher est retenu), trajets, réduction des mouvements
(états successifs, sans glissement ; suit la préférence du système), et un lien qui
rouvre la même rotation, le même poste et la même situation
(`#r=4&p=Opp&sit=recoit&lang=fr`). La langue, le poste, le ralenti et la réduction
des mouvements sont retenus sur l'appareil. `Espace` lance ou arrête la lecture.

---

## Notes de version

### v7.29 — le score par line-up, et le line-up sur le terrain

Dix-sept contrôles de plus dans `tests/lineups.js` (trente-sept), tous en échec sur la
v7.28.

- **Le score à chaque changement.** Un changement de line-up en plein set fait paraître
  dans la feuille « À quel score ? », pré-rempli du score du set, sans bloquer la
  saisie ; `Noter` le retient, `Sans score` le laisse inconnu. Chaque set tient ainsi ses
  relais ; chaque line-up lit ses **points marqués et encaissés** (`Pts +`, `Pts −`,
  `+/−`), sa tuile `Score`, et le Récap le sien, partie par partie. La fenêtre du set
  corrige ou retire un changement. Une substitution — une sortie, une entrée — ne fait
  qu'un changement.
- **Le line-up sur le terrain.** Chaque athlète d'un line-up reçoit sa zone (1 à 6, la
  1 au service) et la libéro sa place ; `↻ Tourner` suit le sens des rotations. La carte
  de la sous-équipe montre le petit terrain ; la feuille dispose le line-up à ses zones,
  avec `↻` pour suivre les rotations du set.

### v7.28 — les statistiques par line-up

Une suite de plus, `tests/lineups.js` — vingt contrôles, dont **quinze en échec sur la
v7.27** ; les cinq autres sont des invariants qui doivent tenir (le total du match,
l'annulation, le rechargement, la ventilation).

- **Chaque geste retient le terrain où il a été relevé** : le line-up dont la puce est
  allumée dans la rangée « Groupes », ou la composition faite à la main. Une athlète a
  une ligne par terrain dans un set ; la feuille montre son set entier ; `−` défait le
  dernier geste où qu'il soit ; le total du match ne bouge pas d'un compteur. Ce qui
  est relevé sur `Toutes`, ou l'a été avant, reste « sans line-up ».
- **`🏐 Line-ups`**, à côté de `📊 Tableau` et `📈 Évolution`, partout où l'on lit des
  statistiques : une ligne par line-up, mêmes éléments, mêmes valeurs — `/ set` divisé
  par les sets de chaque line-up —, l'équipe en tête, « Sans line-up » en dernier ;
  `📤 Exporter → Par line-up`.
- **Toucher un line-up le choisit** pour toute la lecture — chiffres-clés, athlètes,
  fiches, évolution, Récap, export —, sous la puce `🏐 Line-up : … ✕`. Pas de score par
  line-up : un set se partage dès le premier changement.

### v7.27 — plusieurs sous-équipes par athlète, un numéro par sous-équipe, et la sauvegarde sur votre serveur

Deux suites de plus : `tests/sous-equipes.js` (dix-sept contrôles) et `tests/serveur.js`
(dix-huit), qui éprouve le **vrai** fichier serveur, servi par `php -S`.

- **Une athlète, plusieurs sous-équipes, une seule principale.** Dans les autres, elle
  est remplaçante ou soutien. `+ Ajouter des athlètes` propose le rôle de celles qui
  ont déjà leur principale ; toucher une athlète dans la carte change son rôle, son
  numéro ici, ou la retire. Une base d'avant ne change pas : chaque athlète y garde sa
  sous-équipe, devenue sa principale.
- **Le numéro de maillot est rattaché à la sous-équipe** : un par sous-équipe dont elle
  fait partie, unique dans chacune, affiché là où on la lit — dans la saisie comme
  dans les tableaux. `🔢 Numérotation → 👕 Maillot` liste chaque sous-équipe avec
  toutes ses athlètes. Le maillot produit reste celui de la principale.
- **Les statistiques d'une sous-équipe sont les siennes.** Chaque geste est inscrit à
  la sous-équipe qu'on relève ; une sous-équipe lue ne compte que ses gestes, les
  matchs et les sets où elle en a, et leurs points — sur la page d'un match aussi :
  l'Équipe B lit son set, 0–1, et non le 2–1 du match. `＋ Combiner` en lit plusieurs
  ensemble. Un set relevé sous la mauvaise sous-équipe se corrige dans sa fenêtre.
  Les gestes d'avant, sans sous-équipe, comptent pour la principale de l'athlète.
- **Sauvegarde automatique sur votre serveur** (OVHcloud, ou tout hébergement PHP) :
  un seul fichier à déposer, remis par l'application avec l'empreinte de votre clé ;
  le bloc chiffré part tout seul après une minute de calme ou au passage en
  arrière-plan ; un autre appareil n'est jamais écrasé en silence, et le serveur garde
  trente versions.

### v7.26 — déplacer un match entre Tournois et Matchs, et le bilan audité

Une suite de plus, `tests/bilan.js` — vingt-quatre contrôles, dont **vingt-trois en
échec sur la v7.25** ; le vingt-quatrième est l'invariant qui doit tenir (la saison
garde son total). Le détail de l'audit est dans [`AUDIT.md`](AUDIT.md), « Audit
v7.26 ».

- **Un match passe des Tournois aux Matchs, et inversement** : `🤝 Vers Matchs` ou
  `🎪 Vers Tournois` sur sa page, dans `ⓘ Match et scores` et depuis la feuille. Vers
  les Matchs, il devient un amical ou une journée de championnat ; vers les Tournois,
  il rejoint le tournoi de son jour, un autre, ou un nouveau. Ses gestes, ses sets et
  son score le suivent ; la rencontre vidée disparaît ; les rangs se refont ; `Annuler`
  rend tout. `ⓘ Match et scores` ne liste plus que les rencontres de la partie du
  match, et changer la nature d'une rencontre la suit dans sa nouvelle partie.
- **Le bilan compte juste.** Les sets clos et les points d'un match en cours manquaient
  au bilan de sa partie, alors que sa page les comptait (185–164 au lieu de 218–192) ;
  le Récap appelait « matchs » des séances (`12 matchs` pour 10 matchs et 2 séances) et
  divisait les moyennes `/ match` par elles ; les Entraînements disaient « 2 matchs » et
  `/ match` ; `Retenues · toutes tranchées` s'affichait avec une athlète sans décision ;
  la tuile disait `12 · 12 relevés` ; le tri `Résultat` rangeait au nombre de gestes ;
  la fiche lisait ses jauges sur toute la saison et son évolution sur une autre
  nature ; l'ancien tableau détaillé taisait les nuls de ses totaux.
- **Le Récap global, refait pour l'essentiel** : le bilan de la compétition en tête, le
  même bilan partie par partie dans un tableau dont chaque ligne est une porte, la
  compétition au tableau par défaut, la sélection en fin de page ; plus de bandeau
  d'explication en tête. La fiche d'une athlète : un seul périmètre, les parties sur
  une ligne chacune, la sélection en dernier.

### v7.25 — un objectif atteint se relève, le service d'abord

Quatre contrôles de plus dans `tests/objectifs-ecran.js` (vingt-deux), tous en échec
sur la v7.24.

- **Le plafond du service ne bloque plus.** Il bornait tout à l'équilibre (+0,00) :
  une serveuse mesurée à +0,10 avait atteint sa cible et ne pouvait plus ni `⬆ Viser`
  (aucune proposition au-dessus de zéro) ni relever la cible à la main (le `+`
  s'arrêtait à +0,00). Il ne borne désormais que les **propositions**, et seulement
  tant que l'athlète est en dessous ; la cible choisie n'est jamais bornée.
- **`✏️ Modifier` sur un objectif atteint vise plus haut** : il part du niveau du jour,
  la cible suivante déjà proposée ; `L'origine` garde l'ancien départ et dit quand la
  cible est déjà franchie.
- Une athlète déjà au-dessus de l'équilibre peut se fixer un objectif de service : la
  famille n'est plus fermée « Déjà au plafond ».

### v7.24 — 6-2 : la défense par zones, trois attaques adverses, la vitesse ½ par défaut

- **Défense refaite.** Dans `On sert`, l'échange s'arrête pour demander d'où attaque
  l'adversaire : à droite (côté passeuse), au centre ou à gauche (côté ailière). Le
  contre ferme un couloir, dessiné en ombre ; l'arrière du côté de l'attaque garde la
  ligne et la piscine un pied sur la ligne, l'arrière opposée couvre la grande
  diagonale, l'avant qui ne contre pas la petite diagonale, l'ailière arrière le fond
  et le trou du contre. L'attaque à gauche est le miroir de l'attaque à droite.
- **Bases sur le périmètre** : depuis sa base, chaque arrière rejoint sa zone en un
  pas (1 m au plus).
- **Vitesse ½ par défaut.**
- **Quiz** : vingt-deux questions, dont quatre sur la défense.
- **Tests** : on ne lance plus que les suites de l'application modifiée —
  `./tests/run.sh six-deux`, `chrono` ou `wonderstats` (consigne enregistrée dans
  `CLAUDE.md`).

`tests/six-deux.js` : cinquante-neuf contrôles, dont sept sur la défense.

### v7.23 — 6-2 : un soutien sans trou, la défense un pied sur la ligne, un quiz de vingt questions

- **Soutien refait en coupe.** Vues depuis le ballon, les joueuses de soutien
  s'alignaient parfois l'une derrière l'autre en laissant des trous. Elles occupent
  désormais cinq directions régulières autour de l'attaquante : trois proches, deux
  plus loin dans les intervalles. Chacune garde son côté. Le prix : quand l'attaque
  part du côté où aucune arrière ne se trouve, une joueuse a jusqu'à 4,5 m à faire.
- **Défense** : la centrale (5) et la passeuse (1) défendent un pied sur la ligne de
  côté. Après la défense, la centrale se recentre pour le soutien.
- **Quiz : vingt questions** au lieu de trois, sur toutes les rotations, en touchant
  un pion, un endroit ou une cible.
- **Corrigé** : le ballon interceptait le toucher — on ne pouvait pas toucher la
  serveuse, ni une joueuse au moment où elle joue le ballon. La passe monte un peu
  plus longtemps (1,6 s), le soutien se place sans sprinter.

`tests/six-deux.js` : cinquante contrôles — la coupe vue depuis le ballon, le pied
sur la ligne, les vingt questions jouées une à une.

### v7.22 — Comprendre le 6-2, refait : moins de texte, moins de course, une barre de temps

La page `six-deux.html` est réécrite (v2). Voir [Comprendre le 6-2](#comprendre-le-6-2).

- **L'écran repensé** : tout tient sur un téléphone sans défiler — rotations, terrain,
  une phrase, lecture. Plus de panneaux de texte : huit cartes illustrées
  (`Découvrir`) lancent leur démonstration sur le terrain, et le quiz se joue en
  touchant les pions.
- **Une barre de temps** : on fait glisser l'échange à l'instant voulu, en avant
  comme en arrière.
- **Les rotations s'enchaînent** : `R2 ▸` toujours sous le pouce, mis en avant à la
  fin de l'échange ; les joueuses glissent à leur nouvelle place.
- **Le contenu refait pour qu'on se déplace peu** : trois formations de réception où
  seule la passeuse court, des attaquantes déjà à leur départ d'élan, des arrières
  qui ne bougent pas avant la passe, un soutien d'un pas vers l'attaquante. En
  réception, passeuse en P1, l'Opp reste en 4 et l'ailière avant en 2. Toujours sans
  libéro.
- **Corrigé** : les étiquettes qui se chevauchaient, les détours de trajets, le
  terrain trop petit, la lecture hors de l'écran.

`tests/six-deux.js` est réécrite : quarante-six contrôles, dont cinq sur l'économie
de déplacement (moins de 24 m à six sur un échange en réception).

### v7.21 — Comprendre le 6-2

Une nouvelle page, `six-deux.html`, pour les athlètes : le 6-2 sans libéro sur un
terrain animé, rotation par rotation, du service au soutien de l'attaque. Voir
[Comprendre le 6-2](#comprendre-le-6-2). L'application elle-même ne change pas ; le
service worker met la page en cache, et le déploiement la publie à côté du chrono.

Nouvelle suite : `tests/six-deux.js` (trente-sept contrôles, dont les 180 scènes
vérifiées une à une). `tests/hors-ligne.js` ouvre aussi la page sans réseau.
Trente-neuf suites.

### v7.20.1 — l'export porte son barème, et les volumes par geste

Un fichier de chiffres sans son barème ne se relit pas : « 0,15 en attaque » ne dit
rien à qui ignore qu'une attaque réussie mais défendue vaut zéro.

- **Nouveau contenu : `Le barème et les volumes par geste`** — une ligne par geste
  (les vingt-trois, même sans volume) : son barème (`+1`, `0`, `−1`), s'il compte
  comme point ou faute directe, son volume, sa part de la famille, son rythme par
  match et par set, puis une colonne par athlète ; le total et l'efficacité de
  chaque famille, les points et fautes directs de l'ensemble.
- **`Tous les compteurs` et les détails par match et par set** : chaque colonne de
  geste dit son barème (`Attaque · Kill (+1)`).
- **`Le tableau affiché`, en `Tout`** : le volume de chaque famille suit son
  efficacité (`Att` puis `Att gestes`) — il se lisait à l'écran, pas dans le fichier.
- **À l'impression** : chaque efficacité porte son volume entre parenthèses, et toute
  feuille se termine par le barème et les volumes par geste de l'équipe. Une longue
  table se coupe entre deux lignes au lieu de sauter, entière, à la page suivante.

`tests/export.js` : trente contrôles.

### v7.20 — exporter les statistiques, un score de set d'un seul chiffre, et un audit des calculs

Nouvelles suites : `tests/export.js` (vingt-neuf contrôles) et `tests/score.js` (douze
contrôles). Trente-huit suites.

- **Exporter les statistiques.** `📤 CSV` n'emportait que le tableau affiché : sortir
  une saison demandait sept fichiers, dont aucun ne disait qui avait joué quoi, match
  par match. `📤 Exporter` ouvre une fenêtre — **quoi** (le tableau affiché, tous les
  compteurs, le détail par match, le détail par set, l'évolution) et **sous quelle
  forme** (fichier CSV, copie, feuille à imprimer ou à enregistrer en PDF, partage du
  téléphone). Voir [Exporter les statistiques](#exporter-les-statistiques). Trois
  défauts de l'ancien fichier tombent avec lui : la colonne « Poste » prenait le
  premier mot du sous-titre de la ligne (« 3 matchs » pour une athlète sans poste),
  les athlètes repliées à l'écran revenaient dans le fichier, et le tri n'y était pas.
- **Le score d'un set, d'un seul chiffre.** Taper `22` d'un côté pose `25` de
  l'autre ; à 25 ou plus, rien. Jamais par-dessus un score saisi, jamais sur le set
  en cours, jamais au `−` / `+`. Voir [Le score d'un set](#le-score-dun-set).
- **Les calculs, recalculés à part.** 47 173 valeurs affichées — sept périmètres,
  trois sous-équipes, trois postes, huit éléments, quatre modes — ont été refaites
  depuis les relevés bruts. Totaux, efficacités, parts, points et fautes tombaient
  juste. Cinq erreurs, toutes corrigées :
  - les **moyennes d'une sous-équipe ou d'un poste** (`/ match`, `/ set`, et les
    rythmes de l'évolution) se divisaient par les matchs de **toute** l'équipe : un
    amical joué par la seule équipe A comptait au dénominateur de la B (5,0 aces par
    match affichés pour 6,7 réels). Elles se divisent par les matchs et les sets où
    l'une des leurs a un geste ; un set tout juste ouvert, encore vide, ne compte plus ;
  - le **set en cours comptait comme gagné** : à 25–22 puis 8–6, le match se lisait
    « sets 2–0 », le set « gagné », sa fenêtre « Set gagné ». Il est en cours ;
  - **« les 3 derniers matchs »** du tableau détaillé suivaient l'ordre de saisie,
    pas la date du match ;
  - le **total « ÷ par match »** de ce tableau additionnait les moyennes de chaque
    athlète au lieu de diviser le total par les matchs ;
  - une efficacité de −1 sur 300 s'écrivait **« -0.00 »**.
- **L'affichage de la saisie**, écran par écran, à 320, 375, 768 et 1024 px : à
  320 px, `🏁 Terminer` était rogné des deux côtés (83 px pour 88 de texte, 5 de moins
  en consultation), « Couverture » coupé en « Couvert… », et la légende d'une tuile
  en « 4 matchs ter… » ; sur tablette, les compteurs d'une famille de trois faisaient
  180 px et ceux d'une famille de quatre 162 — les colonnes ne tombaient plus l'une
  sous l'autre. Toutes les familles suivent la même grille.

### v7.19 — les Objectifs refaits, tout se replie, et chaque fenêtre de saisie passée au crible

Nouvelles suites : `tests/objectifs-ecran.js` (dix-huit contrôles) et `tests/replis.js`
(onze contrôles), toutes deux entièrement en échec sur la v7.18. `tests/objectifs.js`
décrit désormais une cible qui ne bouge que sur décision.

- **Les Objectifs, refaits.** Une fenêtre de création qui montre tout avant de créer
  (pour qui, `Tout` / `Compétition` / `Entraînement`, chaque famille avec le niveau
  d'aujourd'hui, le départ et une cible ajustable au centième, l'échéance, la
  consigne), et qui ramène à la fiche de l'athlète. Le départ est **son** niveau, pas
  la médiane de l'équipe ; un objectif d'équipe part du niveau de l'équipe et ne naît
  plus « Atteint ». La cible ne bouge plus d'elle-même : `⬆ Viser`, `↘ Réajuster` et
  `✏️ Modifier` la changent sur décision. Un recul n'est plus dit « Régression »
  avant d'être confirmé. Les compteurs (en-tête, bandeau, tuile, récap) disent l'état
  d'aujourd'hui. La carte : départ, aujourd'hui, cible, piste, courbe, et pourquoi.
  `Clore`, `Rouvrir`, `Supprimer`. Une valeur provisoire au lieu de « Pas de mesure »,
  et le nombre de relevés qui manquent. Jetons par objectif dans la liste, filtre
  par famille, `‹ ›` d'une athlète à l'autre.
- **Tout groupe d'en-tête se replie.** Le titre de l'écran replie les barres du haut
  (contexte, en-tête de partie, rangées de choix, bande des sets, terrain), comme
  `▾ Replier` replie celles du bas. Chaque titre de section, chaque famille de la
  saisie rapide, chaque en-tête de carte porte son chevron. Les choix sont retenus.
- **Toutes les fenêtres de saisie passées au crible**, à 320, 375, 768 et 1024 px :
  les menus de poste, de taille et d'ordre passent à 16 px (Safari iOS zoomait à
  chaque toucher) ; les pieds de fenêtre passent à la ligne au lieu de couper
  `Supprimer` ; la formule de score ne déborde plus de 229 px ; un titre de fenêtre
  va sur deux lignes avant d'être coupé ; un choix segmenté aussi (`Plus haut = mieux`) ;
  six onglets d'administration se lisent en entier ; la décision de sélection, la
  composition de l'équipe et « Nommer un administrateur » tiennent à 320 px ; les
  familles de la saisie rapide se centrent avec leur titre sur tablette ; chaque
  champ porte un nom pour les lecteurs d'écran.

### v7.18 — l'évolution aussi maniable que le tableau, et le même soin partout

Nouvelle suite : `tests/lecture.js` (dix-sept contrôles, tous en échec sur la v7.17).

- **L'évolution se règle comme le tableau.** L'indicateur se choisit en pastilles —
  les mêmes familles, dans le même ordre que l'élément du tableau, et les deux restent
  d'accord quand on passe de l'un à l'autre ; le pas et le poste partagent une rangée.
  La matrice se trie par étape, par tendance ou par nom (l'équipe reste en tête), porte
  le volume sous chaque efficacité, replie les athlètes sans valeur (`+ 2 athlètes sans
  valeur en attaque` les rappelle), et la fiche suit l'ordre lu. La courbe se replie.
- **Matchs et Entraînements** ont tout ce qu'ont les Tournois ; un entraînement se dit
  en séances (`Par séance`, `E1`, `ⓘ La séance`, `🗑️ Supprimer la séance`), et un amical
  ne redit plus son adversaire (« Amical contre Magog · Magog »).
- **Le Récap global, refait sur le modèle des parties.** Son bilan ne compte plus un
  match en cours ; chaque partie y a ses chiffres-clés (`Bilan V–D–N`, sets, points) et
  sa porte ; la saison — ou une seule nature — se lit au même tableau, avec l'évolution,
  les éléments, les valeurs, le poste, le tri, l'export et les fiches. Sa fiche d'athlète
  a des jauges au lieu de « trop peu », ses points et fautes, ses chiffres par partie, son
  évolution, et `‹ ›`. Sur tablette, la saison se lit à droite. L'ancien tableau détaillé
  s'ouvre par `🗂 Détaillé`.

### v7.17 — l'évolution, d'un set, d'un match, d'un tournoi à l'autre

Nouvelle suite : `tests/evolution.js` (vingt contrôles, tous en échec sur la v7.16).

- **`📈 Évolution`**, à côté du tableau, dans chaque partie et à chaque niveau, et dans
  le `📊` de la feuille : la courbe de l'équipe, puis une matrice — une ligne par
  athlète, une colonne par étape, sa tendance au bout.
- **Le pas** : `Par tournoi`, `Par match`, `Par set` — dans l'ordre où ils ont été joués.
- **L'indicateur** : l'efficacité en attaque, réception, service, passe, bloc ou
  défense, ou un rythme rapporté au set joué — points directs, fautes directes,
  gestes.
- **La tendance** est la pente sur toutes les étapes, pas l'écart entre deux points
  pris au hasard ; « stable » en deçà de 0,10 d'efficacité ou de 15 % d'un rythme. Une
  efficacité sur moins de trois gestes se montre, pâle, mais n'y entre pas.
- **La fiche** d'une athlète s'ouvre sur son évolution, l'équipe tracée en référence,
  chaque étape avec son écart à la précédente ; la meilleure et la plus faible sont
  nommées. Export CSV de la matrice.

### v7.16 — annuler, supprimer, et un match qui commence vide

Nouvelle suite : `tests/annuler.js`, dont douze contrôles sur treize échouent sur la
v7.15.1.

- **Un match commence vide.** Deux causes reproduites : `📊` s'ouvrait sur le niveau
  « Tournoi » retenu du match précédent — un nouveau match semblait porter les gestes
  de toute la journée —, et une saisie d'avant la mise à jour, jamais enregistrée, était
  versée d'office dans le premier match ouvert. `📊` s'ouvre désormais sur le set qu'on
  relève, et la saisie d'avant n'entre que si on coche « Reprendre » ; sinon elle
  attend, ou s'efface (`Effacer cette saisie d'avant`).
- **Annuler pendant la saisie.** Le bouton `Match · N gestes ⋯`, au bout de la bande des
  sets, ouvre le match : ses infos, `Annuler le set 3` (un set ouvert de trop : on
  revient au set d'avant), `Annuler ce match`. `🏁 Terminer` propose aussi d'annuler un
  match commencé pour rien.
- **Supprimer après la saisie**, d'un geste visible sur chaque page : `🗑️ Supprimer ce
  set`, `🗑️ Supprimer ce match`, `🗑️ Supprimer le tournoi` (tous ses matchs). Chaque
  geste dit ce qu'il emporte ; une rencontre vidée de son dernier match part avec lui.
- **`Annuler` dans le bandeau rend tout**, compteurs et scores compris. La confirmation
  ne met plus deux « Annuler » côte à côte : `Garder le match` · `Annuler le match`.

### v7.15.1 — le bloc solo est un point

Les **points directs** (`Pts` dans « Tout », la fiche, les chiffres-clés d'un set)
comptent désormais les blocs **Solo** avec les aces, les attaques gagnantes et les
blocs gagnants. Les blocs **Aide** n'y entrent pas.

### v7.15 — la consultation des stats, auditée et complétée

Un audit mesuré de tout ce qui se lit dans les tournois et les matchs, à
375 × 667 et à 1024 × 768 (détail : `AUDIT.md`, « Audit v7.15 »). Nouvelle suite :
`tests/consultation.js`, dont vingt-deux contrôles sur vingt-quatre échouent sur la
v7.14.

- **Le tableau se lit en le faisant défiler** : l'en-tête et les noms restent en
  place ; trier une colonne de droite ne ramène plus le tableau à gauche ; la
  famille choisie ne sort plus de l'écran.
- **Il est complet** : tri par numéro ou par nom, filtre de poste, valeurs en total,
  `/ match`, `/ set` (par ce que chacune a joué) ou `%`, points et fautes directs,
  export `📤 CSV`. Les athlètes sans geste dans l'élément lu sont repliées ; les
  habiletés ne prétendent plus à une efficacité de +1.00.
- **Des chiffres-clés qui disent ce qu'ils comptent** : `Bilan V–D–N`, sets, points
  et écart, efficacités d'attaque, de réception et de service. Les listes disent les
  nuls ; le fil d'un set dit son tournoi et son match.
- **Une fiche à lire** : jauges centrées sur zéro, répartition d'une famille,
  détail par set ou par match avec l'issue, match non joué signalé, `‹ ›` d'une
  athlète à l'autre.
- **Tablette en paysage** : la liste à gauche, le tableau à droite. Des en-têtes de
  44 px, atteignables au clavier.

### v7.14 — la feuille de match : saisir, consulter et corriger un tournoi

La saisie des statistiques de tournoi, refaite de bout en bout. Nouvelle suite :
`tests/feuille.js`.

- **Le relevé s'écrit dans le match.** `✏️ Relever` ouvre **Nouveau relevé** —
  nature, tournoi (le tournoi du jour, ou celui dont un match est en cours, proposé
  d'emblée), adversaire de ce match — puis la **feuille** : en tête le match, son
  tournoi et l'adversaire. Avant, on relevait « en l'air » et ce n'est qu'à
  l'enregistrement qu'on disait à quel tournoi, quel adversaire et quel score tout
  cela appartenait.
- **Chaque set porte ses compteurs.** La bande des sets dit où l'on relève ; on
  revient corriger le set 1 pendant le set 3 d'un toucher, et le total du match
  reste la somme des sets, par construction. `⏭` demande le score du set qui se clôt
  (champs ou `−` / `+`, point par point). Fini les bornes cumulatives.
- **📊 Stats, en tout temps.** Sans quitter la feuille : le set, le match ou tout le
  tournoi ; l'équipe et chaque athlète ; un élément de stat (service, réception,
  passe, attaque, bloc, défense, habiletés) ou tous compilés. Une ligne ouvre la
  fiche de l'athlète — ou de l'équipe — détaillée par set ou par match.
- **Les parties de rencontres se lisent au même tableau.** Plus de bascule Équipe /
  Athlètes : à chaque niveau, l'équipe en tête, ses athlètes dessous, filtrables par
  élément et triables par colonne ; chaque ligne détaillée un niveau plus bas.
- **Tout se modifie après coup.** `✏️ Corriger` rouvre la feuille du match lui-même
  — l'ancien `Charger` recopiait le match dans la saisie et faisait un **doublon** à
  l'enregistrement. Un set se vide, se supprime, change de score ; `ⓘ Match et scores`
  change nom, adversaire, date, scores, et déplace un match rangé dans la mauvaise
  rencontre ; `🗑️ Supprimer ce match` y est aussi. Chaque geste s'annule.
- **Un tournoi s'enchaîne** : `🏁 Terminer → ➕ Match suivant` ouvre le match suivant
  du même tournoi. Un match **en cours** compte dans les cumuls mais pas au bilan,
  survit au rechargement, et la tuile du tableau de bord propose de le reprendre.
- **Rien ne se perd** : une saisie commencée avant la mise à jour est reprise, sets
  compris, dans le premier match qu'on ouvre.
- **Corrigé en passant** : supprimer la fiche d'une athlète retirait ses lignes du
  total d'un match mais pas de ses sets — la somme des sets ne valait plus le total.

### v7.13 — le chrono se replie, se regroupe, et se manie au pouce

- **Préparer** : une ligne par exercice, ses réglages ouverts dessous d'un toucher ;
  les groupes se replient (et le restent), `Tout replier` / `Tout déplier`. Les
  durées se règlent par `−` / `+`, par durées toutes faites, ou en minutes et
  secondes au pavé numérique : le « : » qui manquait au pavé de l'iPad empêchait de
  taper `0:45`. `▶ Lancer la séance` depuis la préparation.
- **Chrono** : le déroulé suit l'arbre de la séance — blocs repliables, celui en cours
  ouvert avec son tour, une pastille par passage, durées réelles et pauses prises.
- **Partout** : onglets en bas sur téléphone, durées notées `7′30″` pour ne plus les
  lire comme des heures, un message qui ne recouvre plus le bouton visé, export et
  import rangés à part. Chrono 1.2.0.

### v7.12.2 — le logo des Wonders au cadran du chrono

L'icône du chrono porte désormais le logo du club : les ailes, le ballon et
« Wonders » occupent le cadran du chronomètre, l'arc ambre du temps court sur la
lunette. Le logo est lu dans `icon.png`, celui de WonderStats, pour qu'il n'en
existe qu'un. Chrono 1.1.1. Une icône déjà sur l'écran d'accueil d'un iPhone ou
d'un iPad ne change pas d'elle-même : il faut retirer l'application et la
réinstaller, après avoir exporté ses séances.

### v7.12.1 — le chrono s'installe sous son propre logo

Le chrono s'installait avec le logo de WonderStats : deux icônes identiques sur
l'écran d'accueil. Il a désormais le sien (`chrono-icon-*.png`, source
`chrono-icon.svg`), en 192 et 512 px, en version maskable pour Android et en 180 px
opaque pour iOS, repris en tête de page. Son manifeste limite sa portée à
`chrono.html` : il ne revendique plus les pages de WonderStats. Un bouton
`📲 Installer` reprend l'invitation de Chrome et d'Android ; sur iPhone et iPad, il
mène au mode d'emploi de Safari. Chrono 1.1.0.

### v7.12 — le chrono d'entraînement

Une nouvelle page, `chrono.html` : définir des exercices et sous-exercices, une heure
de début, des durées, des répétitions et des pauses, puis chronométrer la séance. La
fin de chaque exercice du dernier niveau sonne jusqu'au geste de l'entraîneur·e, la
pause qui suit part seule, l'exercice suivant attend le signal. Pensée pour iPhone,
iPad et Android : sonneries programmées sur l'horloge audio, mode silencieux franchi
sur iOS, écran maintenu allumé, reprise après rechargement. Service worker : la page
est dans la coquille. Nouvelle suite : `tests/chrono.js`.

### v7.11.1 — le numéro, sans préfixe

Deux athlètes de sous-équipes différentes qui portaient le même numéro s'affichaient
« A·7 » et « B·7 » dans les listes de l'équipe — rencontres, récap, objectifs,
physique et sa séance de tests, maillots —, les autres simplement « 7 ». Certaines
athlètes avaient donc un numéro préfixé, et ce numéro n'était celui de personne.
Chacune s'affiche désormais avec le numéro qu'elle porte ; le nom, sur la même
ligne, distingue les deux 7, comme dans la saisie.

### v7.11 — la saisie, revue de bout en bout

Une revue complète du workflow de saisie des statistiques, sur le plus petit
téléphone visé (375 × 667). Nouvelle suite : `tests/saisie.js`.

- **La place des compteurs.** Il en restait 102 px — une seule famille de gestes,
  parfois une demie. La saisie n'a plus la barre de contexte (l'équipe et la
  saison passent sous le titre), le terrain devient une puce de la rangée des
  groupes, le filtre de poste vit dans son panneau : deux familles entières
  tiennent à l'écran, trois barres repliées.
- **La bande d'athlètes** coupait sa troisième rangée à mi-hauteur et tronquait
  les noms (« Sofia … ») : des rangées entières, le prénom, une ombre quand il y a
  la suite, et une pastille qui compte les gestes déjà relevés. L'athlète choisie
  se voit de loin.
- **Blessées et parties** étaient comptées dans « Toutes » et dans le terrain
  sans paraître dans la bande ; retirer une athlète du terrain les y faisait
  entrer d'un coup, une sous-équipe aussi. Retirer la dernière remettait toute
  l'équipe sur le terrain.
- **Le « − »** était un tiret gris de 22 px en grille : un vrai bouton, grisé à
  zéro, avec un nom accessible — le `+` aussi.
- **Enregistrer** : les scores de sets prenaient une rangée chacun, sans dire
  lequel était « nous » ; un set laissé vide au milieu décalait les suivants et la
  ventilation, un set à moitié rempli était jeté en silence ; le bouton était à
  aller chercher sous huit champs. Le nom du match n'est plus demandé deux fois
  pour un amical, un tournoi numérote son premier match, l'écart entre scores et
  sets bornés est annoncé, et `Voir` mène au match enregistré.
- **Le bandeau** tenait sur la moitié de l'écran — trois lignes pour « Set 1
  clos » — et recouvrait la barre d'enregistrement ; il monte en haut quand une
  fenêtre est ouverte. Les boutons d'une fenêtre restent visibles en bas pendant
  qu'on fait défiler.
- **Ailleurs dans le parcours** : Relever depuis les Matchs filtrés sur
  « Championnat » relevait un amical ; la grille sur tablette en paysage s'ouvrait
  sur un panneau vide ; le titre de la grille du sélectionneur s'écrasait sur
  quatre lignes ; « 0 match relevée », « 1 gestes », « ce match sera ventilée »,
  « tournoi de laval » en minuscules, une séance appelée « ce match », un chemin
  « Récap → Rencontres » qui n'existe plus, et « joueuse » là où tout le reste dit
  « athlète ».

### v7.10.1 — des tests qui disent vrai

Aucun changement visible dans l'application. Cinq suites échouaient (`roles`,
`gate`, `parcours`, `config`, et `sync` par intermittence) pour une seule raison :
le service worker. Une fois la page rechargée sous son contrôle, ses requêtes —
la racine de confiance, le relais — échappaient aux simulations des tests et
partaient vers le vrai serveur. Les suites bloquent désormais le service worker
par un point unique, `smoke.js` interdit d'y déroger, et une nouvelle suite,
`hors-ligne.js`, le teste pour de vrai : installation, cache à la version de
l'application, racine de confiance lue du réseau d'abord, ouverture hors ligne.

### v7.10 — deux numéros : la sélection et le maillot

Le numéro de sélection (chasuble des tryouts, unique dans l'équipe, le seul que
voient les sélectionneurs) et le numéro de maillot (floqué, unique dans la
sous-équipe) sont désormais distincts. `🔢 Numérotation` a deux modes, la fiche
porte les deux champs, et tout ce qui parle de l'équipe — saisie, rencontres,
objectifs, récap, physique, maillots — parle en numéro de maillot. Une athlète
déjà dans l'équipe garde son numéro actuel comme numéro de maillot.

### v7.9 — le terrain : par sous-équipe, et de la place

- **Partie Entraînements** : le gros « ✏️ Relever » de l'état vide — le seul
  bouton visible d'une partie encore vide — ne faisait rien (un clone sans
  gestionnaire). Réparé, dans les trois parties de rencontres. La saisie a un vrai
  retour `‹`, dit la nature relevée, et un entraînement s'enregistre comme une
  **séance** : ni adversaire, ni résultat, et un nom par défaut au lieu du refus
  « Nommez la rencontre ». Une explication qui porte un bouton ne se replie plus
  sur lui.
- **Par sous-équipe, partout** : rencontres, récap, objectifs, physique, maillots
  et saisie lisent la même sous-équipe choisie.
- **Barres du bas repliables**, retenues d'une ouverture à l'autre.
- **Séance de tests physiques** : en-tête collant, six athlètes visibles au lieu
  de deux sur un 667 px, enchaînement des stations au clavier.
- **Maillots par athlète** : tailles, puis production à son numéro et à sa
  taille, commande à copier, remise et retour.

### v7.2 — le filet de sécurité, et trois promesses tenues

Les versions précédentes ont construit ce que l'application **fait**. Celle-ci
regarde ce qu'elle promet de **ne pas perdre** — et c'est là qu'étaient les
défauts les plus coûteux : tous silencieux, tous découverts après coup.

**Restaurer une sauvegarde restaure vraiment tout.** L'import n'emportait ni les
clubs ni les affectations de club : les équipes entraient avec l'identifiant de
club de l'appareil d'origine, inconnu ici, et disparaissaient **au rechargement
suivant** — pas à l'import, ce qui rendait la perte invisible sur le moment. Le
remappage des identifiants oubliait par ailleurs tout ce qui est né avec la v7:
convocations, décisions, offres, objectifs, ventilation par set. Et la
normalisation finale était appelée sans que son résultat soit repris — seul des
quatorze appels du fichier à l'oublier. Enfin, une équipe-saison déjà présente
était écartée **sans un mot**, pendant que le message disait « Import terminé » :
elle vous est maintenant nommée.

**« Sauvegardé » veut dire écrit.** Sous coffre — c'est-à-dire toujours —
l'écriture est un chiffrement asynchrone. L'application effaçait le journal de
secours et affichait « Sauvegardé » **avant** que le bloc n'atteigne le disque.
Le bouton « Mettre à jour », lui, rechargeait la page dans la foulée : perte
garantie. Le journal n'est désormais purgé qu'une fois l'écriture confirmée, et
jamais si elle a échoué ; à la fermeture de l'onglet on n'y touche plus du tout
— c'est lui qui survivra, et le démarrage suivant le rejouera.

**Une base illisible n'est plus écrasée par une base vide.** Une erreur de
lecture donnait un club vide, sans message ; la première bascule d'onglet
écrivait ce vide par-dessus la saison. L'application refuse maintenant d'écrire
ce qu'elle n'a pas su lire.

**L'annulation dit vrai.** Confirmer une offre puis annuler laissait l'athlète
dans l'équipe avec une offre revenue « en attente » : les champs propres à
l'équipe-saison n'étaient pris dans aucun instantané. Le badge de décision
restait sur la valeur annulée jusqu'au rechargement. L'annulation d'une note
d'évaluateur ne faisait rien du tout — elle cherchait les vues dans les saisons,
où il n'y en a pas. Et quatre écrans offraient « Annuler » sur un geste qui
n'empilait rien : le bouton annulait l'opération **précédente**, un compteur de
match ou une décision de sélection.

**Trois choses que le code savait faire et que l'écran n'offrait pas.**
`⚙️ Réglages → 🔒 Sécurité` verrouille l'appareil sur-le-champ — pour l'iPad du
club qu'on laisse au bord du terrain — et permet enfin de **changer la phrase de
passe** : choisie à la hâte le premier jour, elle ne pouvait plus jamais l'être.
`💾 Données` porte la **sauvegarde complète** et sa restauration, jusqu'ici
réservées au rôle administrateur alors que ce guide les donnait comme un geste
d'entraîneur. Et **ventiler un match après coup** existe : l'application écrivait
« Vous pourrez le ventiler plus tard », puis n'offrait aucun geste. On reporte
désormais sa feuille de match compteur par compteur, dans un tableau où le reste
se déduit tout seul — rien ne s'additionne, on **déplace** ce qui est déjà
compté, et le total du match ne peut pas bouger.

**Lisible au soleil, touchable avec des gants.** Un audit mesuré au pixel
sur quarante et un écrans a trouvé du blanc sur ambre à **2,15:1** là où
il en faut 4,5 — la pilule de vue active, illisible sous une visière — et
quatre des sept couleurs de famille employées comme encre sur fond
sombre, entre 3,45 et 4,15. Elles ont désormais une encre distincte de
leur teinte. Côté doigts : le « − » qui corrige un compteur mal tapé
faisait **23 × 20 pixels**, à 2 px du « +1 » et à **11 px du « +1 » de
l'athlète suivante** — une visée basse s'inscrivait chez la mauvaise
joueuse, sans un mot. Le crayon d'une sous-équipe faisait 19 × 14 px,
collé à son libellé. Le filtre de poste offrait six cibles de 25 à 43 px
séparées de 3. Tout cela respecte maintenant le plancher de 44 px que
l'application s'était donné — le dessin n'a pas grossi, c'est la zone de
toucher qui s'est étendue.

**Et ce que l'application ne disait pas à voix haute.** Dix-neuf champs
de formulaire sur vingt et un n'avaient aucun nom lisible par une
synthèse vocale. Les fenêtres ne retenaient pas le focus : au clavier
d'un iPad, on finissait par piloter l'écran resté derrière le voile, sans
le voir. La barre « Terrain » — le premier geste de chaque match —
n'était pas atteignable au clavier. Et l'issue d'un match ne tenait qu'à
la couleur de son score.

**L'écran rendu au contenu.** Mesuré sur un téléphone de 375 × 667 :
l'écran Sélection consacrait **628 pixels sur 667** à ses propres barres —
94 % de la hauteur — et il restait de quoi afficher une ligne de liste.
La barre de recherche, les filtres, les tris et le compteur occupaient
quatre rangées à eux seuls ; deux barres de contexte redisaient ce que
l'en-tête affichait déjà ; le récapitulatif empilait cinq rangées de
réglages au-dessus de son tableau. Tout cela tient maintenant sur une
ligne chacun, et les filtres comme les tris s'ouvrent dans une feuille —
où **chaque option porte son chiffre** : combien d'athlètes elle laissera
passer, compte tenu de tout le reste. Une option qui n'en laisserait
aucune est grisée plutôt que de promettre une liste vide. Selon les
écrans, le contenu gagne de 30 à 47 % de hauteur.

**Une saison entière tient de nouveau sur l'appareil.** C'est le défaut
le plus lourd, et il ne se voyait qu'à l'échelle réelle : deux équipes,
soixante-dix athlètes, deux cent soixante relevés font 5 Mo de données —
et plus de 13 Mo une fois chiffrées et encodées, là où un navigateur en
accorde 5. L'écriture échouait, et **la saison disparaissait au
rechargement suivant**. Le coffre bascule désormais sur une autre réserve
du navigateur dès que la première refuse ; tant qu'elle suffit, rien ne
change. Et l'avertissement « l'espace se remplit » mesurait ce qui est
déjà sur le disque — il se taisait donc au moment précis où l'écriture ne
passait plus.

**Ce que les objectifs disaient de travers.** Un recul était déclaré pour une
athlète parfaitement stable, au seul motif qu'elle est sous la médiane de son
équipe : la médiane sert à fixer la cible, elle ne peut pas servir de référence
de recul. Celle-ci est désormais la première mesure réelle de l'athlète. Une
correction de relevé à volume égal — un kill requalifié en erreur — ne
déclenchait aucun recalcul. Une seule attaque « Réussie » sur toute la saison
désarmait le garde-fou de saisie incomplète, et une efficacité trois fois gonflée
repartait piloter la cible. La base d'équipe ignorait le périmètre de l'objectif.
Une catégorie « M15 » ou « Cadettes » retombait sur le barème senior. Et au
service, une équipe déjà à l'équilibre recevait une cible **sous** son niveau :
l'objectif naissait atteint et se redatait indéfiniment.

**Ce que le score disait de travers.** La correction de sévérité était bornée
puis recentrée — donc débordait la borne annoncée — et déplaçait des notes
qu'aucun second évaluateur n'avait vues. Une athlète relevée au compteur mais
jamais notée échappait à l'amortissement et coiffait le classement. Supprimer une
soumission corrective ressuscitait la note que l'évaluateur avait corrigée.
« Je corrige » pouvait annuler la soumission d'une **autre** vue. « Appliquer les
avis » lisait une campagne et écrivait dans une autre. Et le seuil de volume du
score de sélection était de cinq gestes, quand l'application refuse par ailleurs
de parler d'un objectif sous soixante-cinq.

**Sécurité.** Un lien d'invitation ouvert sur une application déjà installée
reconfigurait le relais et l'identité sans un mot — il demande maintenant
confirmation. Une sauvegarde complète exportait le jeton de relais de chacun.
Révoquer un jeton hors ligne affichait un succès et ne faisait rien, tout en
effaçant le seul moyen de réessayer. Jetons et codes de salon venaient de
`Math.random()`. Poser le verrou laissait l'inbox d'un sélectionneur en clair sur
le disque, et « repartir de zéro » laissait le jeton de relais. Côté relais, un
entraîneur pouvait réécrire la nomination de n'importe quel jeton dont il
connaissait la valeur.

**Vitesse.** Sur une saison réelle — quatre mégaoctets — chaque sauvegarde
passait 365 ms à encoder caractère par caractère, et 2,3 secondes sur un vieil
iPad : 77 % du coût, pour trois lignes. Changer d'onglet rechiffrait la base
entière, 473 ms pour enregistrer le nom d'un onglet. Et la bannière qui prévient
que l'espace se remplit mesurait ce qui est **sur le disque** — donc se taisait
précisément quand l'écriture échouait faute de place. Les trois sont corrigés.

**Deux gestes qui referment une fenêtre.** `Échap` ne faisait rien ; le retour
système d'Android **quittait l'application** en pleine saisie de match. Et le
fond d'une fenêtre la fermait au moindre contact — au bord d'un terrain, le pouce
se pose n'importe où, et un formulaire à moitié rempli disparaissait sans un mot.

**Et la remise en attente d'une offre**, à l'unité ou pour vingt athlètes d'un
seul geste : « Archiver » sortait bien une athlète de l'équipe, mais en la disant
*refusée*, ce qu'elle n'est pas quand on veut seulement lui reposer la question.

**Deux onglets ne s'effacent plus l'un l'autre.** Chaque fenêtre tient la
base entière en mémoire et la réécrit en entier dès qu'elle passe en
arrière-plan : il suffisait donc de basculer d'un onglet à l'autre pour que
celui qu'on quitte écrase le travail de celui qu'on rejoint. Une fiche créée
à gauche, un aller-retour, et elle n'existait plus — sans un message, sans
une ligne au journal. Désormais, une fenêtre qui n'a rien modifié se remet
à jour toute seule quand l'autre enregistre ; et si les deux ont du travail
que l'autre n'a pas, aucune n'écrit : l'application le dit à l'écran, avec
les deux issues possibles et ce que chacune coûte. Mieux vaut poser la
question que défaire.

**Les chiffres des filtres disent enfin ce que la liste rendra.** L'option
« Toutes » comptait deux fois les lignes sans valeur — 35 annoncés pour
20 lignes rendues — et les filtres dont la valeur peut manquer n'offraient
aucun moyen d'isoler ces lignes : ils ont maintenant leur « — Sans poste »,
leur « — Aucune ». Dans « Ce qu'on regarde », le chiffre d'une nature
ignorait la période déjà posée.

**Des vagues équilibrées, et les mêmes pour tout le monde.** Une journée
de sélection se déroule en vagues : on ne fait pas passer vingt-huit
athlètes d'un bloc devant un évaluateur. Ces vagues se découpaient vue
par vue, dans l'ordre des dossards — et l'ordre des dossards n'est pas un
hasard : les numéros bas d'un club sont souvent ses anciennes. Mesuré sur
quatorze convoquées de niveaux inégaux, l'écart de niveau moyen entre la
première vague et la dernière valait **2,55 point sur 5**. Ce qu'un
évaluateur voyait d'un groupe n'était pas comparable à ce qu'il voyait de
l'autre, et personne ne le savait.

Les groupes se composent maintenant **une fois pour la campagne**, d'un
geste : on donne le nombre d'athlètes par groupe, et l'application les
répartit en équilibrant. Le même jeu d'essai tombe à **0,17**. Elle
ne choisit pas une source : elle prend **tout ce qu'on sait** de
l'athlète et le mêle. Les **notes** de tous les évaluateurs, toutes
journées confondues, corrigées de la sévérité propre à chacun. Les
**compteurs** de tout ce qui a été relevé — les rencontres de la saison
*et* les soumissions de toutes les campagnes — ramenés à l'échelle 1–5.
Les deux mêlés à la part que le club a fixée, puis amortis selon le
nombre de regards : une athlète vue une fois ne coiffe pas celles que
trois personnes ont jugées. Une journée 2 part donc avec ce qu'on a
appris la veille, et un nouveau jugement s'ajoute au précédent au lieu de
l'effacer. L'écran **dit** sur quoi il s'est appuyé : « Équilibré sur
9 athlètes jugées sur notes ET compteurs et 5 athlètes sur les seuls
compteurs ». Un équilibrage sans repère n'est qu'une répartition, et
mieux vaut l'annoncer que le laisser croire.

**Sur qui ?** Sur deux ensembles réunis : **les retenues dont l'offre
n'est pas refusée** — l'équipe telle qu'elle se constitue — et **les
convoquées de la campagne active** — celles qui postulent ce soir-là. Une
soirée de sélection réunit exactement ces deux populations. Il suffit
d'un des deux titres : une retenue non convoquée à cette journée y est
quand même, une candidate convoquée y est quel que soit son statut. Une
athlète qui a décliné son offre n'en fait plus partie et cesse d'occuper
une place. L'écran dit qui reste dehors, et pourquoi. Chaque campagne
garde ses propres vagues : la journée 2 se recompose sans toucher à
celles de la journée 1.

**Et celles dont on ne sait rien ?** — ni note reçue, ni assez de gestes
relevés pour en tirer une efficacité. Elles sont **nommées**, dossard par
dossard, pas seulement comptées : un chiffre ne se travaille pas, ce
qu'un entraîneur veut savoir c'est lesquelles — pour les placer lui-même,
ou pour aller les faire évaluer en premier. L'équilibrage, lui, les
compte pour une athlète **moyenne** et non pour zéro, et les mêle aux
autres dans l'ordre. Comptées pour rien, elles étaient versées dans les
vagues déjà les plus faibles, qu'on chargeait ensuite de connues faibles :
mesuré sur six connues étagées et six inconnues, l'écart de force espérée
entre vagues valait **1,10** ; en les mêlant, **0,10**.

Ces groupes appartiennent à la campagne, pas à une vue : **toutes les
vues les reçoivent**, réduits à leurs propres athlètes. « Groupe B »
désigne les mêmes athlètes dans le carnet de chaque évaluateur, et le
restera pour une vue créée le lendemain. La composition se retouche à la
main — on choisit un groupe, on touche les dossards — et chaque groupe
affiche sa force moyenne, pour qu'on **voie** l'équilibre au lieu d'avoir
à croire l'application sur parole. Cela se trouve dans 🎯 Sélection →
Vues → « 🧩 Composer des groupes ».

**Filtrer et trier ne sont plus deux voyages.** Une liste réduite à ce
qui reste à trancher est précisément celle qu'on veut ranger — et il
fallait refermer la feuille des filtres, retrouver le bouton de tri, la
rouvrir. Les deux tiennent maintenant dans une seule feuille, « Filtrer
et trier » : on pose un filtre, on choisit un ordre, on sort une fois.
Les deux boutons de la barre restent, parce qu'ils ne disent pas la même
chose — l'un porte le nombre de filtres posés, l'autre le nom de l'ordre
courant — mais ils ouvrent la même feuille.

**Une recherche infructueuse n'était plus un cul-de-sac.** Ni croix pour
l'effacer, ni ligne « 0 sur 20 · Tout effacer », et les écrans vides sur
mesure n'offraient aucune sortie : il fallait vider le champ à la main.
Taper une lettre détruisait au passage le bouton « Tout effacer » du
compteur.

**Le « Annuler » des bandeaux est enfin offert.** Douze actions
destructrices — remise en attente, suppression d'un match, d'une
soumission, retrait d'une convocation, réinitialisation — annonçaient un
bandeau avec son bouton d'annulation, aussitôt détruit par le rafraîchis-
sement qui suivait. Le filet existait et était bien armé ; il n'était
simplement plus atteignable.

**Un dossard ne peut plus être porté deux fois.** L'ajout en lot créait les
doublons que la fiche unique refuse depuis toujours — alors que le numéro
est la seule information transmise aux sélectionneurs. Et supprimer une
fiche ne laisse plus derrière elle une offre qui la désigne.

**Le tableau détaillé a retrouvé sa porte** : athlètes × compteurs, triable,
par match ou cumulé. Plus rien n'y menait — on y accède depuis « Récap
global », et « ← Récap » ramène d'où l'on vient.

---

### v7.1 — une saison entière, jouée puis auditée

Deux équipes, trois sélectionneurs, soixante-dix athlètes, deux sélections
par équipe et huit mois de relevés : `tests/saison-complete.js` joue tout
cela sur une application **déjà en service**, et vérifie que la saison
précédente n'en ressort pas touchée d'un compteur.

Ce que ce parcours a fait sortir, et qu'aucun geste isolé ne montrait :

- **Une soumission ne pouvait pas être corrigée.** Resoumettre ajoutait une
  observation : la note fautive survivait dans la moyenne. L'écran
  promettait pourtant « vous pouvez soumettre à nouveau après correction ».
  L'évaluateur choisit maintenant entre corriger et ajouter, et le test
  compare l'athlète corrigée à un témoin noté à l'identique — écart nul
  exigé.
- **Retenir une athlète déjà dans l'équipe lui refabriquait une offre.**
  Une équipe de douze reconduite à la campagne suivante produisait douze
  offres fantômes à « confirmer » pour des joueuses qui jouaient déjà.
- **La recherche de la base du club reconstruisait l'écran à chaque
  frappe**, donc refermait le clavier entre deux lettres. Elle passe par la
  barre de liste partagée, qui rafraîchit sans reconstruire — et gagne au
  passage les tris et les filtres que les autres listes avaient déjà. Un
  ordre par défaut a été ajouté au composant : soixante-dix fiches dans
  leur ordre de création ne se lisent pas.
- **« Constituer l'équipe » laissait un bouton grisé** pour seule marque
  d'une offre acceptée. Un bouton grisé n'est pas un état : la ligne dit
  maintenant « 🤝 Dans l'équipe », et les offres en attente passent en tête
  — on constitue une équipe de douze en douze gestes d'affilée.
- **La place occupée n'était signalée qu'après l'échec d'une sauvegarde.**
  Elle est désormais affichée en permanence, et un bandeau prévient à 3,5 Mo.

Mesuré sur la saison chargée (50 698 gestes relevés, 158 relevés, deux
équipes) : chaque partie se dessine en **1 à 15 ms**, et aucun écran ne
déborde à 375 px.

**Ce qu'une relecture des tests a encore trouvé.** Trois contrôles
d'objectifs ne prouvaient rien : ils acceptaient l'état « recul à
confirmer » comme un succès, ou se contentaient de vérifier qu'une
fonction renvoie un nombre. Remplacés par une trajectoire déterministe qui
exige l'état exact à chaque étape — silence, progression, atteinte, recul
non confirmé, recul inscrit, recul collectif non imputé. Deux défauts en
sont sortis : le garde-fou d'équipe comparait deux fenêtres qui se
recouvraient presque, donc ne se déclenchait jamais ; et un objectif ne
mesurait par défaut que les matchs, alors qu'une équipe de club fait
cinquante séances pour dix-huit matchs.

Dix-neuf suites, 365 contrôles.

### v7.0 — la saison en six parties

La refonte du profil entraîneur. Cinq onglets et quatorze volets menaient à
vingt-quatre destinations par trente-huit chemins : près d'une destination sur deux
s'atteignait de plusieurs façons, ce qui est la définition de s'y perdre. La
sélection paraissait à trois endroits, les statistiques à deux.

**Navigation.** Trois axes en barre du bas — Saison, Athlètes, Réglages — et un
tableau de bord de six tuiles vivantes sous Saison. La saisie cesse d'être un
onglet pour redevenir l'acte d'une partie (« ✏️ Relever »). Le journal et les
saisons passent aux Réglages. Retaper l'onglet actif ramène à sa racine.

**Sélection par campagne.** Une décision par campagne, là où le statut de saison
n'en portait qu'une : une athlète recallée en journée 1 et retenue à l'extra avait
une seule case pour deux décisions. Chaque campagne porte ses convoquées, son
récap, ses scores, ses vues et ses soumissions. Dans le récap, chaque soumission se
lit **en lecture seule** avant de trancher.

**Offres.** Retenir envoie une offre en attente ; l'équipe se constitue en la
confirmant. Archiver sort de l'effectif sans toucher aux statistiques.

**Statistiques par set.** Les sets sont les différences successives d'instantanés
cumulatifs, donc leur somme vaut le total du match par construction arithmétique —
même après une correction faite une fois le set clos. Les matchs d'avant sont dits
« non ventilés » et comptent à l'identique.

**Objectifs.** Recalculés à chaque relevé, réajustés à l'atteinte comme au recul,
avec leurs marqueurs. Les seuils sortent de la dispersion réelle de l'équipe.

**Récap global.** La compilation des cinq parties, par athlète et pour l'équipe,
sans rien stocker.

**Préparation d'un hébergement serveur.** Une couche `Store` gouverne toutes les
écritures : une collection par future table, un journal d'opérations horodaté et
identifié, des transactions qui restaurent ce qu'elles ont touché si elles
échouent. La sauvegarde devient progressive à deux vitesses — le journal part en
quelques centaines de millisecondes, le bloc chiffré suit — et le journal est
rejoué au démarrage s'il est en avance sur le bloc.

**Corrigé au passage.** `window.confirm` ne s'affiche pas en PWA autonome : il
renvoyait `false` sans rien montrer, donc l'action la plus destructrice de
l'application échouait en silence. Remplacé par une confirmation maison dont le
bouton porte le verbe (défaut B4 de l'audit). Le gris des libellés secondaires
était à 3,75:1 de contraste, sous le seuil AA, partout dans l'application.

**Compatibilité.** Le modèle v7 est strictement additif : aucun champ v6 retiré ni
renommé, migration idempotente qui tourne à chaque chargement. Un export v7 relu
par une v6 perdrait cependant la ventilation par set ; déployez la v7 partout avant
de faire circuler des exports. Dix-huit suites de non-régression le vérifient, dont
cinq neuves.

### v6.3 — les statistiques décident aussi

- **Le score n'est plus une moyenne simple.** Les compteurs relevés en sélection
  pèsent désormais sur la décision : ramenés à une efficacité, situés parmi les
  athlètes de la campagne, mélangés aux notes selon une part réglable. La sévérité
  propre à chaque évaluateur est corrigée, et un score fondé sur un seul regard est
  amorti. Tout se règle dans `Récap → ⭐ Évaluations → ⚖️ Formule`, et
  **`Moyenne simple` rétablit le calcul d'avant en un bouton**.
- **⚠️ Les scores d'une saison existante changent au premier chargement**, puisque la
  formule par défaut fait peser les statistiques à 50 %. Les notes, les avis et les
  statuts, eux, ne bougent pas : seul le chiffre qui ordonne la liste est recalculé.
  Un club qui veut retrouver exactement ses anciens scores passe par `Moyenne simple`.
- **⚠️ Export CSV** — `Récap → ⭐ Évaluations → 📤 Exporter (CSV)` : les colonnes
  `Evaluations` et `Score` deviennent `Saisies · Notes · Avis · Score ·
  Score_criteres · Score_stats · Corr_severite · Corr_fiabilite · Part_stats`, une
  colonne `Dossard_campagne` s'insère après `Numero`, et une colonne `Eff_<famille>`
  avant les compteurs bruts. Relisez par en-tête, jamais par position.
- **Le dossard de sélection survit au maillot.** Les retenues reçoivent leur numéro
  de saison une fois l'équipe formée ; les écrans d'évaluation affichent alors
  `#12 · dossard 1`, sans quoi le classement du tryout montrerait des numéros que
  personne n'a portés ce jour-là et les commentaires des évaluateurs deviendraient
  illisibles.
- **Une vue sans compteur est enfin possible.** Décocher tous les groupes de
  statistiques les réaffichait tous ; la liste vide est désormais respectée, ce qui
  permet la vue de notes seules que décrit un plan de sélection.
- **« 1/2 avis » ne ment plus.** Un coach de drill qui ne relève que des compteurs
  ne comptait pas moins comme un avis exprimé. Saisies, notes et avis sont maintenant
  comptés séparément, et une athlète dont on n'a que des compteurs se lit « — » au
  lieu d'être classée dernière avec un zéro qu'elle n'a pas mérité.
- **« Depuis la sélection »** : la fiche de saison d'une retenue compare l'efficacité
  relevée au tryout à celle du cumul des matchs, famille par famille.
- **Un tournoi se complète enfin le lendemain.** Le rattachement d'un match à une
  rencontre existante n'était proposé que le jour même : un tournoi saisi le
  lendemain se retrouvait éclaté en autant de rencontres que de tours, alors que
  l'application revendique la distinction entre date de jeu et date de saisie. Les
  tournois de la saison sont désormais proposés, avec leur date, et **un match
  rattaché est daté du jour de sa rencontre**, non du jour de la saisie. Passé le
  jour même, « ➕ Nouvelle rencontre » reste le choix par défaut : rattacher est un
  geste voulu, jamais subi.
- **Un évaluateur ne compte qu'une voix.** Quand la même personne revoit une athlète
  dans la même campagne — deux séances de pratique — son second avis remplace le
  premier au lieu de s'y ajouter. À égalité, le plus récent l'emporte, le badge porte
  un ⚖ et la modale d'application le signale avant d'appliquer. Les notes et les
  compteurs, eux, continuent de s'additionner : ce sont des observations, pas des
  décisions.
- **Tout se fait en lot, dans la liste elle-même.** `☑️ Sélectionner` fait passer
  `🗂️ Base de données` et `📋 Convoquées` en mode sélection : on coche des lignes,
  une barre basse dit ce qu'on peut en faire — `📋 Convoquer`, `📦 Archiver`,
  `↩ Réactiver`, `🗑️ Supprimer` dans la base ; `✕ Retirer de la convocation` dans
  la convocation, avec des raccourcis par statut (`⛔ Non retenue (11)` après un
  tryout). La recherche et le tri restent actifs, et `Tout` ne prend que ce qui est
  affiché. **Les deux modales « en lot » ont disparu avec** : elles demandaient un
  second écran pour choisir dans une liste qu'on avait déjà sous les yeux.
- **Ce qu'un geste emporte est annoncé avant d'agir**, dans la barre à chaque coche
  puis dans la confirmation : retenues qui sortent de l'effectif, athlètes ayant
  déjà joué, compteurs en cours de saisie, vues déjà distribuées, fiches avec un
  historique. Le journal garde une ligne par geste, avec les noms, sous la nature
  🗂️ *Fiches* pour la base et 👥 *Convocation* pour la saison.
- **⚠️ Supprimer une fiche efface désormais tout ce que la phrase annonçait** : la
  fiche, ses convocations dans toutes les saisons, **ses lignes de match** et les
  relevés que les évaluateurs ont faits d'elle. Auparavant les lignes de match
  survivaient et le cumul de la saison continuait d'afficher une « Joueuse » sans
  nom que plus rien ne permettait d'identifier. Pour conserver l'historique sans
  encombrer la liste : `📦 Archiver`, qui se défait.
- **`🗑️ Vider la convocation`** reste à un seul bouton, dans `📋 Convoquées` : c'est
  le geste de la liste montée sur la mauvaise saison, il n'y a rien à y choisir.
- **L'invitation part de la vue, et n'ouvre que celle-là.**
  `🔗 Inviter un sélectionneur` sur la carte d'une vue fait tout d'un geste : la
  personne est créée si besoin, affectée à l'équipe, son jeton émis, la vue publiée
  **à son nom**, et le lien rendu à transmettre. Il fallait auparavant quatre écrans
  — créer, affecter, inviter, puis revenir publier en adressant — et trois occasions
  d'oublier le dernier, celui qui restreint justement ce que le relais remet.
  L'isolement est tenu par le relais, pas par l'application : un paquet adressé n'est
  remis qu'à son destinataire, et deux évaluateurs invités sur deux vues ne voient
  jamais celle de l'autre. Une vue publiée **sans** destinataire reste lisible par
  tout sélectionneur invité de l'équipe — l'écran le dit dès qu'un jeton circule.
- **⚠️ L'invitation aboutit enfin, quel que soit le chemin.** Elle échouait de
  quatre façons, toutes finissant sur le même écran — « Je suis le propriétaire »,
  qui n'est pour personne d'autre que lui :
  - **L'application enregistrait avant d'avoir rien chargé.** Un `saveAll()` part à
    chaque fois que l'onglet passe en arrière-plan — sur un téléphone, dès qu'on
    revient à sa messagerie. Un appareil qui n'avait fait qu'ouvrir l'écran d'accueil
    se retrouvait avec une **base vide sur le disque**, et cette base prenait ensuite
    le pas sur le lien : l'invité était accueilli en propriétaire d'un club qui
    n'existait pas. Plus rien ne s'écrit tant que rien n'est chargé, et une
    invitation l'emporte sur une base où il n'y a personne — ce qui rattrape les
    appareils déjà marqués.
  - **Le lien touché sur une application déjà ouverte ne faisait rien.** Une
    application installée ne s'ouvre pas deux fois : le lien ne change que ce qui
    suit le `#`, et rien ne se rechargeait. Ce changement est désormais entendu.
  - **Un lien coupé en route** renvoyait à la fondation ; il le dit maintenant, et
    mène à l'écran où le recoller.
  - **Sans relais, aucun lien ne peut exister.** Le champ vide et le bouton grisé
    laissaient croire à une panne, et « Copier » recopiait le vide. C'est dit, avec
    le bouton qui mène au relais.
  L'écran d'accueil mène désormais par **✉️ J'ai une invitation** quand le système
  est déjà fondé : la carte du propriétaire ne concerne qu'une personne au monde.
- **⚠️ Une invitation de sélectionneur ne peut plus devenir une administration.**
  Le relais répond « Administrateur » à qui arrive le premier dans un salon sans
  propriétaire — et un salon expire au bout de 120 jours d'inactivité. Une
  sélectionneuse rouvrant son lien après coup se retrouvait alors **administratrice,
  renommée « Administrateur », sans son équipe**. Le lien porte désormais le rôle et
  l'équipe pour lesquels le jeton a été émis, et l'appareil qui rejoint **refuse
  toute réponse qui ne correspond pas** : il affiche « votre invitation est de
  sélectionneur, mais le relais vous répond administrateur » et invite à demander un
  nouveau lien. Les liens émis avant cette version n'annoncent rien : réémettez-les.
- **⚠️ Une vue reçue par relais peut enfin être soumise.** Elle ne retenait pas son
  équipe ; la soumission repartait sans, et le relais la refusait — un jeton de
  sélectionneur ne dépose que pour la sienne. L'équipe est maintenant estampillée à
  la réception, et à défaut celle du jeton fait foi, ce qui rattrape les vues déjà
  reçues.
- **Les groupes se composent sur l'écran de saisie, et suivent la vue.**
  `⚙️ Groupes` : `par 7` fait de 28 athlètes **4 groupes de 7** dans l'ordre des
  numéros, ou `+ Groupe` en crée un qu'on nomme (« Passeuses », « 9 h ») et qu'on
  remplit en touchant les numéros — une puce déjà prise affiche son groupe (`#8 · B`),
  et un numéro n'appartient qu'à un seul. On ne voit ensuite que la vague qui passe,
  avec son avancement (`Groupe B 3/7`), et les flèches du panneau restent dans le
  groupe : « athlète 3/7 », pas 3/28.
  L'entraîneur peut les **préparer avant d'inviter** (`🎯 Ouvrir ici` mène au même
  écran) : ils partent alors dans le paquet et l'invité les retrouve sur son appareil.
  Mais ils **restent à qui évalue** : il les recompose à sa guise, ça tient au
  rechargement, et **une republication n'y touche pas** — elle les recadre simplement
  sur les athlètes encore dans la vue. Sans groupes de son côté, ceux qui arrivent
  avec la vue servent de point de départ.
- **La grille de numéros se replie**, et les athlètes déjà évaluées se masquent.
  Repliée, le panneau de saisie a tout l'écran : sur un téléphone, vingt-huit tuiles
  et un formulaire ne tiennent pas ensemble.
- **La saison n'a plus de catégorie.** Le formulaire en proposait une, et la barre
  de contexte l'affichait — mais une saison est l'axe de temps du club, où les U13
  et les U21 jouent ensemble. Le champ appartenait déjà à l'équipe depuis la v3 : il
  disparaît de la saison, et reste dans `👕 Équipes`. Les bases existantes gardent
  la valeur qu'elles portaient ; elle n'est simplement plus lue ni affichée.
- **Une soumission s'emporte avant la corbeille.** Un bouton `📤` sur chaque carte de
  `🎯 Sélection → 📥 Soumissions` l'enregistre dans un fichier que l'import reprend
  telle quelle, scores compris. La confirmation de suppression dit maintenant ce
  qu'elle fait vraiment : **rien ne ramène une soumission supprimée** — ni un nouveau
  relevé, qui ne redemande que ce qui est plus récent, ni une sauvegarde restaurée,
  qui n'écrase pas une équipe-saison déjà là. Elle nomme le seul recours restant :
  demander à l'évaluateur de soumettre à nouveau.
- **Un onglet `🔢 Numérotation`, pour poser vingt-huit dossards d'une traite.**
  On règle la série qu'on a en main (`du 1 au 28`, devinée de l'effectif si on ne dit
  rien), on touche une athlète, on touche un numéro — et **l'écran passe à la
  suivante sans numéro**. La grille montre toute la série d'un coup d'œil : ce qui
  est libre, et ce qui est pris **avec le nom de qui le porte**. Toucher son propre
  numéro le retire ; toucher un numéro pris **échange** les deux dossards, après
  confirmation. Rien n'est jamais attribué d'office — chaque numéro vient d'un doigt
  sur une tuile — et parce que l'échange remplace l'écrasement, **on ne peut pas y
  créer de doublon**.
- **La base se trie par date de naissance, jour compris.** `👥 Joueuses →
  🗂️ Base de données` propose `A → Z` ou `🎂 Plus âgées d'abord`, un second clic
  inversant le sens. Trier, cocher, `📋 Convoquer` : c'est ainsi qu'on compose une
  catégorie. Une fiche qui ne porte que l'année se range avec son année, après
  celles dont on connaît le jour ; celles qui n'ont ni l'une ni l'autre restent en
  fin de liste, dans les deux sens — on ne leur invente ni un jour, ni un âge.
- **La naissance s'écrit `26/10/2011`, ou `2011` quand le jour n'est pas connu.**
  Dans la fiche (`Date de naissance`) comme dans `⚡ Ajout en lot`, où la ligne
  devient `Prénom Nom [naissance] [dossard]` :

  ```
  Rosalie Béland 26/10/2011 1
  Maëva Côté 2010 2
  Anaïs Lavoie 3
  ```

  Rien n'est deviné à la position : la naissance se reconnaît à sa forme, le dossard
  à la sienne — un à trois chiffres en fin de ligne. Quatre chiffres ne peuvent pas
  être un dossard, un dossard ne peut pas être une année. Une date impossible
  (`31/02`) est refusée sur place, et fait refuser le lot entier en nommant la ligne
  fautive plutôt que d'écrire la moitié des fiches. Les bases existantes gardent leur
  année seule ; l'année reste ce qui décide des catégories et ce qui dédoublonne à la
  fusion d'un export.
- **[`GUIDE.md`](GUIDE.md)** — un guide d'utilisation qui suit une sélection puis une
  demi-saison de bout en bout.

### v6.2 — la réception à trois niveaux, le poste proposé

- **Réception** : un troisième compteur, `rec_err` « Erreur », à côté de *En jeu* et
  *Hors sys.* L'ace subi se compte enfin, et la réception s'aligne sur le service et
  l'attaque, qui avaient déjà leurs trois niveaux.
- **⚠️ Export CSV** — `Récap → ⭐ Évaluations → 📤 Exporter (CSV)` : les colonnes de
  statistiques sont engendrées dans l'ordre des compteurs, donc **`rec_err` s'insère
  au milieu du fichier, entre `rec_out` et `pas_att`**, et deux colonnes
  `Poste_propose` · `Poste_votes` s'ajoutent après les avis. Un tableur qui lisait
  ces colonnes **par position** se décale : relisez-les par en-tête, ou refaites le
  gabarit. Les exports et sauvegardes **JSON** ne bougent pas.
- **Poste proposé** : le sélectionneur peut dire « je pense que la 14 est une
  passeuse ». Les votes sont compilés par joueuse et le poste majoritaire s'affiche
  auprès de l'avis. Le poste du roster n'est jamais écrasé.
- **Cibles tactiles** : les boutons de saisie annonçaient 56 px et n'en faisaient que
  37 — `flex:1` annulait leur hauteur. Ils sont revenus à 56 px, et les rangées de
  notes et d'avis du sélectionneur à 46 px, au-dessus du seuil de 44 px.
- Toute sauvegarde ou soumission antérieure se recharge sans changement : la clé
  `rec_err` naît à 0 et le poste proposé à vide.

---

## Développement

Aucun build. Ouvrez `index.html`, ou servez le dossier pour tester le service worker :

```bash
python3 -m http.server 8899
```

Non-régression : voir [`tests/README.md`](tests/README.md).

Les icônes du chrono (`chrono-icon-512.png`, `-192`, `-180`) se tirent de
`chrono-icon.svg`, qui lit le logo du club dans `icon.png` : l'ouvrir servi depuis le
dossier, en faire une capture de 1024 × 1024, puis la réduire aux trois tailles.
