/* Les statistiques par line-up (v7.28), leur score et leur terrain (v7.29).

   Un line-up est un groupe nommé d'une sous-équipe, qu'on met sur le
   terrain d'un toucher dans la rangée « Groupes » de la feuille. Lire
   « par line-up », c'est lire ce qui a été relevé PENDANT qu'il était sur
   le terrain — pas les gestes de ses athlètes ailleurs. Il faut donc que
   chaque geste sache sous quel terrain il a été relevé.

   Ce que la suite exige :
     · la SAISIE inscrit le terrain sur chaque geste — line-up nommé,
       composition faite à la main —, et rien sur « Toutes » ; la feuille
       montre toujours le set entier d'une athlète ; « − » défait le
       dernier geste quel que soit le line-up qui l'avait reçu ; le total
       du match ne bouge pas d'un compteur ;
     · la LECTURE « 🏐 Line-ups » compare les line-ups du périmètre, chaque
       chiffre recalculé ici depuis les lignes brutes ; « / set » divise
       par les sets que CHAQUE line-up a joués ; « Sans line-up » ferme la
       marche ;
     · toucher un line-up le CHOISIT : chiffres-clés sans victoire ni
       bilan (un match se gagne à plusieurs), tableau des athlètes, fiche,
       page du match, récap et export ne comptent que ses gestes, la puce
       le dit partout, ✕ l'ôte ;
     · le SCORE (v7.29) : chaque changement en plein set demande le score,
       sans bloquer la saisie ; un score qui recule est refusé ; sortir
       l'une et faire entrer l'autre ne fait qu'un changement ; un
       changement sans score laisse ses passages sans score ; chaque
       line-up lit ses points marqués et encaissés, recalculés ici depuis
       les relais ; la fenêtre du set les corrige ; corriger un match fini
       ne note rien ;
     · le TERRAIN (v7.29) : chaque athlète d'un line-up reçoit sa zone, en
       échangeant ; « ↻ Tourner » suit le sens des rotations ; la carte de
       la sous-équipe et la feuille disposent le line-up à ses zones ;
     · une composition sans nom se lit par ses numéros, et prend le nom
       du line-up qu'on crée ensuite avec ces athlètes ;
     · le terrain survit au rechargement, à l'annulation, à la
       ventilation ; un match d'avant reste « sans line-up » ;
     · rien ne déborde à 320 px. */
const {chromium}=require("playwright");
const {nouveauContexte,sansRacine,franchirGarde,rechargerEtOuvrir}=require("./gate-helper");
const fs=require("fs");
const LOG=process.env.LOG_FILE||"";
const say=(m)=>{console.log(m);if(LOG)try{fs.appendFileSync(LOG,m+"\n")}catch(e){}};
const BASE=process.env.BASE_URL||"http://127.0.0.1:8899";
const EXE=process.env.CHROMIUM_PATH||undefined;
const ERRORS=[];let PASS=0;

/* Huit athlètes, une sous-équipe, deux line-ups qui se recoupent ; un
   amical d'avant la v7.28 (sans terrain) ; un tournoi à relever. */
function equipe(){
  var sq=curSquad();
  [["Léa","7","OH"],["Sofia","12","S"],["Maya","3","MB"],["Alice","5","OPP"],["Jade","9","L"],["Rose","4","OH"],["Emma","11","MB"],["Zoé","2","S"]]
    .forEach(function(n){var p=mkDbPlayer({firstName:n[0],lastName:"Test",birthYear:"2010"});DB.players.push(p);
      var e=mkRosterEntry(p.id,n[1],n[2]);e.jerseyNumber=n[1];sq.roster.push(e);sq.playerIds.push(p.id)});
  DB=normalizeDB(DB);sq=curSquad();
  var ids=sq.playerIds,P={};
  ids.forEach(function(pid){P[playerById(pid).firstName]=pid});
  var st={id:"stA",name:"Équipe A",playerIds:ids.slice(),lineups:[
    {id:"luDep",name:"Six de départ",playerIds:[P.Léa,P.Sofia,P.Maya,P.Alice,P.Jade,P.Rose]},
    {id:"luJeu",name:"Rotation jeune",playerIds:[P.Sofia,P.Maya,P.Alice,P.Rose,P.Emma,P.Zoé]}]};
  sq.subteams.push(st);
  /* Un amical d'avant : relevé sans terrain, en deux sets. */
  var am=creerMatch(sq,{kind:"friendly",opponent:"Magog",date:"2026-10-04"});
  ecrireBloc(sq,am,0,P.Léa,"atk_kill",4);ecrireBloc(sq,am,0,P.Maya,"blk_kill",2);poserScore(am,0,25,20);
  ajouterSet(am);ecrireBloc(sq,am,1,P.Léa,"atk_err",1);poserScore(am,1,25,22);terminerMatch(sq,am);
  DB=normalizeDB(DB);saveNow();
  window.__P=P;window.__am=am.id;
  return P;
}

(async()=>{
  const b=await chromium.launch(EXE?{executablePath:EXE}:{});
  const ctx=await nouveauContexte(b,{viewport:{width:375,height:667}});
  ctx.setDefaultTimeout(8000);
  await sansRacine(ctx);
  const page=await ctx.newPage();
  page.on("pageerror",e=>ERRORS.push("PAGEERROR: "+e.message));
  page.on("console",m=>{const t=m.text();if(m.type()==="error"&&!/favicon/.test(t))ERRORS.push("CONSOLE: "+t)});
  const step=async(n,f)=>{try{await f();PASS++;say("  ✓ "+n)}catch(e){say("  ✗ "+n+" → "+e.message);ERRORS.push(n+": "+e.message)}};
  const pause=(ms)=>page.waitForTimeout(ms||200);
  const deborde=async()=>await page.evaluate(()=>{
    var b=document.querySelector(".modal .m-body");
    return document.documentElement.scrollWidth>window.innerWidth+1||(!!b&&b.scrollWidth>b.clientWidth+1);
  });
  const puce=async(t)=>{await page.locator(".groupes-saisie .subteam-chip").filter({hasText:t}).first().click();await pause(150)};
  /* Le chemin des boutons de la feuille, sans viser chaque bouton. */
  const geste=(nom,key,n)=>page.evaluate(([nom,key,n])=>{
    var sq=curSquad(),se=feuilleCourante(sq),acc=accesFeuille(sq,se);
    for(var i=0;i<Math.abs(n);i++)acc.ecrire(__P[nom],key,acc.lire(__P[nom],key)+(n>0?1:-1),n>0?"+1":"−1");
  },[nom,key,n]);
  const tableau=async(sel)=>await page.evaluate(s=>Array.from(document.querySelectorAll(s+" .st-table tbody tr:not(.st-plus)")).map(tr=>({
    nom:tr.querySelector(".st-nom").textContent,sub:(tr.querySelector(".st-sub")||{}).textContent||"",
    c:Array.from(tr.querySelectorAll("td")).map(td=>td.firstChild?td.firstChild.textContent:"")})),sel||"");

  await page.goto(BASE+"/index.html");
  await franchirGarde(page,"Coach");
  await page.evaluate(()=>{var t=DB.teams[0];switchCtx({role:"coach",teamId:t.id})});
  await pause();
  await page.evaluate(equipe);
  await pause();

  /* Les lignes brutes, regroupées ici, à part : la clé d'un geste est le
     line-up de son terrain, ou « sans ». */
  await page.evaluate(()=>{
    window.__parLineup=function(sessions){
      var out={};
      sessions.forEach(function(se){
        var T={};(se.terrains||[]).forEach(function(t){T[t.id]=t});
        var blocs=(se.sets&&se.sets.length)?se.sets:[{entries:se.entries||[]}];
        blocs.forEach(function(b,i){
          (b.entries||[]).forEach(function(x){
            var t=x.terrain&&T[x.terrain],k=t?(t.lu||("c:"+t.pids.join(","))):"sans";
            var o=out[k]||(out[k]={stats:emptyS(),m:{},s:{}});
            var n=0;for(var c in x.stats)n+=x.stats[c]||0;
            if(!n)return;
            addStats(o.stats,x.stats);o.m[se.id]=1;if(se.sets&&se.sets.length)o.s[se.id+"#"+i]=1;
          });
        });
      });
      return out;
    };
  });

  say("\n── La saisie inscrit le terrain");
  await step("un geste relevé sous un line-up lui est inscrit — par le vrai bouton de la feuille",async()=>{
    await page.evaluate(()=>{var sq=curSquad();
      var se=creerMatch(sq,{kind:"tournament",eventName:"Coupe d'hiver",date:"2026-11-08",opponent:"Ours"});
      window.__t1=se.id;ouvrirFeuille(sq,se,null);state.inputMode="quick";render()});
    await pause(300);
    await puce("Six de départ");
    await page.locator(".player-chip").filter({hasText:"Léa"}).first().click();await pause();
    const kill=page.locator(".qp-group").filter({has:page.locator(".qp-group-title",{hasText:"Attaques"})})
      .locator(".qp-stat-btn").filter({hasText:"Kill"}).first();
    await kill.click();await kill.click();await pause();
    const r=await page.evaluate(()=>{var se=sessionById(curSquad(),__t1);
      return {t:se.terrains,l:se.sets[0].entries.map(function(x){return {p:x.playerId===__P.Léa,t:x.terrain||"",k:x.stats.atk_kill}})}});
    if(r.t.length!==1||r.t[0].lu!=="luDep"||r.t[0].pids.length!==6)throw new Error("terrains : "+JSON.stringify(r.t));
    if(r.l.length!==1||!r.l[0].p||r.l[0].t!==r.t[0].id||r.l[0].k!==2)throw new Error("lignes : "+JSON.stringify(r.l));
  });
  await step("un autre line-up ouvre une autre ligne ; la feuille montre le set entier de l'athlète",async()=>{
    await geste("Sofia","pas_att",3);await geste("Maya","atk_err",1);
    await puce("Rotation jeune");
    await geste("Sofia","pas_att",2);await geste("Maya","atk_kill",2);await geste("Zoé","srv_ace",1);
    const r=await page.evaluate(()=>{var sq=curSquad(),se=sessionById(sq,__t1),acc=accesFeuille(sq,se);
      return {sofia:acc.lire(__P.Sofia,"pas_att"),lignesSofia:se.sets[0].entries.filter(function(x){return x.playerId===__P.Sofia}).length,
        terrains:se.terrains.map(function(t){return t.lu}).join(","),total:(se.entries.filter(function(e){return e.playerId===__P.Sofia})[0]||{stats:{}}).stats.pas_att}});
    if(r.sofia!==5||r.lignesSofia!==2||r.total!==5)throw new Error(JSON.stringify(r));
    if(r.terrains!=="luDep,luJeu")throw new Error("terrains : "+r.terrains);
  });
  await step("« Toutes » n'inscrit aucun terrain",async()=>{
    await puce("Toutes");
    await geste("Léa","rec_in",2);
    const r=await page.evaluate(()=>{var se=sessionById(curSquad(),__t1);
      return se.sets[0].entries.filter(function(x){return x.playerId===__P.Léa&&!x.terrain}).map(function(x){return x.stats.rec_in})});
    if(r.join()!=="2")throw new Error(JSON.stringify(r));
  });
  await step("« − » défait le dernier geste, quel que soit le line-up qui l'avait reçu",async()=>{
    /* On est sur « Toutes » : Sofia n'y a rien. Le geste retiré est le
       plus récent — celui de « Rotation jeune ». */
    await geste("Sofia","pas_att",-1);
    const r=await page.evaluate(()=>{var se=sessionById(curSquad(),__t1);var T={};se.terrains.forEach(function(t){T[t.id]=t.lu});
      var o={};se.sets[0].entries.filter(function(x){return x.playerId===__P.Sofia}).forEach(function(x){o[T[x.terrain]||"-"]=x.stats.pas_att});return o});
    if(r.luDep!==3||r.luJeu!==1)throw new Error(JSON.stringify(r));
  });
  await step("une composition faite à la main est inscrite telle quelle, sans nom",async()=>{
    await puce("Six de départ");
    /* Le panneau du terrain : Jade sort, Emma entre. */
    await page.locator(".court-chip").click();await pause();
    await page.locator(".court-toggle").filter({hasText:"Jade"}).click();await pause(120);
    await page.locator(".court-toggle").filter({hasText:"Emma"}).click();await pause(120);
    await geste("Emma","blk_solo",1);
    const r=await page.evaluate(()=>{var se=sessionById(curSquad(),__t1);return se.terrains.map(function(t){return (t.lu||"-")+":"+t.pids.length})});
    if(r.join("|")!=="luDep:6|luJeu:6|-:6")throw new Error(r.join("|"));
    await page.locator(".court-chip").click();await pause();
  });
  await step("set 2 sous le seul « Six de départ », et le total du match vaut la somme de ses lignes",async()=>{
    await page.evaluate(()=>{var sq=curSquad(),se=sessionById(sq,__t1);poserScore(se,0,25,21);ajouterSet(se);
      state.feuille.idx=1;render()});
    await pause();
    await puce("Six de départ");
    await geste("Léa","atk_kill",3);await geste("Alice","atk_ok",2);
    const r=await page.evaluate(()=>{var sq=curSquad(),se=sessionById(sq,__t1);poserScore(se,1,25,23);
      var tot=0;se.entries.forEach(function(e){tot+=sumStats(e.stats)});
      var lig=0;se.sets.forEach(function(b){b.entries.forEach(function(x){lig+=sumStats(x.stats)})});
      return {tot:tot,lig:lig}});
    if(r.tot!==r.lig||r.tot!==2+3+1+2+2+1+2-1+1+3+2)throw new Error(JSON.stringify(r));
  });
  await step("« ↶ » rend le terrain avec le geste",async()=>{
    const avant=await page.evaluate(()=>JSON.stringify(sessionById(curSquad(),__t1).terrains));
    await puce("Rotation jeune");
    await geste("Zoé","srv_ace",1);
    const pendant=await page.evaluate(()=>sessionById(curSquad(),__t1).sets[1].entries.filter(function(x){return x.playerId===__P.Zoé}).length);
    await page.evaluate(()=>doUndo());await pause();
    const apres=await page.evaluate(()=>({t:JSON.stringify(sessionById(curSquad(),__t1).terrains),
      z:sessionById(curSquad(),__t1).sets[1].entries.filter(function(x){return x.playerId===__P.Zoé}).length}));
    if(pendant!==1||apres.z!==0||apres.t!==avant)throw new Error(JSON.stringify({pendant,apres}));
    await page.evaluate(()=>{var sq=curSquad();terminerMatch(sq,sessionById(sq,__t1));state.feuille=null;saveNow()});
  });

  say("\n── La lecture « 🏐 Line-ups »");
  await step("la page du match compare ses line-ups, chaque chiffre recalculé à part",async()=>{
    await page.evaluate(()=>{state.statVue="tableau";state.statFam="tout";state.statMode="total";state.tabTri={};choisirLineupLu(curSquad(),null);
      voirSession(curSquad(),__t1)});await pause(300);
    await page.locator(".st-vue .seg button").filter({hasText:"Line-ups"}).click();await pause(300);
    const t=await tableau(".st-bloc");
    const att=await page.evaluate(()=>{
      var g=__parLineup([sessionById(curSquad(),__t1)]);
      function eff(st,f){var v=familyEff(st,f);return v==null?"—":fmtEff(v)}
      var o={};Object.keys(g).forEach(function(k){o[k]={att:eff(g[k].stats,"attaques"),pas:eff(g[k].stats,"passes"),
        pts:String(sommeCles(g[k].stats,PTS_KEYS)),sets:Object.keys(g[k].s).length,m:Object.keys(g[k].m).length}});
      return o;
    });
    /* Toucher un line-up dans la feuille choisit aussi sa sous-équipe
       pour la lecture (v7.27) : la tête se lit « Équipe A ». */
    const noms=t.map(x=>x.nom).join("|");
    if(noms!=="Équipe A|Six de départ|Rotation jeune|#3 #4 #5 #7 #11 #12|Sans line-up")throw new Error("lignes : "+noms);
    /* Colonnes : le score (Pts + · Pts − · +/−, v7.29), puis celles de
       « Tout » : Srv Réc Pas Att Blc Déf Hab Pts Fautes Gestes. */
    const dep=t[1].c,jeu=t[2].c;
    if(dep[6]!==att.luDep.att||dep[5]!==att.luDep.pas||dep[10]!==att.luDep.pts)throw new Error("Six de départ : "+dep.join(",")+" ≠ "+JSON.stringify(att.luDep));
    if(jeu[6]!==att.luJeu.att||jeu[10]!==att.luJeu.pts)throw new Error("Rotation jeune : "+jeu.join(",")+" ≠ "+JSON.stringify(att.luJeu));
    if(!/2 sets/.test(t[1].sub)||/2 sets/.test(t[2].sub))throw new Error("sets : "+t[1].sub+" / "+t[2].sub);
    const somme=+t[1].c[12]+ +t[2].c[12]+ +t[3].c[12]+ +t[4].c[12];
    if(somme!==+t[0].c[12])throw new Error("la somme des line-ups "+somme+" ≠ l'équipe "+t[0].c[12]);
  });
  await step("« / set » divise par les sets que chaque line-up a joués",async()=>{
    await page.locator(".st-ctrl .seg button").filter({hasText:"/ set"}).click();await pause();
    const t=await tableau(".st-bloc");
    const r=await page.evaluate(()=>{var g=__parLineup([sessionById(curSquad(),__t1)]);
      return {dep:sumStats(g.luDep.stats)/Object.keys(g.luDep.s).length,jeu:sumStats(g.luJeu.stats)/Object.keys(g.luJeu.s).length}});
    if(t[1].c[12]!==(Math.round(r.dep*10)/10).toFixed(1)||t[2].c[12]!==(Math.round(r.jeu*10)/10).toFixed(1))
      throw new Error(t[1].c[12]+" / "+t[2].c[12]+" ≠ "+JSON.stringify(r));
    await page.locator(".st-ctrl .seg button").filter({hasText:"Total"}).click();await pause();
  });
  await step("toucher un line-up le choisit : chiffres-clés sans victoire ni bilan, athlètes et équipe à ses seuls gestes",async()=>{
    await page.locator(".st-bloc .st-table tbody tr").filter({hasText:"Rotation jeune"}).locator(".st-btn").click();await pause(300);
    const r=await page.evaluate(()=>({vue:state.statVue,
      puce:(document.querySelector(".lu-row")||{}).textContent||"",
      k:Array.from(document.querySelectorAll(".ev-nav .kpi .k-lbl")).map(e=>e.textContent).join("|"),
      titre:document.querySelector(".st-bloc .st-tete .section-title").textContent}));
    if(r.vue!=="tableau"||!/Rotation jeune/.test(r.puce))throw new Error(JSON.stringify(r));
    /* Ni résultat ni bilan : le match se gagne à plusieurs line-ups.
       Son score, lui, se lit (v7.29). */
    if(/Résultat|Bilan/.test(r.k)||!/^Matchs\|Score\|Pts \/ fautes/.test(r.k))throw new Error("tuiles : "+r.k);
    if(!/line-up « Rotation jeune »/.test(r.titre))throw new Error("titre : "+r.titre);
    const t=await tableau(".st-bloc");
    const g=await page.evaluate(()=>{var o=__parLineup([sessionById(curSquad(),__t1)]).luJeu;return {g:sumStats(o.stats)}});
    if(+t[0].c[9]!==g.g)throw new Error("équipe "+t[0].c[9]+" ≠ "+g.g);
    const noms=t.slice(1).map(x=>x.nom).join("|");
    if(/Léa|Jade|Alice/.test(noms)||!/Sofia/.test(noms)||!/Zoé/.test(noms))throw new Error("athlètes : "+noms);
  });
  await step("la page du match nomme les sets que le line-up n'a pas joués",async()=>{
    const r=await page.evaluate(()=>Array.from(document.querySelectorAll(".navRow .nr-sub")).map(e=>e.textContent).join(" | "));
    if(!/joué par Six de départ/.test(r))throw new Error(r);
  });
  await step("la fiche d'une athlète, sous un line-up, ne compte que ce qu'elle y a fait",async()=>{
    await page.locator(".st-bloc .st-table tbody tr").filter({hasText:"Sofia"}).locator(".st-btn").click();await pause(300);
    const r=await page.evaluate(()=>({t:document.querySelector(".modal .m-body").textContent}));
    if(!/Attaquable/.test(r.t)&&!/Pas/.test(r.t))throw new Error(r.t.slice(0,200));
    /* Sofia : deux passes sous « Rotation jeune », dont une retirée par
       « − » — une seule y reste ; ses passes du « Six de départ » n'y
       entrent pas. */
    const v=await page.evaluate(()=>{var sc=evScope(curSquad(),"tournaments");return scopeStats(sc,__P.Sofia).pas_att});
    if(v!==1)throw new Error("Sofia sous « Rotation jeune » : "+v+" passe(s), attendu 1");
    await page.evaluate(()=>closeModal());await pause();
  });
  await step("le choix suit d'un écran à l'autre, la puce le dit, ✕ l'ôte",async()=>{
    await page.evaluate(()=>{state.recapSujet="team";navToSection("recap")});await pause(300);
    const r=await page.evaluate(()=>({puce:(document.querySelector(".lu-row")||{}).textContent||"",
      titre:document.querySelector(".rc-nav .section-title").textContent,
      parties:Array.from(document.querySelectorAll(".rc-bilan thead th")).map(e=>e.textContent).join("|")}));
    if(!/Rotation jeune/.test(r.puce)||!/Line-up « Rotation jeune »/.test(r.titre))throw new Error(JSON.stringify(r));
    if(r.parties!=="Partie|Joués|Sets|Score")throw new Error("le récap, partie par partie, sous un line-up : "+r.parties);
    await page.locator(".lu-row .chip").click();await pause(300);
    const apres=await page.evaluate(()=>({puce:!!document.querySelector(".lu-row"),lu:lineupLu(curSquad())}));
    if(apres.puce||apres.lu)throw new Error(JSON.stringify(apres));
  });
  await step("sur la partie entière, les line-ups se lisent d'un match à l'autre ; l'amical d'avant reste « sans line-up »",async()=>{
    await page.evaluate(()=>{state.evPath=null;navToSection("tournaments")});await pause();
    await page.evaluate(()=>{state.statVue="lineups";render()});await pause();
    const t=await tableau(".st-bloc");
    if(t.map(x=>x.nom).join("|")!=="Équipe A|Six de départ|Rotation jeune|#3 #4 #5 #7 #11 #12|Sans line-up")throw new Error(t.map(x=>x.nom).join("|"));
    await page.evaluate(()=>{state.cumulKind="all";state.evPath=null;navToSection("matches")});await pause();
    const m=await page.evaluate(()=>({vue:state.statVue,txt:(document.querySelector(".st-bloc")||{}).textContent||""}));
    if(!/Aucun geste relevé sous un line-up/.test(m.txt))throw new Error("amical d'avant : "+m.txt.slice(0,160));
    await page.evaluate(()=>{state.statVue="tableau";render()});
  });
  await step("une composition sans nom prend le nom du line-up qu'on crée avec ces athlètes",async()=>{
    await page.evaluate(()=>{var sq=curSquad(),st=subteamById(sq,"stA");
      st.lineups.push({id:"luEmma",name:"Emma au centre",playerIds:[__P.Léa,__P.Sofia,__P.Maya,__P.Alice,__P.Rose,__P.Emma]});
      saveNow();state.evPath=null;navToSection("tournaments");state.statVue="lineups";render()});await pause();
    const t=await tableau(".st-bloc");
    if(t.map(x=>x.nom).join("|")!=="Équipe A|Six de départ|Rotation jeune|Emma au centre|Sans line-up")throw new Error(t.map(x=>x.nom).join("|"));
  });
  await step("sous-équipe et line-up se combinent",async()=>{
    await page.evaluate(()=>{var sq=curSquad();
      sq.subteams.push({id:"stB",name:"Équipe B",playerIds:[__P.Zoé],lineups:[],roles:{},maillots:{}});
      DB=normalizeDB(DB);choisirLineupLu(curSquad(),"lu:luJeu");state.sousEquipe={};state.sousEquipe[curSquad().id]=["stA"];
      state.statVue="tableau";render()});await pause();
    const r=await page.evaluate(()=>{var sc=evScope(curSquad(),"tournaments");return {g:sumStats(scopeTeamStats(sc,null)),
      zoe:sumStats(scopeStats(sc,__P.Zoé))}});
    const att=await page.evaluate(()=>{var o=__parLineup([sessionById(curSquad(),__t1)]).luJeu;return sumStats(o.stats)});
    if(r.g!==att)throw new Error(JSON.stringify(r)+" ≠ "+att);
    await page.evaluate(()=>{state.sousEquipe={};choisirLineupLu(curSquad(),null);render()});
  });
  await step("l'export « Par line-up » dit les chiffres de l'écran",async()=>{
    await page.evaluate(()=>{state.evPath=null;navToSection("tournaments");state.statVue="lineups";state.statFam="tout";state.statMode="total";render()});await pause();
    const ecran=await tableau(".st-bloc");
    await page.locator(".st-bloc button").filter({hasText:"Exporter"}).click();await pause(300);
    const r=await page.evaluate(()=>{var x=state.modalDraft&&state.modalDraft.xp;
      var d=donneesExport(curSquad(),perimetreDe(curSquad(),"part"),"part","lineups");
      return {contenu:x&&x.contenu,cols:d.large.cols.map(c=>c.t),rows:d.large.rows.map(r=>[r[0],r[r.length-1]])}});
    if(r.contenu!=="lineups")throw new Error("contenu proposé : "+r.contenu);
    if(r.cols[0]!=="Line-up")throw new Error("colonnes : "+r.cols.slice(0,3).join("|"));
    const a=r.rows.map(x=>x[0]+"="+x[1]).join("|"),e=ecran.map(x=>x.nom+"="+x.c[12]).join("|");
    if(a!==e)throw new Error(a+" ≠ "+e);
    await page.evaluate(()=>closeModal());await pause();
  });

  say("\n── Le score à chaque changement (v7.29)");
  const relais=()=>page.evaluate(()=>{var se=sessionById(curSquad(),__t2);
    var T={};(se.terrains||[]).forEach(function(t){T[t.id]=t.lu||"c"});
    return se.sets.map(function(b){return (b.relais||[]).map(function(r){return (r.t?T[r.t]:"toutes")+"@"+(r.us==null?"?":r.us+"-"+r.them)}).join(" ")})});
  const repondre=async(us,them)=>{
    await page.fill(".relais-q input[aria-label$='nos points']",String(us));
    await page.fill(".relais-q input[aria-label$=\"points de l'adversaire\"]",String(them));
    await page.locator(".relais-q button").filter({hasText:"Noter"}).click();await pause();
  };
  await step("le set commence avec le line-up sur le terrain, à 0–0",async()=>{
    await page.evaluate(()=>{var sq=curSquad();state.sousEquipe={};choisirLineupLu(sq,null);
      var se=creerMatch(sq,{kind:"friendly",opponent:"Granby",date:"2026-11-15"});window.__t2=se.id;
      ouvrirFeuille(sq,se,null);state.inputMode="quick";render()});await pause(300);
    await puce("Six de départ");
    if(await page.locator(".relais-q").count())throw new Error("une question avant le premier point");
    await geste("Léa","atk_kill",2);
    const r=await relais();
    if(r[0]!=="luDep@0-0")throw new Error(r.join(" / "));
  });
  await step("un changement en plein set demande le score, sans bloquer la saisie",async()=>{
    await puce("Rotation jeune");
    if(!(await page.locator(".relais-q").count()))throw new Error("aucune question au changement");
    /* On relève pendant que la question attend. */
    await geste("Zoé","srv_ace",1);
    if(!(await page.locator(".relais-q").count()))throw new Error("la question a disparu au geste");
    await repondre(12,9);
    const r=await relais();
    const sc=await page.evaluate(()=>scoreSet(sessionById(curSquad(),__t2),0));
    if(r[0]!=="luDep@0-0 luJeu@12-9")throw new Error(r.join(" / "));
    if(sc.us!==12||sc.them!==9)throw new Error("le score du set ne suit pas : "+JSON.stringify(sc));
    if(await page.locator(".relais-q").count())throw new Error("la question reste après réponse");
  });
  await step("un score qui recule est refusé",async()=>{
    await puce("Six de départ");
    await geste("Maya","atk_kill",1);
    await repondre(10,9);
    if(!(await page.locator(".relais-q").count()))throw new Error("un score qui recule a été accepté");
    await repondre(18,14);
    const r=await relais();
    if(r[0]!=="luDep@0-0 luJeu@12-9 luDep@18-14")throw new Error(r.join(" / "));
  });
  await step("sortir l'une, faire entrer l'autre : un seul changement",async()=>{
    /* Rose sort, Zoé entre : une composition qu'aucun line-up ne nomme. */
    await page.locator(".court-chip").click();await pause();
    await page.locator(".court-toggle").filter({hasText:"Rose"}).click();await pause(120);
    await page.locator(".court-toggle").filter({hasText:"Zoé"}).click();await pause(120);
    await page.locator(".court-chip").click();await pause();
    await repondre(20,17);
    await geste("Zoé","srv_in",1);
    const r=await relais();
    if(r[0]!=="luDep@0-0 luJeu@12-9 luDep@18-14 c@20-17")throw new Error(r.join(" / "));
  });
  await step("un changement sans score laisse ses passages sans score",async()=>{
    await puce("Rotation jeune");
    await page.locator(".relais-q button").filter({hasText:"Sans score"}).click();await pause();
    await geste("Sofia","pas_att",2);
    /* Fin du set 1 à 25–21 ; le set 2, tout entier sous « Rotation jeune », 25–23. */
    await page.evaluate(()=>{var sq=curSquad(),se=sessionById(sq,__t2);poserScore(se,0,25,21);ajouterSet(se);state.feuille.idx=1;render()});await pause();
    await puce("Six de départ");await puce("Rotation jeune");
    if(await page.locator(".relais-q").count())throw new Error("une question avant le premier point du set 2");
    await geste("Alice","atk_kill",2);
    await page.evaluate(()=>{var sq=curSquad(),se=sessionById(sq,__t2);poserScore(se,1,25,23);terminerMatch(sq,se);state.feuille=null;saveNow()});
    const r=await relais();
    if(r[0]!=="luDep@0-0 luJeu@12-9 luDep@18-14 c@20-17 luJeu@?"||r[1]!=="luJeu@0-0")throw new Error(r.join(" / "));
  });
  /* Le score de chaque groupe, refait ici depuis les relais. */
  await page.evaluate(()=>{
    window.__scoreRelais=function(sessions){
      var out={};
      sessions.forEach(function(se){
        var T={};(se.terrains||[]).forEach(function(t){T[t.id]=t});
        se.sets.forEach(function(b,i){
          var R=b.relais||[],fin=se.result.sets[i]||{us:0,them:0};
          R.forEach(function(r,k){
            var n=R[k+1],a=n?{us:n.us,them:n.them}:{us:fin.us,them:fin.them};
            var t=r.t&&T[r.t],cle=t?(t.lu||"c"):"toutes";
            var o=out[cle]||(out[cle]={p:0,c:0,x:0});
            if(r.us==null||a.us==null){o.x++;return}
            o.p+=a.us-r.us;o.c+=a.them-r.them;
          });
        });
      });
      return out;
    };
  });
  await step("la comparaison dit le score de chaque line-up, recalculé depuis les relais",async()=>{
    await page.evaluate(()=>{state.statVue="lineups";state.statFam="tout";state.statMode="total";state.tabTri={};voirSession(curSquad(),__t2)});await pause(300);
    const t=await tableau(".st-bloc");
    const att=await page.evaluate(()=>__scoreRelais([sessionById(curSquad(),__t2)]));
    function ligne(nom){return t.filter(x=>x.nom===nom)[0]}
    const dep=ligne("Six de départ"),jeu=ligne("Rotation jeune"),eq=t[0];
    if(!dep||!jeu)throw new Error(t.map(x=>x.nom).join("|"));
    if(dep.c.slice(0,3).join(" ")!==att.luDep.p+" "+att.luDep.c+" +"+(att.luDep.p-att.luDep.c))throw new Error("Six de départ : "+dep.c.slice(0,3).join(" ")+" ≠ "+JSON.stringify(att.luDep));
    if(dep.c[0]!=="14"||dep.c[1]!=="12")throw new Error("Six de départ : "+dep.c.slice(0,3).join(" "));
    if(jeu.c.slice(0,2).join(" ")!==att.luJeu.p+" "+att.luJeu.c||jeu.c[0]!=="31"||jeu.c[1]!=="28")throw new Error("Rotation jeune : "+jeu.c.slice(0,3).join(" "));
    if(!/1 passage sans score/.test(jeu.sub))throw new Error("sous-titre : "+jeu.sub);
    if(eq.c[0]!=="50"||eq.c[1]!=="44")throw new Error("l'équipe dit le score des sets : "+eq.c.slice(0,3).join(" "));
    const compo=t.filter(x=>/^#/.test(x.nom))[0];
    if(!compo||compo.c[0]!=="—")throw new Error("la composition sans score : "+(compo?compo.c.slice(0,3).join(" "):"absente"));
  });
  await step("sous un line-up, les chiffres-clés disent son score",async()=>{
    await page.locator(".st-bloc .st-table tbody tr").filter({hasText:"Rotation jeune"}).locator(".st-btn").click();await pause(300);
    const k=await page.evaluate(()=>{var x=Array.from(document.querySelectorAll(".ev-nav .kpi")).filter(e=>e.querySelector(".k-lbl").textContent==="Score")[0];
      return x?x.querySelector(".k-val").textContent+" | "+x.querySelector(".k-hint").textContent:""});
    if(!/^31–28 \| \+3 d'écart · 1 sans score/.test(k))throw new Error(k);
    await page.evaluate(()=>{choisirLineupLu(curSquad(),null);state.statVue="tableau";render()});
  });
  await step("la page du set dit ses passages",async()=>{
    await page.evaluate(()=>{var p=evPath();p.setIdx=0;render()});await pause();
    const r=await page.evaluate(()=>Array.from(document.querySelectorAll(".nr-static .nr-sub")).map(e=>e.textContent).join(" | "));
    if(!/de 0–0 à 12–9 · 12–9 \(\+3\)/.test(r)||!/score non noté/.test(r))throw new Error(r);
    await page.evaluate(()=>{var p=evPath();p.setIdx=null;render()});
  });
  await step("la fenêtre du set corrige un changement ; le retirer rend ses points au line-up d'avant",async()=>{
    await page.evaluate(()=>{var sq=curSquad();ouvrirFeuille(sq,sessionById(sq,__t2),0);state.modalDraft=null;openModal("setfeuille",{idx:0})});await pause(300);
    const n=await page.locator(".modal .rl-ligne").count();
    if(n!==5)throw new Error("changements listés : "+n);
    /* Le changement sans score : à 22–19. */
    const ins=page.locator(".modal .rl-ligne").nth(4).locator("input");
    await ins.nth(0).fill("22");await ins.nth(0).dispatchEvent("change");await pause();
    await page.locator(".modal .rl-ligne").nth(4).locator("input").nth(1).fill("19");
    await page.locator(".modal .rl-ligne").nth(4).locator("input").nth(1).dispatchEvent("change");await pause();
    let s1=await page.evaluate(()=>__scoreRelais([sessionById(curSquad(),__t2)]));
    if(s1.luJeu.x||s1.luJeu.p!==6+3+25||s1.c.p!==2)throw new Error(JSON.stringify(s1));
    /* La composition retirée : ses points reviennent à « Six de départ ». */
    await page.locator(".modal .rl-ligne").nth(3).locator("button").click();await pause();
    s1=await page.evaluate(()=>__scoreRelais([sessionById(curSquad(),__t2)]));
    if(s1.c||s1.luDep.p!==12+4||s1.luDep.c!==9+5)throw new Error(JSON.stringify(s1));
    await page.evaluate(()=>doUndo());await pause();
    s1=await page.evaluate(()=>__scoreRelais([sessionById(curSquad(),__t2)]));
    if(!s1.c)throw new Error("« Annuler » ne rend pas le changement");
    await page.evaluate(()=>closeModal());await pause();
  });
  await step("corriger un match fini ne note aucun changement",async()=>{
    const avant=await relais();
    await puce("Six de départ");await geste("Rose","def_ok",1);await puce("Toutes");
    const apres=await relais();
    if(avant.join("/")!==apres.join("/")||await page.locator(".relais-q").count())throw new Error(avant.join("/")+" → "+apres.join("/"));
    await page.evaluate(()=>{state.feuille=null;saveNow()});
  });
  await step("le récap, sous un line-up, dit son score ; l'export « Par line-up » le porte",async()=>{
    await page.evaluate(()=>{choisirLineupLu(curSquad(),"lu:luJeu");state.recapSujet="team";navToSection("recap")});await pause(300);
    const r=await page.evaluate(()=>Array.from(document.querySelectorAll(".rc-bilan tbody tr")).map(tr=>tr.textContent).join(" | "));
    if(!/Matchs.*34–30/.test(r))throw new Error(r);
    await page.evaluate(()=>{choisirLineupLu(curSquad(),null);state.cumulKind="all";state.evPath=null;navToSection("matches");state.statVue="lineups";render()});await pause();
    const x=await page.evaluate(()=>{var d=donneesExport(curSquad(),perimetreDe(curSquad(),"part"),"part","lineups");
      return {cols:d.large.cols.slice(0,5).map(c=>c.t).join("|"),jeu:d.large.rows.filter(r=>r[0]==="Rotation jeune")[0]}});
    if(x.cols!=="Line-up|Sous-équipe ou composition|Pts +|Pts −|+/−"||!x.jeu||x.jeu[2]!==34||x.jeu[3]!==30)throw new Error(JSON.stringify(x));
    await page.evaluate(()=>{state.statVue="tableau";render()});
  });

  say("\n── Le line-up sur le terrain (v7.29)");
  const zones=()=>page.evaluate(()=>{var lu=lineupParId(curSquad(),"luDep").lu,o={};
    Object.keys(lu.positions||{}).forEach(function(z){o[z]=playerById(lu.positions[z]).firstName});
    return {pos:o,lib:lu.libero?playerById(lu.libero).firstName:""}});
  const zoneVal=async(z,nom)=>{
    const v=await page.evaluate(([z,nom])=>{var s=document.querySelector(".modal select[aria-label^='Zone "+z+"']");
      var o=Array.from(s.options).filter(function(o){return o.value===(__P[nom]||"")})[0];return o?o.value:null},[z,nom]);
    if(v==null)throw new Error(nom+" absente de la zone "+z);
    await page.selectOption(".modal select[aria-label^='Zone "+z+"']",v);await pause(100);
  };
  await step("chaque athlète reçoit sa zone dans la fenêtre du line-up ; choisir une placée échange les deux",async()=>{
    await page.evaluate(()=>{var sq=curSquad(),x=lineupParId(sq,"luDep");state.tab="players";state.playersPane="subteams";ouvrirLineup(x.st,x.lu)});await pause(300);
    for(const [z,n] of [["1","Sofia"],["2","Alice"],["3","Maya"],["4","Léa"],["5","Rose"]])await zoneVal(z,n);
    await page.selectOption(".modal select[aria-label='Libéro']",await page.evaluate(()=>__P.Jade));await pause(100);
    /* Léa, déjà en 4, choisie en 1 : Sofia part en 4. */
    await zoneVal("1","Léa");
    await page.click("#modalOk");await pause(300);
    const r=await zones();
    if(JSON.stringify(r.pos)!==JSON.stringify({"1":"Léa","2":"Alice","3":"Maya","4":"Sofia","5":"Rose"})||r.lib!=="Jade")throw new Error(JSON.stringify(r));
  });
  await step("« ↻ Tourner » suit le sens des rotations : la 2 sert, la 1 passe en 6",async()=>{
    await page.evaluate(()=>{var sq=curSquad(),x=lineupParId(sq,"luDep");ouvrirLineup(x.st,x.lu)});await pause(300);
    await page.locator(".modal button").filter({hasText:"Tourner"}).click();await pause();
    await page.click("#modalOk");await pause(300);
    const r=await zones();
    if(JSON.stringify(r.pos)!==JSON.stringify({"1":"Alice","2":"Maya","3":"Sofia","4":"Rose","6":"Léa"}))throw new Error(JSON.stringify(r.pos));
  });
  await step("la carte de la sous-équipe montre le terrain du line-up",async()=>{
    await page.evaluate(()=>{state.tab="players";state.playersPane="subteams";render()});await pause(300);
    const r=await page.evaluate(()=>Array.from(document.querySelectorAll(".lu-mini .lum-rang")).map(e=>e.textContent).join(" / "));
    /* Devant 4 3 2, derrière 5 6 1 ; la zone 5 est vide depuis la rotation. */
    if(r.replace(/\s/g,"")!=="#4#12#3/·#7#5")throw new Error(r);
  });
  await step("dans la feuille, le line-up se dispose à ses zones, et « ↻ » suit les rotations",async()=>{
    await page.evaluate(()=>{var sq=curSquad();var se=creerMatch(sq,{kind:"friendly",opponent:"Lévis",date:"2026-11-22"});window.__t3=se.id;
      ouvrirFeuille(sq,se,null);state.inputMode="quick";render()});await pause(300);
    await puce("Six de départ");
    const vue=async()=>await page.evaluate(()=>Array.from(document.querySelectorAll(".player-court .pc-rang .pc-zone")).map(z=>z.querySelector(".pc-z").textContent+":"+((z.querySelector(".chip-name")||{}).textContent||"-")).join(" "));
    let v=await vue();
    if(v!=="4:Rose 3:Sofia 2:Maya 5:- 6:Léa 1:Alice")throw new Error(v);
    const lib=await page.evaluate(()=>Array.from(document.querySelectorAll(".player-court .pc-autres .pc-zone")).map(z=>z.textContent).join("|"));
    if(!/^L.*Jade/.test(lib))throw new Error("libéro : "+lib);
    await page.locator(".player-court .pc-btn").filter({hasText:"↻"}).click();await pause();
    v=await vue();
    if(v!=="4:- 3:Rose 2:Sofia 5:Léa 6:Alice 1:Maya")throw new Error("après ↻ : "+v);
    await page.locator(".player-court .pc-btn").filter({hasText:"Départ"}).click();await pause();
    v=await vue();
    if(v!=="4:Rose 3:Sofia 2:Maya 5:- 6:Léa 1:Alice")throw new Error("Départ : "+v);
    /* Une puce placée relève comme une autre. */
    await page.locator(".player-court .player-chip").filter({hasText:"Sofia"}).click();await pause();
    if(await page.evaluate(()=>state.quickPlayer)!==await page.evaluate(()=>__P.Sofia))throw new Error("la puce ne choisit pas l'athlète");
    await page.evaluate(()=>{var sq=curSquad();supprimerMatch(sq,sessionById(sq,__t3));state.feuille=null;saveNow()});
  });
  await step("une athlète retirée du line-up quitte sa zone ; les positions survivent à la normalisation",async()=>{
    await page.evaluate(()=>{var sq=curSquad(),x=lineupParId(sq,"luDep");ouvrirLineup(x.st,x.lu)});await pause(300);
    await page.locator(".modal .court-toggle").filter({hasText:"Rose"}).click();await pause();
    await page.click("#modalOk");await pause(300);
    await page.evaluate(()=>{DB=normalizeDB(DB);render()});
    const r=await zones();
    if(JSON.stringify(r.pos)!==JSON.stringify({"1":"Alice","2":"Maya","3":"Sofia","6":"Léa"})||r.lib!=="Jade")throw new Error(JSON.stringify(r));
  });
  await step("rien ne déborde à 320 px : la fenêtre du line-up, la question du changement, le terrain de la feuille",async()=>{
    await page.setViewportSize({width:320,height:640});await pause(200);
    await page.evaluate(()=>{var sq=curSquad(),x=lineupParId(sq,"luDep");ouvrirLineup(x.st,x.lu)});await pause(300);
    const m=await page.evaluate(()=>{var b=document.querySelector(".modal");return b.scrollWidth>b.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1});
    if(m)throw new Error("la fenêtre du line-up déborde");
    const petits=await page.evaluate(()=>Array.from(document.querySelectorAll(".modal select")).filter(e=>parseFloat(getComputedStyle(e).fontSize)<16).length);
    if(petits)throw new Error(petits+" menu(s) sous 16 px");
    await page.evaluate(()=>closeModal());await pause();
    await page.evaluate(()=>{var sq=curSquad();var se=creerMatch(sq,{kind:"friendly",opponent:"Essai",date:"2026-11-29"});window.__t4=se.id;
      ouvrirFeuille(sq,se,null);state.inputMode="quick";render()});await pause(300);
    await puce("Six de départ");await geste("Léa","atk_kill",1);await puce("Rotation jeune");await pause();
    if(!(await page.locator(".relais-q").count()))throw new Error("la question n'est pas là");
    if(await deborde())throw new Error("la feuille déborde avec la question");
    await page.locator(".relais-q button").filter({hasText:"Sans score"}).click();await pause();
    await puce("Six de départ");await pause();
    if(await deborde())throw new Error("le terrain de la feuille déborde");
    await page.evaluate(()=>{var sq=curSquad();supprimerMatch(sq,sessionById(sq,__t4));state.feuille=null;saveNow()});
    await page.setViewportSize({width:375,height:667});
  });

  say("\n── Ce qui doit tenir");
  await step("le terrain survit au rechargement",async()=>{
    const avant=await page.evaluate(()=>JSON.stringify({t:sessionById(curSquad(),__t1).terrains,l:sessionById(curSquad(),__t1).sets.map(function(b){return b.entries.map(function(x){return (x.terrain||"")+sumStats(x.stats)})})}));
    await page.evaluate(()=>{window.__sauve={P:__P,t1:__t1,am:__am};localStorage.setItem("__lu_test",JSON.stringify(window.__sauve))});
    await rechargerEtOuvrir(page,300);
    await page.evaluate(()=>{var o=JSON.parse(localStorage.getItem("__lu_test"));window.__P=o.P;window.__t1=o.t1;window.__am=o.am});
    const apres=await page.evaluate(()=>JSON.stringify({t:sessionById(curSquad(),__t1).terrains,l:sessionById(curSquad(),__t1).sets.map(function(b){return b.entries.map(function(x){return (x.terrain||"")+sumStats(x.stats)})})}));
    if(avant!==apres)throw new Error(avant+" → "+apres);
    const probs=await page.evaluate(()=>checkV7(DB));
    if(probs.length)throw new Error(probs.join(" / "));
  });
  await step("la ventilation pose le total d'un set sans toucher aux autres sets",async()=>{
    const r=await page.evaluate(()=>{var sq=curSquad(),se=sessionById(sq,__t1);
      var tot=se.entries.filter(function(e){return e.playerId===__P.Sofia})[0].stats.pas_att;
      /* Sofia a 4 passes au set 1, sur deux lignes ; on les ramène à 3. */
      var v=splitMove(se,__P.Sofia,"pas_att",0,3);
      var s1=0;se.sets[0].entries.forEach(function(x){if(x.playerId===__P.Sofia)s1+=x.stats.pas_att});
      var tot2=0;se.sets.forEach(function(b){b.entries.forEach(function(x){if(x.playerId===__P.Sofia)tot2+=x.stats.pas_att})});
      reconcileSessionTotals(se);
      var reste=se.sets.filter(function(b){return b.reconciled}).length;
      return {tot:tot,v:v,s1:s1,reste:reste}});
    if(r.tot!==4||r.v!==3||r.s1!==3||r.reste!==1)throw new Error(JSON.stringify(r));
  });
  await step("rien ne déborde à 320 px : la comparaison et la puce",async()=>{
    await page.setViewportSize({width:320,height:640});await pause(200);
    await page.evaluate(()=>{choisirLineupLu(curSquad(),"lu:luDep");state.evPath=null;navToSection("tournaments");state.statVue="lineups";render()});await pause(300);
    if(await deborde())throw new Error("la partie déborde");
    const lu=await page.evaluate(()=>{var r=document.querySelector(".lu-row");return r?r.getBoundingClientRect().right<=window.innerWidth+1:false});
    if(!lu)throw new Error("la puce du line-up sort de l'écran");
    await page.evaluate(()=>{choisirLineupLu(curSquad(),null);state.statVue="tableau";render()});
    await page.setViewportSize({width:375,height:667});
  });

  say("\n"+PASS+" contrôles réussis.");
  if(ERRORS.length){say("❌ "+ERRORS.length+" problème(s):");ERRORS.forEach(e=>say("   "+e));}
  else say("✅ Aucun problème");
  await b.close();
  process.exit(ERRORS.length?1:0);
})();
