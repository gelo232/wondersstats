# Relais de synchronisation

Sans relais, WonderStats fonctionne entièrement hors-ligne et les sélectionneurs
échangent des fichiers `.json` avec l'entraîneur. **Le relais sert uniquement à
ce que chaque sélectionneur travaille sur son propre appareil** : l'entraîneur y
publie ses vues, les sélectionneurs y téléversent leurs soumissions.

Deux implémentations de référence sont fournies. Les deux sont gratuites et ne
demandent pas de carte bancaire — choisissez celle qui correspond à vos habitudes.

| | Cloudflare Worker | Google Apps Script |
|---|---|---|
| Compte requis | Cloudflare | Google |
| Stockage | KV, purge automatique à 120 jours | Deux feuilles : `items` et `grants` |
| Mise en place | ligne de commande (`wrangler`) | tout dans le navigateur |
| Recommandé si | vous êtes à l'aise avec un terminal | vous préférez rester dans Drive |

---

## Option A — Cloudflare Worker

```bash
npm install -g wrangler
wrangler login
wrangler kv namespace create WONDERSTATS   # reportez l'id dans wrangler.toml
wrangler deploy
```

Wrangler affiche une URL du type `https://wonderstats-relais.<votre-compte>.workers.dev`.

## Option B — Google Apps Script

Tout se passe dans le navigateur, avec un compte Google ordinaire. Comptez dix
minutes, une seule fois. L'application contient le même guide : `Relais →
Configurer → M'expliquer pas à pas`.

1. **Google Drive → Nouveau → Google Sheets.** Un classeur vide suffit ; ne le
   remplissez pas, le script créera lui-même les deux feuilles dont il a besoin.
2. Dans ce classeur : **Extensions → Apps Script**. Un éditeur s'ouvre dans un
   nouvel onglet.
3. Effacez tout ce qu'il contient (le `function myFunction() {}` par défaut), puis
   collez le contenu de [`apps-script.gs`](apps-script.gs).
4. **Déployer → Nouveau déploiement**, type **Application Web**.
5. *Exécuter en tant que* : **moi**. *Qui a accès* : **tout le monde**.
   → C'est le réglage sur lequel presque tout le monde se trompe. Laissé sur
   « Moi uniquement », le relais répondra une page de connexion Google au lieu de
   données, et l'application vous le dira en toutes lettres.
6. Google demande d'autoriser le script et affiche *« Google n'a pas validé cette
   application »*. C'est normal : le script est le vôtre, personne ne l'a soumis à
   validation. **Paramètres avancés → Accéder à … (non sécurisé)**.
7. Copiez l'adresse affichée. Elle se termine par **`/exec`**.

### Les deux pièges

- L'adresse doit finir par **`/exec`**, pas par `/dev`. `/dev` n'est accessible
  qu'à vous et échouera chez vos sélectionneurs.
- **À chaque modification du script**, refaites *Déployer → Gérer les déploiements
  → Modifier (crayon) → Version : Nouvelle version → Déployer*. Sans cela, l'ancien
  code continue de tourner et vos changements restent invisibles.

### Diagnostic

L'application teste la connexion et nomme la cause plutôt que d'afficher un code
d'erreur :

| Ce que vous lisez | Ce qu'il faut faire |
|---|---|
| Google demande une connexion | Redéployer avec *Qui a accès : tout le monde* |
| Le relais a renvoyé une page web | L'adresse est incomplète — elle doit finir par `/exec` |
| L'adresse redirige ailleurs | Même cause : vérifier la fin de l'adresse |
| Adresse injoignable | Adresse mal copiée, ou pas de connexion |

---

## Brancher l'application

Dans WonderStats, rôle entraîneur : **🎯 Sélection → Configurer**.

1. Collez l'URL du relais.
2. **🎲 Générer un code** de salon, puis **🔌 Tester**.
3. Enregistrez, puis **🔗 Lien sélectionneur** : envoyez ce lien à chaque
   sélectionneur (SMS, courriel, messagerie). En l'ouvrant sur son téléphone,
   son application se configure seule et se place en mode sélectionneur.

Ensuite : **📡 Publier** une vue côté entraîneur, **📥 Récupérer mes vues** côté
sélectionneur, **📡 Téléverser ma soumission** en retour, et **📥 Relever les
soumissions** côté entraîneur.

---

## Contrat HTTP

Tout autre serveur respectant ce contrat fait l'affaire. **Toute requête porte un
jeton** ; le premier jeton présenté sur un salon vierge en devient propriétaire.

```
GET  {url}?action=ping&room=CODE
GET  {url}?action=whoami&room=CODE&token=T
     → {"ok":true,"grant":{"token":"…","name":"Marie T.","role":"selector",
                            "teamId":"…","teamName":"U15 Wonders"},"isOwner":false}

GET  {url}?action=list&room=CODE&token=T&kind=packet|catalog|submission&since=ISO&teamId=T
     → {"ok":true,"items":[{"id":"…","kind":"packet","teamId":"…","at":"ISO",
                             "to":"…","by":{…},"payload":{…}}]}
     `teamId` (facultatif) restreint la liste à une équipe ; il ne peut
     qu'affiner ce que le jeton autorise. `at` est toujours un ISO 8601 UTC :
     l'application s'en sert comme repère pour ne relire que le nouveau.

POST {url}?action=publish   Content-Type: text/plain;charset=utf-8
     {"room":"CODE","token":"T","kind":"packet","id":"…","teamId":"…",
      "to":"jeton du destinataire (facultatif)","payload":{…}}

POST {url}?action=grant     {"room","token","grant":{token,name,role,teamId,teamName}}
POST {url}?action=revoke    {"room","token","target":"jeton à révoquer"}
```

### Autorisations à faire respecter

| Porteur | publish | list |
|---|---|---|
| propriétaire / `admin` | tout | tout |
| `coach` de T | `packet`, `catalog` sur T | les `submission` de T, et ses propres dépôts |
| `selector` de T | `submission` sur T | les `catalog` de T, et les `packet` non adressés ou qui lui sont adressés |

Trois règles font la valeur du relais — les retirer viderait le dispositif :

1. **un `selector` ne lit jamais un `submission`**, y compris le sien ;
2. un dépôt portant `to` n'est lisible que par le jeton nommé ;
3. le champ `by` est **écrit par le serveur** à partir du jeton présenté, jamais
   repris du corps de la requête.

Autres contraintes : `room` sur `[A-Za-z0-9_-]{4,64}`, `token` sur
`[A-Za-z0-9]{16,64}`, un `id` déjà présent est **remplacé** (republier une vue ne
l'empile pas), erreurs en `{"ok":false,"error":"…"}`, en-tête
`Access-Control-Allow-Origin: *`. Un `coach` ne peut émettre un jeton que sur son
équipe, et jamais un jeton `admin`.

Les corps sont envoyés en `text/plain` à dessein : cela évite la requête
préliminaire CORS qu'Apps Script ne sait pas traiter.

---

## Ce que le relais voit, et ce qu'il ne voit pas

- Une **vue anonyme** (le réglage par défaut) ne contient aucun nom : uniquement
  des identifiants opaques et des numéros de dossard. C'est également ce que
  voit le relais.
- Une **vue nominative**, que l'entraîneur active explicitement pour un bilan de
  fin de saison, contient un nom abrégé par athlète (« Léa T. »).
- Chaque personne reçoit un **jeton personnel**, émis à l'invitation et
  révocable. Le relais ne restitue à chacun que ce qui lui revient : un
  sélectionneur n'accède ni aux soumissions, ni aux vues adressées à ses
  collègues.
- **Un jeton identifie, il n'authentifie pas.** Quiconque obtient un lien
  d'invitation en prend l'identité. Révoquez-le si un appareil est perdu, et
  changez de salon entre deux saisons.
- Les données restent chez **vous** : le relais est déployé sur votre propre
  compte Cloudflare ou Google.

---

# Sauvegarde sur votre serveur

Autre chose que le relais : **la sauvegarde automatique de vos données** sur votre
propre hébergement. Un seul fichier, [`ovh/wonderstats-sauvegarde.php`](ovh/wonderstats-sauvegarde.php),
qui tourne sur tout hébergement exécutant PHP 7.4 ou plus récent — les hébergements
web OVHcloud compris, sans base de données ni réglage.

## Le déposer

Le plus simple : WonderStats le remet prêt à déposer. `⚙️ Réglages → 💾 Données →
☁️ Sauvegarde sur mon serveur → Configurer → ⬇️ Télécharger le fichier serveur`.
Le fichier téléchargé est celui de ce dépôt, mot pour mot, à une ligne près : la
constante `CLE_EMPREINTE` porte l'empreinte SHA-256 de la clé de votre appareil.

1. **Espace client OVHcloud → Web Cloud → Hébergements →** votre hébergement **→
   FTP-SSH** : l'adresse du serveur FTP, l'identifiant, le mot de passe. Ou le
   gestionnaire de fichiers en ligne (« Explorer »).
2. Avec FileZilla (ou l'explorateur), créez un dossier `wonderstats` dans `www`, et
   déposez-y `wonderstats-sauvegarde.php`.
3. Son adresse est alors `https://votre-domaine/wonderstats/wonderstats-sauvegarde.php`.
   Ouverte dans un navigateur, elle répond `{"ok":true,"service":"wonderstats-sauvegarde",…}`.
4. Collez-la dans l'application, `🔌 Tester`, `Enregistrer`.

Le fichier crée à côté de lui un dossier `wonderstats-donnees/`, qu'il ferme au web
(`.htaccess`, Apache 2.2 comme 2.4). Il y garde la sauvegarde courante et ses
**trente versions précédentes** (constante `HISTORIQUE`).

Sans l'application, inscrivez vous-même l'empreinte de votre clé :

```bash
printf '%s' 'VOTRE_CLE' | sha256sum      # → les 64 caractères à mettre dans CLE_EMPREINTE
```

### Si ça ne répond pas

| Ce que l'application dit | Ce qu'il faut faire |
|---|---|
| Clé refusée par le serveur | Le fichier déposé porte l'empreinte d'une autre clé : retéléchargez-le, ou collez la clé d'origine |
| Le fichier déposé n'a pas d'empreinte de clé | C'est le fichier du dépôt, non configuré : déposez celui que remet l'application |
| Le serveur répond, mais pas le fichier de sauvegarde | L'adresse est fausse (dossier, nom du fichier), ou PHP n'est pas actif à cet endroit |
| Le serveur renvoie le texte du fichier au lieu de l'exécuter | PHP n'est pas actif : sur OVHcloud, il l'est d'office sur les hébergements web ; ailleurs, activez-le |
| L'adresse doit commencer par https:// | Une page sécurisée (l'application) ne peut pas écrire vers une adresse http : activez le certificat SSL de l'hébergement (OVHcloud : *Let's Encrypt*, gratuit) |
| Sauvegarde trop volumineuse pour ce serveur | La limite de PHP (`post_max_size`) est trop basse pour votre saison : relevez-la, ou archivez les saisons anciennes |

## Contrat HTTP

Tout autre serveur qui le respecte fait l'affaire.

```
GET  {url}
     → {"ok":true,"service":"wonderstats-sauvegarde","protocole":1,"configure":true}

POST {url}   Content-Type: text/plain;charset=utf-8
     Ligne 1 : la demande, en JSON — toujours avec la clé :
               {"action":"…","cle":"…", …}
     Lignes suivantes (envoyer seulement) : le bloc chiffré, tel quel.

  action "etat"        → {"ok":true,"version":7,"at":"ISO","octets":…,"appareil":"…","historique":6,"tailleMax":…}
  action "envoyer"     {"base":7,"forcer":false,"appareil":"…","app":"7.27.0"} + bloc
                       → {"ok":true,"version":8,"at":"ISO","octets":…}
                       → 409 {"ok":false,"code":"conflit","version":9,"at":"ISO","appareil":"…"}
                          quand la version du serveur n'est pas `base` (sans "forcer")
  action "lire"        {"version":0}   (0 : la courante ; sinon une version de l'historique)
                       → {"ok":true,"version":7,"at":"ISO","octets":…,"bloc":{…}}
  action "historique"  → {"ok":true,"versions":[{"version":8,"at":"ISO","octets":…,"appareil":"…","courante":true},…]}

Erreurs : {"ok":false,"erreur":"…","code":"cle|non-configure|conflit|taille|vide|ecriture"}
          401 clé refusée · 503 fichier non configuré · 409 conflit · 413 trop volumineux
En-tête Access-Control-Allow-Origin sur toutes les réponses (constante ORIGINE).
```

Trois règles en font la valeur :

1. **le serveur ne voit que du chiffré** — il vérifie la forme du bloc (`ct`, `iv`),
   jamais son contenu ; la phrase de passe ne quitte pas l'appareil ;
2. **la clé ne voyage qu'à l'appel** et n'est jamais stockée : le fichier n'en garde
   que l'empreinte, comparée en temps constant (`hash_equals`) ;
3. **une version n'est jamais remplacée sans avoir été vue** : un dépôt sur une `base`
   périmée est refusé (409), et la version remplacée passe à l'historique.

Le corps est en `text/plain` à dessein : pas de requête préliminaire CORS.
