<?php
/**
 * WonderStats — sauvegarde automatique sur votre propre hébergement
 * (OVHcloud, ou tout hébergement qui exécute PHP 7.4 ou plus récent).
 *
 * Ce fichier reçoit le BLOC CHIFFRÉ de l'application — le même que sur
 * l'appareil, AES-GCM 256 — et le garde, avec ses versions précédentes.
 * Il ne voit jamais une donnée lisible : c'est votre phrase de passe qui
 * l'ouvre, et elle ne quitte pas l'appareil.
 *
 * Mise en place, une seule fois :
 *   1. WonderStats : ⚙️ Réglages → 💾 Données → Sauvegarde sur mon
 *      serveur → « Télécharger le fichier serveur ». Le fichier téléchargé
 *      est CELUI-CI, avec l'empreinte de votre clé déjà inscrite plus bas.
 *   2. Déposez-le sur votre hébergement, par exemple dans www/wonderstats/
 *      (espace client OVHcloud → Hébergements → FTP-SSH, ou FileZilla).
 *   3. Collez son adresse dans l'application, testez, enregistrez.
 *
 * Sans l'application, inscrivez vous-même dans CLE_EMPREINTE l'empreinte
 * SHA-256 de votre clé :   printf '%s' 'VOTRE_CLE' | sha256sum
 *
 * Le contrat HTTP est décrit dans server/README.md du dépôt WonderStats,
 * section « Sauvegarde sur votre serveur ».
 */

// L'empreinte SHA-256 de votre clé : 64 caractères hexadécimaux.
// Vide, le fichier refuse toute demande.
const CLE_EMPREINTE = '';

// Où dorment les sauvegardes. Le dossier naît au premier envoi, protégé
// par un .htaccess : rien ne s'y lit depuis le web.
const DOSSIER = __DIR__ . '/wonderstats-donnees';

// Combien de versions précédentes garder.
const HISTORIQUE = 30;

// Taille maximale d'une sauvegarde, en octets.
const TAILLE_MAX = 40 * 1024 * 1024;

// Qui peut appeler ce fichier depuis un navigateur. '*' : toute adresse,
// la clé fait la garde. Pour restreindre : 'https://gelo232.github.io'.
const ORIGINE = '*';

header('Access-Control-Allow-Origin: ' . ORIGINE);
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Max-Age: 86400');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function repondre($code, $corps) {
  http_response_code($code);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode($corps, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}
function echec($code, $message, $plus = array()) {
  repondre($code, array_merge(array('ok' => false, 'erreur' => $message), $plus));
}
function maintenant() { return gmdate('Y-m-d\TH:i:s\Z'); }

$methode = isset($_SERVER['REQUEST_METHOD']) ? $_SERVER['REQUEST_METHOD'] : 'GET';
if ($methode === 'OPTIONS') { http_response_code(204); exit; }

// GET : le fichier est là et répond. Rien sur les données.
if ($methode === 'GET') {
  repondre(200, array('ok' => true, 'service' => 'wonderstats-sauvegarde', 'protocole' => 1,
    'configure' => (bool)preg_match('/^[0-9a-f]{64}$/', CLE_EMPREINTE)));
}
if ($methode !== 'POST') echec(405, 'Méthode non prise en charge');

$annonce = isset($_SERVER['CONTENT_LENGTH']) ? (int)$_SERVER['CONTENT_LENGTH'] : 0;
if ($annonce > TAILLE_MAX + 4096) echec(413, 'Sauvegarde trop volumineuse pour ce serveur', array('code' => 'taille'));
$brut = file_get_contents('php://input');
if ($brut === false || $brut === '') {
  // Un corps vide sur une requête annoncée pleine : la limite de PHP
  // (post_max_size) l'a coupé avant nous.
  if ($annonce > 0) echec(413, 'Sauvegarde trop volumineuse pour ce serveur (post_max_size)', array('code' => 'taille'));
  echec(400, 'Demande vide');
}
if (strlen($brut) > TAILLE_MAX + 4096) echec(413, 'Sauvegarde trop volumineuse pour ce serveur', array('code' => 'taille'));

// La première ligne porte la demande ; le reste, le bloc chiffré tel quel.
$coupe = strpos($brut, "\n");
$tete = ($coupe === false) ? $brut : substr($brut, 0, $coupe);
$bloc = ($coupe === false) ? '' : substr($brut, $coupe + 1);
unset($brut);
$demande = json_decode($tete, true);
if (!is_array($demande)) echec(400, 'Demande illisible');

if (!preg_match('/^[0-9a-f]{64}$/', CLE_EMPREINTE))
  echec(503, "Fichier non configuré : l'empreinte de la clé manque (CLE_EMPREINTE)", array('code' => 'non-configure'));
$cle = (isset($demande['cle']) && is_string($demande['cle'])) ? $demande['cle'] : '';
if ($cle === '' || !hash_equals(CLE_EMPREINTE, hash('sha256', $cle))) {
  usleep(400000);
  echec(401, 'Clé refusée', array('code' => 'cle'));
}

function preparer() {
  if (!is_dir(DOSSIER) && !@mkdir(DOSSIER, 0700, true))
    echec(500, "Impossible de créer le dossier des sauvegardes : l'hébergement refuse l'écriture à côté de ce fichier", array('code' => 'ecriture'));
  if (!is_dir(DOSSIER . '/historique')) @mkdir(DOSSIER . '/historique', 0700, true);
  if (!is_file(DOSSIER . '/.htaccess'))
    @file_put_contents(DOSSIER . '/.htaccess',
      "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n" .
      "<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n");
  if (!is_file(DOSSIER . '/index.html')) @file_put_contents(DOSSIER . '/index.html', '');
}
function lireJson($fichier) {
  if (!is_file($fichier)) return null;
  $v = json_decode((string)file_get_contents($fichier), true);
  return is_array($v) ? $v : null;
}
// Écrire sans jamais laisser un fichier à moitié écrit : un fichier
// temporaire, puis un renommage, qui est atomique.
function ecrireAtomique($fichier, $contenu) {
  $tmp = $fichier . '.tmp';
  if (@file_put_contents($tmp, $contenu) === false || !@rename($tmp, $fichier))
    echec(500, "Écriture impossible sur l'hébergement (espace plein ou droits)", array('code' => 'ecriture'));
}
function verrou($exclusif) {
  preparer();
  $v = @fopen(DOSSIER . '/.verrou', 'c');
  if ($v) flock($v, $exclusif ? LOCK_EX : LOCK_SH);
  return $v;
}

$action = isset($demande['action']) ? $demande['action'] : '';

if ($action === 'etat') {
  $v = verrou(false);
  $etat = lireJson(DOSSIER . '/etat.json');
  $hist = lireJson(DOSSIER . '/historique.json');
  repondre(200, array('ok' => true,
    'version' => $etat ? (int)$etat['version'] : 0,
    'at' => $etat ? $etat['at'] : null,
    'octets' => $etat ? (int)$etat['octets'] : 0,
    'appareil' => $etat ? $etat['appareil'] : '',
    'historique' => $hist ? count($hist) : 0,
    'tailleMax' => TAILLE_MAX));
}

if ($action === 'envoyer') {
  if ($bloc === '') echec(400, 'Aucune sauvegarde dans la demande');
  $lu = json_decode($bloc, true);
  if (!is_array($lu) || !isset($lu['ct']) || !isset($lu['iv']) || !is_string($lu['ct']))
    echec(400, "Ce n'est pas une sauvegarde chiffrée de WonderStats");
  unset($lu);
  $base = isset($demande['base']) ? (int)$demande['base'] : 0;
  $forcer = !empty($demande['forcer']);
  $v = verrou(true);
  $etat = lireJson(DOSSIER . '/etat.json');
  $courante = $etat ? (int)$etat['version'] : 0;
  // Un autre appareil a déposé depuis la dernière fois que celui-ci a
  // lu ou écrit : on n'écrase pas en silence, on le dit.
  if (!$forcer && $courante !== $base)
    echec(409, 'Une sauvegarde plus récente a été déposée depuis un autre appareil', array('code' => 'conflit',
      'version' => $courante, 'at' => $etat ? $etat['at'] : null, 'appareil' => $etat ? $etat['appareil'] : ''));
  // La version qu'on remplace passe à l'historique : rien ne se perd.
  $hist = lireJson(DOSSIER . '/historique.json');
  if (!$hist) $hist = array();
  if ($courante > 0 && is_file(DOSSIER . '/courante.json')) {
    @copy(DOSSIER . '/courante.json', DOSSIER . '/historique/' . $courante . '.json');
    $hist[] = array('version' => $courante, 'at' => $etat['at'], 'octets' => (int)$etat['octets'], 'appareil' => $etat['appareil']);
    while (count($hist) > HISTORIQUE) {
      $vieux = array_shift($hist);
      @unlink(DOSSIER . '/historique/' . (int)$vieux['version'] . '.json');
    }
  }
  ecrireAtomique(DOSSIER . '/courante.json', $bloc);
  $nouvel = array('version' => $courante + 1, 'at' => maintenant(), 'octets' => strlen($bloc),
    'appareil' => substr(isset($demande['appareil']) ? (string)$demande['appareil'] : '', 0, 80),
    'app' => substr(isset($demande['app']) ? (string)$demande['app'] : '', 0, 20));
  ecrireAtomique(DOSSIER . '/historique.json', json_encode($hist, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
  ecrireAtomique(DOSSIER . '/etat.json', json_encode($nouvel, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
  repondre(200, array('ok' => true, 'version' => $nouvel['version'], 'at' => $nouvel['at'], 'octets' => $nouvel['octets']));
}

if ($action === 'lire') {
  $v = verrou(false);
  $etat = lireJson(DOSSIER . '/etat.json');
  if (!$etat) echec(404, 'Aucune sauvegarde sur ce serveur', array('code' => 'vide'));
  $voulue = isset($demande['version']) ? (int)$demande['version'] : 0;
  $meta = $etat;
  $fichier = DOSSIER . '/courante.json';
  if ($voulue && $voulue !== (int)$etat['version']) {
    $meta = null;
    foreach ((lireJson(DOSSIER . '/historique.json') ?: array()) as $h) if ((int)$h['version'] === $voulue) $meta = $h;
    if (!$meta) echec(404, "Cette version n'est plus sur le serveur", array('code' => 'vide'));
    $fichier = DOSSIER . '/historique/' . $voulue . '.json';
  }
  $contenu = is_file($fichier) ? file_get_contents($fichier) : false;
  if ($contenu === false || $contenu === '') echec(500, 'Sauvegarde illisible sur le serveur', array('code' => 'ecriture'));
  http_response_code(200);
  header('Content-Type: application/json; charset=utf-8');
  // Le bloc repart tel qu'il est arrivé : on ne le relit pas pour le réécrire.
  echo '{"ok":true,"version":' . (int)$meta['version'] . ',"at":' . json_encode($meta['at']) .
    ',"octets":' . (int)$meta['octets'] . ',"bloc":' . $contenu . '}';
  exit;
}

if ($action === 'historique') {
  $v = verrou(false);
  $etat = lireJson(DOSSIER . '/etat.json');
  $hist = lireJson(DOSSIER . '/historique.json') ?: array();
  $liste = array();
  if ($etat) $liste[] = array('version' => (int)$etat['version'], 'at' => $etat['at'], 'octets' => (int)$etat['octets'],
    'appareil' => $etat['appareil'], 'courante' => true);
  foreach (array_reverse($hist) as $h) $liste[] = array('version' => (int)$h['version'], 'at' => $h['at'],
    'octets' => (int)$h['octets'], 'appareil' => $h['appareil'], 'courante' => false);
  repondre(200, array('ok' => true, 'versions' => $liste));
}

echec(400, 'Action inconnue — attendu etat, envoyer, lire ou historique');
