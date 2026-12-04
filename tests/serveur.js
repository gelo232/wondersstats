/* Sauvegarde automatique sur votre serveur (OVHcloud, ou tout hébergement PHP).

   Contre le VRAI fichier serveur : celui que l'application remet au
   téléchargement, servi par `php -S`. Rien n'est simulé côté serveur — la
   suite éprouve donc aussi le PHP déposé chez l'utilisateur. Sans `php`
   sur la machine, les contrôles qui le demandent sont sautés, et dits.

   Ce qui compte, et que la suite exige :
     · le fichier remis est celui du dépôt, l'empreinte de la clé inscrite,
       la clé elle-même jamais ;
     · le serveur ne reçoit que du chiffré, et ni la clé ni aucun secret
       d'appareil ne voyagent dans le bloc ;
     · l'envoi part TOUT SEUL : après un moment de calme, et dès que
       l'application passe en arrière-plan ;
     · un autre appareil a déposé entre-temps : l'envoi s'arrête et le dit,
       et l'on choisit — récupérer, ou garder celle-ci ; rien ne se perd,
       le serveur garde ses versions ;
     · une clé refusée, une adresse fausse, un serveur éteint se nomment,
       et le travail reste sur l'appareil jusqu'au prochain essai. */
const {chromium}=require("playwright");
const fs=require("fs");
const os=require("os");
const path=require("path");
const crypto=require("crypto");
const {spawn,spawnSync}=require("child_process");
const {nouveauContexte,sansRacine,franchirGarde,PASS}=require("./gate-helper");
const LOG=process.env.LOG_FILE||"";
const say=(m)=>{console.log(m);if(LOG)try{fs.appendFileSync(LOG,m+"\n")}catch(e){}};
const BASE=process.env.BASE_URL||"http://127.0.0.1:8899";
const EXE=process.env.CHROMIUM_PATH||undefined;
const PHP_PORT=Number(process.env.PHP_PORT||(Number(new URL(BASE).port||8899)+60));
const ERRORS=[];
const RACINE=path.join(__dirname,"..");

(async()=>{
  const b=await chromium.launch(EXE?{executablePath:EXE}:{});
  const ctx=await nouveauContexte(b,{viewport:{width:390,height:844}});
  ctx.setDefaultTimeout(8000);
  await sansRacine(ctx);
  const page=await ctx.newPage();
  page.on("pageerror",e=>ERRORS.push("PAGEERROR: "+e.message));
  page.on("dialog",d=>d.accept());
  let PASSED=0,SAUTES=0;
  const step=async(n,f)=>{try{await f();PASSED++;say("  ✓ "+n)}
    catch(e){say("  ✗ "+n+" → "+e.message);ERRORS.push(n+": "+e.message)}};
  const pause=(ms)=>page.waitForTimeout(ms||200);
  const attendre=async(f,ms,quoi)=>{
    const fin=Date.now()+(ms||8000);
    while(Date.now()<fin){if(await f())return;await page.waitForTimeout(100)}
    throw new Error("délai dépassé : "+(quoi||"condition"));
  };

  await page.goto(BASE+"/index.html");
  await franchirGarde(page,"Coach");
  await page.evaluate(()=>{
    var t=DB.teams[0];switchCtx({role:"coach",teamId:t.id});
    var sq=curSquad();
    [["Léa","Tremblay","7"],["Sofia","Nguyen","12"]].forEach(function(n){
      var p=mkDbPlayer({firstName:n[0],lastName:n[1],birthYear:"2012"});DB.players.push(p);
      var e=mkRosterEntry(p.id,n[2],"OH");e.jerseyNumber=n[2];sq.roster.push(e);sq.playerIds.push(p.id);
    });
    DB=normalizeDB(DB);saveNow();render();
  });
  await pause(300);

  say("\n── Le fichier serveur");
  await step("le fichier remis par l'application est celui du dépôt, mot pour mot",async()=>{
    const app=await page.evaluate(()=>SRV_PHP);
    const depot=fs.readFileSync(path.join(RACINE,"server/ovh/wonderstats-sauvegarde.php"),"utf8");
    if(app!==depot)throw new Error("server/ovh/wonderstats-sauvegarde.php et SRV_PHP divergent");
  });
  await step("il porte l'empreinte de la clé — jamais la clé",async()=>{
    const r=await page.evaluate(async()=>{var cle=nouvelleCleSrv();return {cle:cle,txt:await fichierServeur(cle)}});
    const emp=crypto.createHash("sha256").update(r.cle).digest("hex");
    if(r.cle.length!==32||!/^[A-Za-z2-9]+$/.test(r.cle))throw new Error("clé : "+r.cle);
    if(r.txt.indexOf("const CLE_EMPREINTE = '"+emp+"';")===-1)throw new Error("empreinte absente");
    if(r.txt.indexOf(r.cle)!==-1)throw new Error("la clé figure en clair dans le fichier");
    if(r.txt.split("\n").length!==fs.readFileSync(path.join(RACINE,"server/ovh/wonderstats-sauvegarde.php"),"utf8").split("\n").length)
      throw new Error("le fichier remis n'a pas le même nombre de lignes");
  });

  /* Le serveur : le fichier remis, servi pour de vrai. */
  const php=spawnSync("php",["-v"]).status===0;
  if(!php){
    say("  ⏭ php absent sur cette machine : les contrôles contre le serveur sont sautés");
    await b.close();
    say("\n"+PASSED+" contrôles réussis.");
    if(ERRORS.length){say("❌ "+ERRORS.length+" problème(s) :");ERRORS.forEach(e=>say("   "+e));process.exit(1)}
    say("✅ Aucun problème");process.exit(0);
  }
  const DOSSIER=fs.mkdtempSync(path.join(os.tmpdir(),"ws-serveur-"));
  const URL_SRV="http://127.0.0.1:"+PHP_PORT+"/wonderstats/wonderstats-sauvegarde.php";
  fs.mkdirSync(path.join(DOSSIER,"wonderstats"));
  let serveur=spawn("php",["-S","127.0.0.1:"+PHP_PORT,"-t",DOSSIER],{stdio:"ignore"});
  const eteindre=()=>{try{serveur.kill()}catch(e){}};
  process.on("exit",eteindre);
  await new Promise(r=>setTimeout(r,800));
  const donnees=path.join(DOSSIER,"wonderstats","wonderstats-donnees");
  const etatServeur=()=>{try{return JSON.parse(fs.readFileSync(path.join(donnees,"etat.json"),"utf8"))}catch(e){return null}};
  /* Un autre appareil, qui dépose directement. */
  const deposer=async(cle,base,bloc,forcer)=>{
    const r=await fetch(URL_SRV,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},
      body:JSON.stringify({action:"envoyer",cle:cle,base:base,forcer:!!forcer,appareil:"autre-appareil"})+"\n"+bloc});
    return r.json();
  };
  /* Les délais de l'application, ramenés à l'échelle d'une suite. */
  const accelerer=()=>page.evaluate(()=>{SRV_CALME=400;SRV_MAX=4000;SRV_REPRISES=[400,400,400,400]});
  await accelerer();

  say("\n── Mise en place");
  let CLE="";
  await step("Réglages → Données : l'écran propose la sauvegarde sur mon serveur",async()=>{
    await page.evaluate(()=>{state.tab="settings";state.setPane="data";render()});await pause();
    const t=await page.textContent("#app");
    if(!/Sauvegarde sur mon serveur/.test(t))throw new Error("panneau absent");
    await page.locator(".srv-panel button").filter({hasText:"Configurer"}).click();await pause();
    if(!/Télécharger le fichier serveur/.test(await page.textContent(".modal")))throw new Error("fenêtre de configuration absente");
    CLE=await page.evaluate(()=>state.modalDraft.cle);
    if(!CLE||CLE.length<16)throw new Error("aucune clé proposée");
  });
  await step("le fichier téléchargé, déposé, répond ; « Tester » le dit",async()=>{
    const txt=await page.evaluate(async(c)=>await fichierServeur(c),CLE);
    fs.writeFileSync(path.join(DOSSIER,"wonderstats","wonderstats-sauvegarde.php"),txt);
    await page.fill(".modal input[type=url]",URL_SRV);
    await page.locator(".modal button").filter({hasText:"Tester"}).click();
    await page.waitForSelector(".modal .okbox,.modal .warnbox",{timeout:8000});
    const t=await page.textContent(".modal");
    if(!/Serveur joignable, clé acceptée/.test(t))throw new Error(t.slice(0,300));
    if(!/Aucune sauvegarde encore/.test(t))throw new Error("le test ne dit pas que le serveur est vide");
  });
  await step("enregistrer envoie la première sauvegarde",async()=>{
    await page.click("#modalOk");
    await attendre(()=>!!etatServeur(),8000,"premier envoi");
    const e=etatServeur();
    if(e.version!==1)throw new Error("version "+e.version);
    await attendre(()=>page.evaluate(()=>SECRETS.serveur.version===1&&!SECRETS.serveur.enAttente),4000,"état local");
    const t=await page.textContent("#app");
    if(!/À jour — Dernier envoi/.test(t))throw new Error("l'état ne dit pas « à jour »");
  });

  say("\n── Ce qui part");
  await step("le serveur ne reçoit que du chiffré",async()=>{
    const brut=fs.readFileSync(path.join(donnees,"courante.json"),"utf8");
    if(/Léa|Tremblay|Sofia|roster|playerId/.test(brut))throw new Error("texte lisible sur le serveur");
    const box=JSON.parse(brut);
    if(box.cipher!=="AES-GCM"||!box.ct||!box.iv||!box.kdf)throw new Error("bloc incomplet");
  });
  await step("ni la clé ni aucun secret d'appareil ne voyagent dans le bloc",async()=>{
    const brut=fs.readFileSync(path.join(donnees,"courante.json"),"utf8");
    if(brut.indexOf(CLE)!==-1)throw new Error("la clé figure dans le bloc");
    const sec=await page.evaluate(async(b)=>{var r=await vaultDecrypt(JSON.parse(b),"suite-de-tests-2027");return JSON.stringify(r.data.secrets)},brut);
    if(sec.indexOf(CLE)!==-1||/"serveur":\{/.test(sec))throw new Error("secrets déposés : "+sec);
  });
  await step("le dossier des sauvegardes est fermé au web (.htaccess)",async()=>{
    const ht=fs.readFileSync(path.join(donnees,".htaccess"),"utf8");
    if(!/Require all denied/.test(ht)||!/Deny from all/.test(ht))throw new Error(ht);
  });

  say("\n── Tout seul");
  await step("un changement part tout seul, après un moment de calme",async()=>{
    await page.evaluate(()=>{DB.players[0].notes="Capitaine";saveNow()});
    const enAttente=await page.evaluate(()=>SECRETS.serveur.enAttente);
    if(!enAttente)throw new Error("le changement n'est pas marqué à envoyer");
    await attendre(()=>(etatServeur()||{}).version===2,6000,"envoi automatique");
  });
  await step("passer en arrière-plan envoie sans attendre",async()=>{
    await page.evaluate(()=>{SRV_CALME=600000;SRV_MAX=600000;DB.players[0].notes="Capitaine — libéro";saveNow()});
    await pause(300);
    if((etatServeur()||{}).version!==2)throw new Error("parti avant l'arrière-plan");
    await page.evaluate(()=>{
      Object.defineProperty(document,"visibilityState",{value:"hidden",configurable:true});
      document.dispatchEvent(new Event("visibilitychange"));
      Object.defineProperty(document,"visibilityState",{value:"visible",configurable:true});
    });
    await attendre(()=>(etatServeur()||{}).version===3,6000,"envoi en arrière-plan");
    await accelerer();
  });

  say("\n── Deux appareils");
  let blocAutre="";
  await step("un autre appareil a déposé : l'envoi s'arrête et le dit",async()=>{
    /* Le bloc d'un autre appareil : les mêmes données, une athlète renommée. */
    blocAutre=await page.evaluate(async()=>{
      var avant=DB;DB=clone(DB);DB.players[0].firstName="Léonie";
      var box=await blocAEnvoyer();DB=avant;return JSON.stringify(box);
    });
    const r=await deposer(CLE,3,blocAutre);
    if(!r.ok||r.version!==4)throw new Error(JSON.stringify(r));
    await page.evaluate(()=>{DB.players[1].notes="Passeuse";saveNow()});
    await attendre(()=>page.evaluate(()=>!!SECRETS.serveur.conflit),6000,"conflit détecté");
    if((etatServeur()||{}).version!==4)throw new Error("la version de l'autre appareil a été écrasée");
    await page.evaluate(()=>{state.tab="settings";state.setPane="data";render()});await pause();
    const t=await page.textContent("#app");
    if(!/version plus récente/.test(t)||!/Récupérer celle du serveur/.test(t)||!/Garder celle-ci/.test(t))
      throw new Error("l'écran ne propose pas le choix : "+t.slice(0,200));
    /* Suspendu : aucun envoi ne part tant qu'on n'a pas choisi. */
    await page.evaluate(()=>{DB.players[1].notes="Passeuse — 2";saveNow()});await pause(1200);
    if((etatServeur()||{}).version!==4)throw new Error("un envoi est parti malgré le conflit");
  });
  await step("« Récupérer celle du serveur » rend ses données, et reprend les envois",async()=>{
    await page.locator(".srv-panel button").filter({hasText:"Récupérer celle du serveur"}).click();await pause();
    await page.click("#confirmOk");
    await attendre(()=>page.evaluate(()=>DB.players[0].firstName==="Léonie"),6000,"données récupérées");
    const r=await page.evaluate(()=>({v:SECRETS.serveur.version,c:SECRETS.serveur.conflit,att:SECRETS.serveur.enAttente}));
    if(r.v!==4||r.c||r.att)throw new Error(JSON.stringify(r));
    await page.evaluate(()=>{DB.players[0].notes="Récupérée";saveNow()});
    await attendre(()=>(etatServeur()||{}).version===5,6000,"envoi après récupération");
  });
  await step("« Garder celle-ci » remplace la version du serveur, qui reste dans l'historique",async()=>{
    const r=await deposer(CLE,5,blocAutre);
    if(!r.ok||r.version!==6)throw new Error(JSON.stringify(r));
    await page.evaluate(()=>{DB.players[0].firstName="Léa";saveNow()});
    await attendre(()=>page.evaluate(()=>!!SECRETS.serveur.conflit),6000,"second conflit");
    await page.evaluate(()=>{state.tab="settings";state.setPane="data";render()});await pause();
    await page.locator(".srv-panel button").filter({hasText:"Garder celle-ci"}).click();await pause();
    await page.click("#confirmOk");
    await attendre(()=>(etatServeur()||{}).version===7,6000,"remplacement");
    const sur=await page.evaluate(async()=>{var r=await srvLireVersion(0);var d=await vaultDecryptWithKey(r.box);return d.db.players[0].firstName});
    if(sur!=="Léa")throw new Error("le serveur porte « "+sur+" »");
    if(!fs.existsSync(path.join(donnees,"historique","6.json")))throw new Error("la version remplacée n'est pas dans l'historique");
  });
  await step("une version précédente se reprend, et redevient la courante",async()=>{
    await page.locator(".srv-panel button").filter({hasText:"Versions"}).click();
    await page.waitForSelector(".modal .list-row",{timeout:6000});
    const n=await page.locator(".modal .list-row").count();
    if(n!==7)throw new Error(n+" versions listées, 7 attendues");
    await page.locator(".modal .list-row").filter({hasText:/^6/}).locator("button").click();await pause();
    await page.click("#confirmOk");
    await attendre(()=>page.evaluate(()=>DB.players[0].firstName==="Léonie"),6000,"version 6 reprise");
    await attendre(()=>(etatServeur()||{}).version===8,6000,"version reprise renvoyée");
  });

  say("\n── Ce qui ne va pas se nomme");
  await step("une clé refusée, une adresse fausse : l'écran dit laquelle",async()=>{
    const r=await page.evaluate(async(u)=>{
      var out={};
      try{await srvEtat({url:u,cle:"mauvaise-cle-de-test-0000"})}catch(e){out.cle=e.message}
      try{await srvEtat({url:u.replace("wonderstats-sauvegarde.php","absent.php"),cle:"x"})}catch(e){out.url=e.message}
      return out;
    },URL_SRV);
    if(!/Clé refusée/.test(r.cle||""))throw new Error("clé : "+r.cle);
    if(!/introuvable|page web|pas le fichier de sauvegarde/.test(r.url||""))throw new Error("adresse : "+r.url);
  });
  await step("un serveur éteint : le travail reste, et part au retour",async()=>{
    eteindre();await new Promise(r=>setTimeout(r,500));
    await page.evaluate(()=>{DB.players[1].notes="Hors ligne";saveNow()});
    await attendre(()=>page.evaluate(()=>!!SECRETS.serveur.erreur),6000,"échec noté");
    const r=await page.evaluate(()=>({att:SECRETS.serveur.enAttente,msg:SECRETS.serveur.erreur.message,toast:state.toast||""}));
    if(!r.att||!/injoignable/.test(r.msg))throw new Error(JSON.stringify(r));
    serveur=spawn("php",["-S","127.0.0.1:"+PHP_PORT,"-t",DOSSIER],{stdio:"ignore"});
    await new Promise(r=>setTimeout(r,800));
    await attendre(()=>(etatServeur()||{}).version===9,8000,"envoi au retour du serveur");
    const fin=await page.evaluate(()=>({att:SECRETS.serveur.enAttente,err:SECRETS.serveur.erreur}));
    if(fin.att||fin.err)throw new Error(JSON.stringify(fin));
  });
  await step("la configuration survit au rechargement, chiffrée avec les données",async()=>{
    await page.reload();await franchirGarde(page);await pause(300);
    const r=await page.evaluate(()=>({url:SECRETS.serveur&&SECRETS.serveur.url,v:SECRETS.serveur&&SECRETS.serveur.version}));
    if(r.url!==URL_SRV||r.v!==9)throw new Error(JSON.stringify(r));
    const clair=await page.evaluate(()=>{var o="";for(var i=0;i<localStorage.length;i++){o+=localStorage.getItem(localStorage.key(i))}return o});
    if(clair.indexOf(CLE)!==-1)throw new Error("la clé est lisible dans le stockage de l'appareil");
  });

  say("\n── À l'écran");
  await step("la fenêtre de configuration à 320, 375, 768 et 1024 px : rien ne déborde, 44 px sous le doigt, champs à 16 px",async()=>{
    const pb=[];
    for(const [w,hh] of [[320,568],[375,667],[768,1024],[1024,768]]){
      await page.setViewportSize({width:w,height:hh});
      await page.evaluate(()=>{state.tab="settings";state.setPane="data";render();state.modalDraft=null;openModal("srvconfig")});await pause();
      pb.push(...await page.evaluate((w)=>{
        var out=[];
        document.querySelectorAll(".modal *").forEach(function(el){
          var r=el.getBoundingClientRect(),cs=getComputedStyle(el);
          if(!r.width||cs.display==="none")return;
          if(r.right>innerWidth+1||r.left<-1)out.push(w+" hors écran : "+el.tagName+"."+el.className);
          /* Un champ fait défiler ce qu'on y tape : ce n'est pas une coupe. */
          if(el.scrollWidth>el.clientWidth+1&&cs.overflowX!=="visible"&&!/m-body/.test(el.className)&&el.tagName!=="INPUT")
            out.push(w+" coupé : "+el.className+" « "+el.textContent.slice(0,24)+" »");
          if(el.tagName==="BUTTON"&&r.height<44&&!/m-close/.test(el.className))out.push(w+" cible de "+Math.round(r.height)+" px : "+el.textContent.slice(0,20));
          if((el.tagName==="INPUT"&&el.type!=="checkbox")&&parseFloat(cs.fontSize)<16)out.push(w+" champ à "+cs.fontSize);
          if(el.tagName==="INPUT"&&!el.closest("label")&&!el.getAttribute("aria-label"))out.push(w+" champ sans nom : "+el.type);
        });
        if(document.documentElement.scrollWidth>innerWidth+1)out.push(w+" la page déborde");
        return out.filter(function(x,i){return out.indexOf(x)===i});
      },w));
      await page.evaluate(()=>closeModal());
    }
    await page.setViewportSize({width:390,height:844});
    if(pb.length)throw new Error(pb.slice(0,6).join(" | "));
  });

  eteindre();
  await b.close();
  say("\n"+PASSED+" contrôles réussis.");
  if(ERRORS.length){say("❌ "+ERRORS.length+" problème(s) :");ERRORS.forEach(e=>say("   "+e));process.exit(1)}
  say("✅ Aucun problème");
  process.exit(0);
})();
