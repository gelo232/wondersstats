/* Plusieurs sous-équipes par athlète, un numéro par sous-équipe, et des
   statistiques bornées aux sous-équipes choisies.

   Demandé : « Une athlète peut faire partie de plusieurs sous-équipes,
   mais ne peut avoir qu'une seule sous-équipe principale ; elle est alors
   remplaçante ou soutien dans les autres. Les numéros de maillot sont
   rattachés aux sous-équipes, et les statistiques affichées sont
   uniquement celles de la ou des sous-équipes sélectionnées. »

   La suite exige :
     · l'appartenance : entrer en remplaçante, changer de rôle, devenir
       principale ailleurs — une seule principale, toujours ;
     · le numéro : un par sous-équipe, unique dans la sienne, montré là où
       on la lit ;
     · le geste : relevé pour la sous-équipe choisie dans la feuille,
       remplaçantes comprises ; un set relevé sous la mauvaise se corrige ;
     · la lecture : une sous-équipe ne lit que SES gestes, ses sets et ses
       points ; plusieurs se combinent ; le tableau de bord, lui, dit
       toute l'équipe ;
     · rien de tout cela ne se perd au rechargement. */
const {chromium}=require("playwright");
const {nouveauContexte,sansRacine,franchirGarde}=require("./gate-helper");
const fs=require("fs");
const LOG=process.env.LOG_FILE||"";
const say=(m)=>{console.log(m);if(LOG)try{fs.appendFileSync(LOG,m+"\n")}catch(e){}};
const BASE=process.env.BASE_URL||"http://127.0.0.1:8899";
const EXE=process.env.CHROMIUM_PATH||undefined;
const ERRORS=[];let PASS=0;

(async()=>{
  const b=await chromium.launch(EXE?{executablePath:EXE}:{});
  const ctx=await nouveauContexte(b,{viewport:{width:390,height:844}});
  ctx.setDefaultTimeout(8000);
  await sansRacine(ctx);
  const page=await ctx.newPage();
  page.on("pageerror",e=>ERRORS.push("PAGEERROR: "+e.message));
  page.on("console",m=>{const t=m.text();if(m.type()==="error"&&!/favicon/.test(t))ERRORS.push("CONSOLE: "+t)});
  page.on("dialog",d=>d.accept());
  const step=async(n,f)=>{try{await f();PASS++;say("  ✓ "+n)}catch(e){say("  ✗ "+n+" → "+e.message);ERRORS.push(n+": "+e.message)}};
  const pause=(ms)=>page.waitForTimeout(ms||180);
  const pid=(f)=>page.evaluate(f=>DB.players.filter(p=>p.firstName===f)[0].id,f);

  await page.goto(BASE+"/index.html");
  await franchirGarde(page,"Coach");
  /* Six athlètes : l'Équipe A (Léa 7, Sofia 12, Maya 3), l'Équipe B
     (Alice 5, Jade 9, Rose 4). */
  await page.evaluate(()=>{
    var t=DB.teams[0];switchCtx({role:"coach",teamId:t.id});
    var sq=curSquad();
    [["Léa","Tremblay","7","OH"],["Sofia","Nguyen","12","S"],["Maya","Roy","3","MB"],
     ["Alice","Bouchard","5","OH"],["Jade","Gagnon","9","L"],["Rose","Dubé","4","MB"]].forEach(function(n){
      var p=mkDbPlayer({firstName:n[0],lastName:n[1],birthYear:"2012"});DB.players.push(p);
      var e=mkRosterEntry(p.id,n[2],n[3]);e.jerseyNumber=n[2];sq.roster.push(e);sq.playerIds.push(p.id);
    });
    DB=normalizeDB(DB);sq=curSquad();
    sq.subteams=[{id:"stA",name:"Équipe A",playerIds:sq.playerIds.slice(0,3),lineups:[]},
                 {id:"stB",name:"Équipe B",playerIds:sq.playerIds.slice(3),lineups:[]}];
    DB=normalizeDB(DB);state.basReplie=false;state.inputMode="quick";saveNow();
    state.tab="players";state.playersPane="subteams";render();
  });
  await pause(300);

  say("\n── Une principale, et d'autres rôles");
  await step("une athlète d'une autre sous-équipe y entre en remplaçante, et garde sa principale",async()=>{
    const carteA=page.locator(".card").filter({hasText:"Équipe A"}).first();
    await carteA.locator("button").filter({hasText:"+ Ajouter des athlètes"}).click();await pause(250);
    const m=await page.textContent(".modal");
    if(!/Leur rôle dans « Équipe A »/.test(m))throw new Error("aucun choix de rôle : "+m.slice(0,200));
    await page.locator(".modal .court-toggle").filter({hasText:"Jade"}).click();
    await page.click("#modalOk");await pause(250);
    const r=await page.evaluate(()=>{var sq=curSquad(),j=DB.players.filter(p=>p.firstName==="Jade")[0].id;
      return {A:roleDans(sq.subteams[0],j),B:roleDans(sq.subteams[1],j),numA:numDansSousEquipe(sq,j,sq.subteams[0])}});
    if(r.A!=="remplacante"||r.B!=="principale")throw new Error(JSON.stringify(r));
    /* Son 9 est libre dans l'Équipe A : elle y garde son maillot. */
    if(r.numA!=="9")throw new Error("numéro en A : "+r.numA);
    const t=await carteA.textContent();
    if(!/4 athlètes dont 3 principales/.test(t)||!/Rempl\./.test(t))throw new Error("carte : "+t.slice(0,160));
  });
  await step("sa fiche de sous-équipe : soutien, un numéro à elle ici, puis principale",async()=>{
    const carteA=page.locator(".card").filter({hasText:"Équipe A"}).first();
    await carteA.locator("button.se-membre").filter({hasText:"Jade"}).click();await pause(250);
    if(!/Sa sous-équipe principale est « Équipe B »/.test(await page.textContent(".modal")))throw new Error("fiche muette");
    await page.locator(".modal .seg button").filter({hasText:"Soutien"}).click();await pause(200);
    await page.fill(".modal input[aria-label^='Numéro de maillot']","21");
    await page.locator(".modal button").filter({hasText:"Poser"}).click();await pause(250);
    let r=await page.evaluate(()=>{var sq=curSquad(),j=DB.players.filter(p=>p.firstName==="Jade")[0].id;
      return {A:roleDans(sq.subteams[0],j),numA:numDansSousEquipe(sq,j,sq.subteams[0]),numB:numDansSousEquipe(sq,j,sq.subteams[1])}});
    if(r.A!=="soutien"||r.numA!=="21"||r.numB!=="9")throw new Error(JSON.stringify(r));
    await page.locator(".modal .seg button").filter({hasText:"Principale"}).click();await pause(250);
    r=await page.evaluate(()=>{var sq=curSquad(),j=DB.players.filter(p=>p.firstName==="Jade")[0].id;
      return {A:roleDans(sq.subteams[0],j),B:roleDans(sq.subteams[1],j),fiche:rosterEntry(sq,j).jerseyNumber,
        numB:numDansSousEquipe(sq,j,sq.subteams[1]),princ:sq.subteams.filter(st=>roleDans(st,j)==="principale").length}});
    /* Principale en A avec son 21 ; l'Équipe B la garde en remplaçante, au 9. */
    if(r.A!=="principale"||r.B!=="remplacante"||r.fiche!=="21"||r.numB!=="9"||r.princ!==1)throw new Error(JSON.stringify(r));
    /* Et retour : principale en B, remplaçante en A, chacun son numéro. */
    await page.evaluate(()=>{var sq=curSquad(),j=DB.players.filter(p=>p.firstName==="Jade")[0].id;
      closeModal();changerRoleSE(sq,sq.subteams[1],j,"principale");saveNow();render()});
    r=await page.evaluate(()=>{var sq=curSquad(),j=DB.players.filter(p=>p.firstName==="Jade")[0].id;
      return roleDans(sq.subteams[0],j)+"/"+numDansSousEquipe(sq,j,sq.subteams[0])+"/"+roleDans(sq.subteams[1],j)+"/"+rosterEntry(sq,j).jerseyNumber});
    if(r!=="remplacante/21/principale/9")throw new Error(r);
  });
  await step("sa seule sous-équipe reste sa principale",async()=>{
    const r=await page.evaluate(()=>{var sq=curSquad(),l=DB.players.filter(p=>p.firstName==="Léa")[0].id;
      return {ok:changerRoleSE(sq,sq.subteams[0],l,"soutien"),role:roleDans(sq.subteams[0],l)}});
    if(r.ok!==false||r.role!=="principale")throw new Error(JSON.stringify(r));
  });

  say("\n── Un numéro par sous-équipe");
  await step("🔢 Numérotation → Maillot : la remplaçante dans chaque sous-équipe, à son numéro d'ici",async()=>{
    await page.evaluate(()=>{state.tab="players";state.playersPane="numbers";state.numMode="maillot";state.numPlayerM=null;render()});await pause();
    const t=await page.textContent("#app");
    if(!/Équipe A · 4 athlètes/i.test(t)||!/Équipe B · 3 athlètes/i.test(t))throw new Error("groupes : "+t.slice(0,300));
    if(!/Remplaçante · Sélection #9/.test(t))throw new Error("la remplaçante n'est pas dite");
    const jade=await pid("Jade");
    await page.evaluate(k=>{state.numPlayerM=k;render()},"stA|"+jade);await pause();
    const g=await page.evaluate(()=>{var t=n=>Array.from(document.querySelectorAll(".seq-tile")).filter(x=>x.firstChild.textContent===n)[0];
      return {sept:t("7").className,neuf:t("9").className,vingtEtUn:t("21").className}});
    /* Le 7 de Léa est pris dans A ; le 9 de Jade, porté en B, y est libre. */
    if(!/taken/.test(g.sept)||/taken/.test(g.neuf)||!/mine/.test(g.vingtEtUn))throw new Error(JSON.stringify(g));
    await page.evaluate(()=>{state.numPlayerM=null;render()});
  });
  await step("le numéro affiché est celui de la sous-équipe qu'on lit",async()=>{
    const r=await page.evaluate(()=>{var sq=curSquad(),j=DB.players.filter(p=>p.firstName==="Jade")[0].id,o={};
      choisirSousEquipe(sq,"stA");o.A=libNum(sq,j);
      choisirSousEquipe(sq,"stB");o.B=libNum(sq,j);
      choisirSousEquipe(sq,null);o.tout=libNum(sq,j);return o});
    if(r.A!=="21"||r.B!=="9"||r.tout!=="9")throw new Error(JSON.stringify(r));
  });

  say("\n── Le geste appartient à la sous-équipe qu'on relève");
  let SE="";
  await step("set 1 et 3 pour l'Équipe A, set 2 pour l'Équipe B — Jade joue les deux",async()=>{
    SE=await page.evaluate(()=>{var sq=curSquad();choisirSousEquipe(sq,null);sq.lineup=[];
      var se=creerMatch(sq,{kind:"friendly",opponent:"Lions",date:"2026-11-28"});saveNow();ouvrirFeuille(sq,se,0);return se.id});
    await pause(300);
    const relever=async(qui,cle,n)=>page.evaluate(o=>{var sq=curSquad(),se=feuilleCourante(sq),acc=accesFeuille(sq,se);
      var p=DB.players.filter(x=>x.firstName===o.qui)[0].id;
      for(var i=0;i<o.n;i++)acc.ecrire(p,o.cle,acc.lire(p,o.cle)+1,"+")},{qui,cle,n});
    await page.locator(".groupes-saisie .subteam-chip").filter({hasText:/^Équipe A/}).click();await pause();
    /* Jade, remplaçante en A, sur le terrain avec l'Équipe A — à son 21. */
    const puces=await page.evaluate(()=>Array.from(document.querySelectorAll(".player-chip")).map(c=>c.textContent).join("|"));
    if(!/#21Jade/.test(puces))throw new Error("puces de l'Équipe A : "+puces);
    await relever("Léa","atk_kill",3);await relever("Jade","rec_in",4);
    await page.evaluate(()=>{var sq=curSquad(),se=feuilleCourante(sq);poserScore(se,0,25,20);var i=ajouterSet(se);state.feuille.idx=i;saveNow();render()});
    await page.locator(".groupes-saisie .subteam-chip").filter({hasText:/^Équipe B/}).click();await pause();
    await relever("Jade","rec_in",2);await relever("Alice","atk_kill",5);
    await page.evaluate(()=>{var sq=curSquad(),se=feuilleCourante(sq);poserScore(se,1,18,25);var i=ajouterSet(se);state.feuille.idx=i;saveNow();render()});
    await page.locator(".groupes-saisie .subteam-chip").filter({hasText:/^Équipe A/}).click();await pause();
    await relever("Léa","atk_kill",1);
    const r=await page.evaluate(()=>{var sq=curSquad(),se=feuilleCourante(sq);poserScore(se,2,15,10);terminerMatch(sq,se);
      state.feuille=null;saveNow();
      return se.sets.map(b=>b.entries.map(x=>playerById(x.playerId).firstName+":"+x.subteamId).join(",")).join(" | ")});
    if(r!=="Léa:stA,Jade:stA | Jade:stB,Alice:stB | Léa:stA")throw new Error(r);
  });
  /* La lecture : la partie Matchs, au niveau du match. */
  const lire=async(se)=>{
    await page.evaluate(o=>{var sq=curSquad();state.statFam="tout";state.statMode="total";state.statPoste="";state.statVue="tableau";
      state.tabTri={};if(o.se===null)choisirSousEquipe(sq,null);else if(o.se)choisirSousEquipe(sq,o.se);
      voirSession(sq,o.id)},{id:SE,se:se===undefined?"":se});
    await pause(250);
    return page.evaluate(()=>{
      var lignes=Array.from(document.querySelectorAll(".st-table tbody tr")).map(tr=>({nom:tr.querySelector(".st-nom").textContent,
        gestes:tr.lastElementChild.textContent}));
      var kpis=Array.from(document.querySelectorAll(".kpiStrip .kpi")).slice(0,2).map(k=>k.querySelector(".k-lbl").textContent+" "+k.querySelector(".k-val").textContent);
      var sets=Array.from(document.querySelectorAll(".navRow .nr-sub")).map(x=>x.textContent);
      return {lignes:lignes,kpis:kpis,sets:sets};
    });
  };
  await step("l'Équipe A ne lit que ses gestes : Jade y compte ses 4 réceptions, pas les 2 du set 2",async()=>{
    const r=await lire("stA");
    const s=r.lignes.map(l=>l.nom+"="+l.gestes).join(",");
    if(s!=="Équipe A=8,#7 Léa T.=4,#21 Jade G.=4")throw new Error(s);
  });
  await step("l'Équipe B ne lit que les siens",async()=>{
    const r=await lire("stB");
    const s=r.lignes.map(l=>l.nom+"="+l.gestes).join(",");
    if(s!=="Équipe B=7,#5 Alice B.=5,#9 Jade G.=2")throw new Error(s);
  });
  await step("la page du match, lue par l'Équipe B : son set et ses points, les autres sets nommés",async()=>{
    const r=await lire("stB");
    /* Pas le 2–1 de l'Équipe A : le set 2, perdu 18–25. */
    if(r.kpis.join(" | ")!=="Sets 0–1 | Points 18–25")throw new Error("tuiles : "+r.kpis.join(" | "));
    if(r.sets.join(" | ")!=="25–20 · joué par Équipe A | 18–25 · 7 gestes | 15–10 · joué par Équipe A")
      throw new Error("sets : "+r.sets.join(" | "));
    /* Toute l'équipe : le résultat du match, et chaque set à ses gestes. */
    const t=await lire(null);
    if(t.kpis.join(" | ")!=="Résultat 2–1 | Points 58–55")throw new Error("toute l'équipe : "+t.kpis.join(" | "));
    if(/joué par/.test(t.sets.join("|")))throw new Error("toute l'équipe : "+t.sets.join(" | "));
  });
  await step("ses sets et ses points aussi : le set 2 est celui de B, les sets 1 et 3 ceux de A",async()=>{
    const r=await page.evaluate(id=>{var sq=curSquad(),o={};
      ["stA","stB"].forEach(function(k){choisirSousEquipe(sq,k);var b=bilanPerimetre(evScope(sq,"matches"));
        o[k]=b.win+"V "+b.setsW+"–"+b.setsL+" "+b.ptsP+"–"+b.ptsC});
      choisirSousEquipe(sq,null);var t=bilanPerimetre(evScope(sq,"matches"));o.tout=t.win+"V "+t.setsW+"–"+t.setsL+" "+t.ptsP+"–"+t.ptsC;
      return o},SE);
    if(r.stA!=="1V 2–0 40–30"||r.stB!=="1V 0–1 18–25"||r.tout!=="1V 2–1 58–55")throw new Error(JSON.stringify(r));
  });
  await step("plusieurs sous-équipes se combinent : « ＋ Combiner », puis un toucher par sous-équipe",async()=>{
    await lire("stB");
    await page.locator(".se-row .se-combiner").click();await pause();
    await page.locator(".se-row .chip").filter({hasText:/^Équipe A/}).click();await pause();
    const r=await page.evaluate(()=>({sel:sousEquipesActives(curSquad()).map(s=>s.id).join(","),
      tete:(document.querySelector(".st-table tr.st-team .st-nom")||{}).textContent,
      total:(document.querySelector(".st-table tr.st-team")||{lastElementChild:{}}).lastElementChild.textContent,
      /* À elles deux, elles ont joué tous les sets : le résultat du match. */
      kpi:Array.from(document.querySelectorAll(".kpiStrip .kpi")).slice(0,1).map(k=>k.querySelector(".k-lbl").textContent+" "+k.querySelector(".k-val").textContent).join("")}));
    if(r.sel!=="stA,stB"||r.tete!=="Équipe A + Équipe B"||r.total!=="15"||r.kpi!=="Résultat 2–1")throw new Error(JSON.stringify(r));
    /* « ✓ Combiner » referme la combinaison sur la première ; ensuite,
       un toucher choisit une seule sous-équipe. */
    await page.locator(".se-row .se-combiner").click();await pause();
    let seul=await page.evaluate(()=>sousEquipesActives(curSquad()).map(s=>s.id).join(","));
    if(seul!=="stA")throw new Error("refermer : "+seul);
    await page.locator(".se-row .chip").filter({hasText:/^Équipe B/}).click();await pause();
    seul=await page.evaluate(()=>sousEquipesActives(curSquad()).map(s=>s.id).join(","));
    if(seul!=="stB")throw new Error("un toucher : "+seul);
  });
  await step("le tableau de bord dit toute l'équipe, quoi qu'on lise ailleurs",async()=>{
    const r=await page.evaluate(()=>{var sq=curSquad();choisirSousEquipe(sq,"stB");
      return bilanPerimetre(mkScope("",sessionsCompetition(sq),null,null,"tout",{brut:true})).setsW});
    if(r!==2)throw new Error("sets gagnés au tableau de bord : "+r);
  });

  say("\n── Corriger");
  await step("un set relevé sous la mauvaise sous-équipe se corrige dans sa fenêtre, et s'annule",async()=>{
    await page.evaluate(id=>{var sq=curSquad();choisirSousEquipe(sq,null);ouvrirFeuille(sq,sessionById(sq,id),1)},SE);await pause(250);
    await page.locator(".fs-set.on").click();await pause(250);
    const m=await page.textContent(".modal");
    if(!/Ces gestes comptent pour/.test(m)||!/Toutes ses athlètes comptent pour « Équipe B »/.test(m))throw new Error(m.slice(0,300));
    await page.locator(".modal .chip").filter({hasText:/^Équipe A$/}).click();await pause(250);
    let r=await page.evaluate(id=>{var sq=curSquad(),se=sessionById(sq,id);
      return se.sets[1].entries.map(x=>x.subteamId).join(",")},SE);
    if(r!=="stA,stA")throw new Error("après correction : "+r);
    const a=await lire("stA");
    if(a.lignes[0].gestes!=="15")throw new Error("l'Équipe A ne lit pas le set corrigé : "+a.lignes[0].gestes);
    await page.evaluate(()=>doUndo());await pause();
    r=await page.evaluate(id=>sessionById(curSquad(),id).sets[1].entries.map(x=>x.subteamId).join(","),SE);
    if(r!=="stB,stB")throw new Error("l'annulation : "+r);
  });
  await step("un geste relevé sans sous-équipe compte pour la principale de l'athlète",async()=>{
    const r=await page.evaluate(id=>{var sq=curSquad(),se=sessionById(sq,id),sofia=DB.players.filter(p=>p.firstName==="Sofia")[0].id;
      ecrireBloc(sq,se,1,sofia,"pas_att",3);saveNow();
      var o={};["stA","stB"].forEach(function(k){choisirSousEquipe(sq,k);o[k]=scopeStats(evScope(sq,"matches"),sofia).pas_att});
      choisirSousEquipe(sq,null);return o},SE);
    if(r.stA!==3||r.stB!==0)throw new Error(JSON.stringify(r));
  });

  say("\n── Rien ne se perd");
  await step("rôles, numéros et sous-équipe de chaque geste survivent au rechargement",async()=>{
    await page.reload();await franchirGarde(page);await pause(300);
    const r=await page.evaluate(id=>{var sq=curSquad(),j=DB.players.filter(p=>p.firstName==="Jade")[0].id,se=sessionById(sq,id);
      return {role:roleDans(sq.subteams[0],j),num:numDansSousEquipe(sq,j,sq.subteams[0]),
        gestes:se.sets.map(b=>b.entries.map(x=>x.subteamId||"-").join(",")).join("|")}},SE);
    if(r.role!=="remplacante"||r.num!=="21")throw new Error(JSON.stringify(r));
    if(r.gestes!=="stA,stA|stB,stB,-|stA")throw new Error(r.gestes);
  });
  await step("une sauvegarde fusionnée ailleurs garde les rôles, les numéros et la sous-équipe de chaque geste",async()=>{
    const r=await page.evaluate(()=>{
      /* Un autre appareil : les mêmes athlètes, sous d'autres identifiants. */
      var sauve=clone(DB),t=DB.teams[0];
      var inc=normalizeDB(clone(sauve));
      inc.teams.forEach(function(x){if(x.id===t.id)x.id="autre-"+x.id});
      inc.squads.forEach(function(s){s.teamId="autre-"+s.teamId});
      var pmap={};
      inc.players.forEach(function(p){var n="x-"+p.id;pmap[p.id]=n;p.id=n});
      inc.squads.forEach(function(s){
        s.roster.forEach(e=>e.playerId=pmap[e.playerId]);
        s.playerIds=s.playerIds.map(x=>pmap[x]);
        s.subteams.forEach(function(st){
          st.playerIds=st.playerIds.map(x=>pmap[x]);
          ["roles","maillots"].forEach(function(k){var o={};Object.keys(st[k]||{}).forEach(pid=>o[pmap[pid]]=st[k][pid]);st[k]=o});
        });
        s.sessions.forEach(function(se){
          se.entries.forEach(en=>en.playerId=pmap[en.playerId]);
          (se.sets||[]).forEach(bl=>bl.entries.forEach(x=>x.playerId=pmap[x.playerId]));
        });
        s.campaignRoster.forEach(e=>e.playerId=pmap[e.playerId]);
        s.offers.forEach(o=>o.playerId=pmap[o.playerId]);
      });
      DB.squads=[];DB=normalizeDB(DB);
      mergeDB(inc);
      var sq=DB.squads.filter(s=>(s.subteams||[]).length)[0];
      var j=DB.players.filter(p=>p.firstName==="Jade")[0].id;
      var se=sq?sq.sessions[0]:null;
      var out={role:sq?roleDans(sq.subteams[0],j):"",num:sq?numDansSousEquipe(sq,j,sq.subteams[0]):"",
        gestes:se?se.sets.map(b=>b.entries.map(x=>x.subteamId||"-").join(",")).join("|"):""};
      DB=normalizeDB(sauve);saveNow();render();
      return out;
    });
    if(r.role!=="remplacante"||r.num!=="21")throw new Error(JSON.stringify(r));
    if(r.gestes!=="stA,stA|stB,stB,-|stA")throw new Error("gestes : "+r.gestes);
  });

  say("\n── À l'écran");
  await step("la carte des sous-équipes et la fiche d'une athlète, de 320 à 1024 px",async()=>{
    const pb=[];
    for(const [w,hh] of [[320,568],[375,667],[768,1024],[1024,768]]){
      await page.setViewportSize({width:w,height:hh});
      await page.evaluate(()=>{closeModal();state.tab="players";state.playersPane="subteams";render()});await pause();
      const verifier=(w)=>{
        var out=[];
        document.querySelectorAll("#app *").forEach(function(el){
          var r=el.getBoundingClientRect(),cs=getComputedStyle(el);
          if(!r.width||cs.display==="none")return;
          /* La taille d'une cible se lit dans la mise en page (offsetHeight) :
             le rectangle à l'écran suit les transformations passagères — un
             bouton pressé rétrécit à 97 % — et, sous charge, la mesure
             tombait au milieu d'une d'elles (43,6 px pour un bouton de 44). */
          if(el.closest(".modal")){
            /* Le × et le chevron de repli ont leur zone de 44 px en pseudo-élément. */
            if(el.tagName==="BUTTON"&&el.offsetHeight<44&&!/m-close|pli-btn/.test(el.className))out.push(w+" cible de "+el.offsetHeight+" px : "+el.textContent.slice(0,20));
            if(el.tagName==="INPUT"&&parseFloat(cs.fontSize)<16)out.push(w+" champ à "+cs.fontSize);
            if(el.tagName==="INPUT"&&!el.closest("label")&&!el.getAttribute("aria-label"))out.push(w+" champ sans nom");
          }
          if(el.classList.contains("se-membre")&&el.tagName==="BUTTON"&&el.offsetHeight<44)out.push(w+" puce de "+el.offsetHeight+" px");
          /* Aucun libellé de bouton coupé : « Remplaça… » dans un tiers de
             320 px se lit mal. */
          if(el.tagName==="BUTTON"&&(el.closest(".modal")||el.closest(".card"))&&!/pli-btn/.test(el.className)&&
             el.textContent.trim()&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1))
            out.push(w+" libellé coupé : "+el.textContent.replace(/­/g,"").slice(0,24));
          /* Les rangées de pastilles défilent à dessein : seules les cartes
             et la fiche doivent tenir dans l'écran. */
          if((el.closest(".card")||el.closest(".modal"))&&!el.closest(".pill-row")&&r.right>innerWidth+1)
            out.push(w+" hors écran : "+el.tagName+"."+el.className);
        });
        if(document.documentElement.scrollWidth>innerWidth+1)out.push(w+" la page déborde");
        return out.filter(function(x,i){return out.indexOf(x)===i});
      };
      pb.push(...await page.evaluate(verifier,w));
      await page.locator(".card").filter({hasText:"Équipe A"}).first().locator("button.se-membre").filter({hasText:"Jade"}).click();await pause();
      pb.push(...await page.evaluate(verifier,w));
      await page.evaluate(()=>closeModal());await pause();
      /* La fenêtre d'ajout et son choix de rôle. */
      await page.locator(".card").filter({hasText:"Équipe B"}).first().locator("button").filter({hasText:"+ Ajouter des athlètes"}).click();await pause();
      if(!await page.locator(".modal .seg").count())pb.push(w+" pas de choix de rôle dans la fenêtre d'ajout");
      pb.push(...await page.evaluate(verifier,w));
      await page.evaluate(()=>closeModal());
    }
    await page.setViewportSize({width:390,height:844});
    if(pb.length)throw new Error(pb.slice(0,6).join(" | "));
  });

  await b.close();
  say("\n"+PASS+" contrôles réussis.");
  if(ERRORS.length){say("❌ "+ERRORS.length+" problème(s) :");ERRORS.forEach(e=>say("   "+e));process.exit(1)}
  say("✅ Aucun problème");
})();
