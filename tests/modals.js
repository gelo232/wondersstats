const {chromium}=require("playwright");
const {nouveauContexte,sansRacine,franchirGarde,accepterDialogue}=require("./gate-helper");
const fs=require("fs");
const LOG=process.env.LOG_FILE||"";
const say=(m)=>{console.log(m);if(LOG)try{fs.appendFileSync(LOG,m+"\n")}catch(e){}};
const BASE=process.env.BASE_URL||"http://127.0.0.1:8899";
const EXE=process.env.CHROMIUM_PATH||undefined;
const ERRORS=[];let PASS=0;
(async()=>{
  const b=await chromium.launch(EXE?{executablePath:EXE}:{});
  const ctx=await nouveauContexte(b,{viewport:{width:414,height:896}});
  ctx.setDefaultTimeout(8000);
  await sansRacine(ctx);            /* système non fondé : on le fonde nous-mêmes */
  const page=await ctx.newPage();
  page.on("pageerror",e=>ERRORS.push("PAGEERROR: "+e.message));
  page.on("console",m=>{if(m.type()==="error")ERRORS.push("CONSOLE: "+m.text())});
  /* Depuis la v7 les confirmations sont maison : plus d'événement
     `dialog` natif. On garde le capteur pour qu'une boîte native qui
     reviendrait par mégarde ne bloque pas la suite. */
  page.on("dialog",d=>d.accept());
  /* v4 : les écrans entraîneur vivent dans un contexte (équipe, rôle). */
  const asCoach=async(teamName)=>{
    await page.evaluate((teamName)=>{
      var t=null;
      DB.teams.forEach(function(x){if(!t&&(!teamName||x.name===teamName))t=x});
      if(!t)return;
      var m=me();
      if(m&&!DB.assignments.some(function(a){return a.personId===m.id&&a.teamId===t.id&&a.role==="coach"}))
        DB.assignments.push(mkAssignment(m.id,t.id,"coach"));
      switchCtx({role:"coach",teamId:t.id});
    },teamName||null);
    await page.waitForTimeout(200);
  };
  const asSelector=async(teamName)=>{
    await page.evaluate((teamName)=>{
      var t=null;
      DB.teams.forEach(function(x){if(!t&&(!teamName||x.name===teamName))t=x});
      if(!t)return;
      var m=me();
      if(m&&!DB.assignments.some(function(a){return a.personId===m.id&&a.teamId===t.id&&a.role==="selector"}))
        DB.assignments.push(mkAssignment(m.id,t.id,"selector"));
      switchCtx({role:"selector",teamId:t.id});
    },teamName||null);
    await page.waitForTimeout(200);
  };
  const step=async(n,f)=>{try{await f();PASS++;say("  ✓ "+n)}catch(e){say("  ✗ "+n+" → "+e.message);ERRORS.push(n+": "+e.message)}};

  await page.goto(BASE+"/index.html");
  await franchirGarde(page);
  await page.evaluate(()=>localStorage.clear());
  await page.reload(); await franchirGarde(page);await page.waitForTimeout(300);
  await asCoach();
  await page.evaluate(()=>{
    const s=curSquad();
    [["Léa","Tremblay","7","OH"],["Sofia","Nguyen","12","S"],["Maya","Roy","3","MB"]].forEach(([f,l,n,pos])=>{
      const p=mkDbPlayer({firstName:f,lastName:l});DB.players.push(p);
      const e=mkRosterEntry(p.id,n,pos);e.status="selected";s.roster.push(e);
      curTeam().playerIds.push(p.id);
    });
    saveNow();render();
  });
  await page.waitForTimeout(150);

  // Chaque modale doit s'ouvrir, se rendre sans erreur, puis se fermer proprement
  const cases=[
    ["newseason",   ()=>openModal("newseason")],
    ["editseason",  ()=>openModal("editseason",curSeason().id)],
    ["newteam",     ()=>openModal("newteam")],
    ["editteam",    ()=>openModal("editteam",curTeamRecord().id)],
    ["ctxpicker",   ()=>openModal("ctxpicker")],
    ["whoami",      ()=>openModal("whoami")],
    ["newperson",   ()=>openModal("newperson")],
    ["editperson",  ()=>openModal("editperson",me().id)],
    ["assign",      ()=>{state.modalDraft=null;openModal("assign",me().id)}],
    ["invite",      ()=>openModal("invite",me().id)],
    ["newplayer",   ()=>openModal("newplayer")],
    ["editplayer",  ()=>openModal("editplayer",DB.players[0].id)],
    ["bulkplayers", ()=>openModal("bulkplayers")],
    /* La feuille de match (v7.14) : un nouveau relevé, la fenêtre d'un
       set, la fin du match, et la modification d'un match après coup. */
    ["nouveaumatch",()=>{state.modalDraft=null;openModal("nouveaumatch",{kind:"tournament"})}],
    ["setfeuille",  ()=>{const s=curSquad(),se=creerMatch(s,{kind:"friendly",opponent:"Essai"});
      state.feuille={seId:se.id,idx:0};state.tab="input";state.modalDraft=null;openModal("setfeuille",{idx:0})}],
    ["terminer",    ()=>{state.tab="input";state.modalDraft=null;openModal("terminer")}],
    ["editmatch",   ()=>{state.modalDraft=null;openModal("editmatch",curSquad().sessions[0].id)}],
    ["subteam",     ()=>{state.tab="input";const t=curTeam();
      if(!t.subteams.length)t.subteams.push({id:uid(),name:"Vide",playerIds:[],lineups:[]});
      ouvrirAjoutAthletes(t.subteams[0])}],
    ["lineup",      ()=>{state.tab="input";const t=curTeam();
      if(!t.subteams.length)t.subteams.push({id:uid(),name:"Vide",playerIds:[],lineups:[]});
      ouvrirLineup(t.subteams[0],null)}],
    /* v7.27 : une athlète dans une sous-équipe — rôle, numéro, retrait. */
    ["membrese",    ()=>{state.tab="players";state.playersPane="subteams";const t=curTeam();
      if(!t.subteams.length)t.subteams.push({id:uid(),name:"Vide",playerIds:[],lineups:[]});
      const st=t.subteams[0],pid=t.playerIds[0];
      if(st.playerIds.indexOf(pid)===-1)ajouterASousEquipe(t,st,[pid]);
      ouvrirMembreSE(st,pid)}],
    /* v7.27 : la sauvegarde sur votre serveur, et ses versions. */
    ["srvconfig",   ()=>{state.modalDraft=null;openModal("srvconfig")}],
    ["srvversions", ()=>{state.modalDraft=null;openModal("srvversions")}],
    ["editview",    ()=>{state.tab="selection";state.editViewId=null;state.modalSel=[];openModal("editview")}],
    ["applyreco",   ()=>{state.tab="summary";openModal("applyreco")}],
    ["newcampaign", ()=>openModal("newcampaign")],
    ["renamecampaign",()=>openModal("renamecampaign",curCampaign().id,curCampaign().name)],
    ["syncconfig",  ()=>openModal("syncconfig")],
    ["duplicateview",()=>{
      const s=curSquad(),v=mkSelectorView({name:"V",campaignId:s.activeCampaignId,seasonId:s.id});
      v.playerIds=[s.roster[0].playerId];v.data[v.playerIds[0]]=mkEntryData();
      s.selectorViews.push(v);openModal("duplicateview",v.id);
    }]
  ];
  say("\n── Ouverture / fermeture de chaque modale");
  for(const [name,fn] of cases){
    await step(name,async()=>{
      await page.evaluate(fn);await page.waitForTimeout(140);
      const n=await page.locator(".modal").count();
      if(n!==1)throw new Error(".modal count="+n);
      const t=await page.textContent(".modal");
      if(!t||t.trim().length<8)throw new Error("modale vide");
      // certaines modales de consultation se ferment par « Fermer »
      /* Le bouton qui FERME, à son nom exact : « 🗑️ Annuler ce match »
         n'en est pas un (v7.16). */
      const closeBtn=page.locator(".modal button").filter({hasText:/^\s*(Annuler|Fermer|Continuer)\s*$/}).first();
      await closeBtn.click();
      await page.waitForTimeout(120);
      const after=await page.locator(".modal").count();
      if(after!==0)throw new Error("modale non fermée");
      const leak=await page.evaluate(()=>state.modalDraft!==null||state.modalSel.length>0);
      if(leak)throw new Error("état de modale non réinitialisé");
    });
  }

  say("\n── Fonctionnement réel de quelques modales");
  await step("nouvelle joueuse : le numéro est saisi à la main",async()=>{
    await page.evaluate(()=>openModal("newplayer"));await page.waitForTimeout(140);
    await page.locator(".modal input").nth(0).fill("Alice");
    await page.locator(".modal input").nth(1).fill("Bouchard");
    await page.locator(".modal input").nth(3).fill("21");        // champ Numéro d'athlète
    await page.locator(".modal button").filter({hasText:"Ajouter"}).click();await page.waitForTimeout(200);
    const r=await page.evaluate(()=>({p:DB.players.length,r:curSquad().roster.length,num:curSquad().roster[3].number}));
    if(r.p!==4||r.r!==4)throw new Error(JSON.stringify(r));
    if(r.num!=="21")throw new Error("numéro saisi non conservé : "+r.num);
  });
  await step("une date de naissance se saisit, une date impossible est refusée",async()=>{
    await page.evaluate(()=>openModal("newplayer"));await page.waitForTimeout(140);
    await page.locator(".modal input").nth(0).fill("Rosalie");
    await page.locator(".modal input").nth(1).fill("Béland");
    await page.locator(".modal input").nth(2).fill("31/02/2011");    // le 31 février n'existe pas
    await page.locator(".modal button").filter({hasText:"Ajouter"}).click();await page.waitForTimeout(200);
    if(await page.locator(".modal").count()!==1)throw new Error("la modale aurait dû rester ouverte");
    if(await page.evaluate(()=>DB.players.length)!==4)throw new Error("fiche créée malgré la date");
    await page.locator(".modal input").nth(2).fill("26/10/2011");
    await page.locator(".modal button").filter({hasText:"Ajouter"}).click();await page.waitForTimeout(220);
    const r=await page.evaluate(()=>{
      const p=DB.players.filter(x=>x.firstName==="Rosalie")[0];
      return {date:p.birthDate,an:p.birthYear,lu:fmtBirth(p)};
    });
    if(r.date!=="2011-10-26"||r.an!=="2011")throw new Error(JSON.stringify(r));
    if(r.lu!=="26/10/2011")throw new Error("relecture="+r.lu);
    /* La fiche rouverte affiche la date telle qu'on l'a écrite. */
    await page.evaluate(()=>{
      const p=DB.players.filter(x=>x.firstName==="Rosalie")[0];openModal("editplayer",p.id);
    });
    await page.waitForTimeout(160);
    const champ=await page.locator(".modal input").nth(2).inputValue();
    if(champ!=="26/10/2011")throw new Error("champ pré-rempli : "+champ);
    await page.locator(".modal button").filter({hasText:"Annuler"}).click();await page.waitForTimeout(120);
    await page.evaluate(()=>{
      const p=DB.players.filter(x=>x.firstName==="Rosalie")[0];
      squadsOf(p.id).forEach(sq=>removeFromSquad(sq,p.id));
      DB.players=DB.players.filter(x=>x.firstName!=="Rosalie");saveNow();render();
    });
    await page.waitForTimeout(150);
  });
  await step("ajout en lot : une ligne fautive n'écrit aucune fiche",async()=>{
    /* 41, et non 21 : Alice Bouchard porte le 21 depuis le contrôle
       précédent, et le lot refuse désormais un dossard déjà pris — comme
       la fiche unique le faisait déjà. Le numéro est la seule information
       transmise aux sélectionneurs ; deux athlètes qui le partagent
       rendent chaque relevé ambigu. */
    const avant=await page.evaluate(()=>DB.players.length);
    await page.evaluate(()=>openModal("bulkplayers"));await page.waitForTimeout(140);
    await page.locator(".modal textarea").fill("Bonne Ligne 2010 41\nMauvaise Ligne 31/02/2011");
    await page.locator(".modal button").filter({hasText:"Ajouter"}).click();await page.waitForTimeout(220);
    if(await page.locator(".modal").count()!==1)throw new Error("le lot fautif est passé");
    const apres=await page.evaluate(()=>DB.players.length);
    if(apres!==avant)throw new Error("fiches écrites malgré la ligne fautive : "+avant+" → "+apres);
    await page.locator(".modal textarea").fill("Bonne Ligne 2010 41\nAutre Ligne 04/03/2012");
    await page.locator(".modal button").filter({hasText:"Ajouter"}).click();await page.waitForTimeout(250);
    const r=await page.evaluate(()=>DB.players.slice(-2).map(p=>p.firstName+":"+(p.birthDate||"—")+"/"+p.birthYear));
    if(r.join(",")!=="Bonne:—/2010,Autre:2012-03-04/2012")throw new Error("lot corrigé : "+r.join(","));
    await page.evaluate(()=>{
      ["Bonne","Autre"].forEach(f=>{
        const p=DB.players.filter(x=>x.firstName===f)[0];
        if(p){squadsOf(p.id).forEach(sq=>removeFromSquad(sq,p.id));
          DB.players=DB.players.filter(x=>x.id!==p.id)}
      });
      saveNow();render();
    });
    await page.waitForTimeout(150);
  });
  await step("un numéro déjà pris est refusé",async()=>{
    await page.evaluate(()=>openModal("newplayer"));await page.waitForTimeout(140);
    await page.locator(".modal input").nth(0).fill("Doublon");
    await page.locator(".modal input").nth(3).fill("7");          // déjà porté par Léa
    await page.locator(".modal button").filter({hasText:"Ajouter"}).click();await page.waitForTimeout(200);
    const open=await page.locator(".modal").count();
    if(open!==1)throw new Error("la modale aurait dû rester ouverte");
    const n=await page.evaluate(()=>DB.players.length);
    if(n!==4)throw new Error("joueuse créée malgré le doublon");
    await page.locator(".modal button").filter({hasText:"Annuler"}).click();await page.waitForTimeout(120);
  });
  await step("créer une sous-équipe vide, la remplir, puis un line-up qu'on applique",async()=>{
    await page.evaluate(()=>{state.tab="input";const t=curTeam();t.subteams=[];
      t.subteams.push({id:uid(),name:"Équipe A",playerIds:[],lineups:[]});
      ouvrirAjoutAthletes(t.subteams[0])});
    await page.waitForTimeout(140);
    await page.locator(".modal .court-toggle").nth(0).click();
    await page.locator(".modal .court-toggle").nth(1).click();
    await page.locator(".modal button").filter({hasText:"Ajouter"}).click();await page.waitForTimeout(200);
    const st=await page.evaluate(()=>curTeam().subteams);
    if(st.length!==1||st[0].playerIds.length!==2)throw new Error(JSON.stringify(st));
    await page.evaluate(()=>{const t=curTeam();ouvrirLineup(t.subteams[0],null)});
    await page.waitForTimeout(140);
    await page.locator(".modal input").first().fill("Lineup A");
    await page.locator(".modal .court-toggle").nth(0).click();
    await page.locator(".modal .court-toggle").nth(1).click();
    await page.locator(".modal button").filter({hasText:"Créer"}).click();await page.waitForTimeout(200);
    const applied=await page.evaluate(()=>{
      const t=curTeam(),lu=t.subteams[0].lineups[0];t.lineup=lu.playerIds.slice();
      return lineupPlayers(t).length;
    });
    if(applied!==2)throw new Error("lineup="+applied);
  });
  await step("renommer l'équipe propage la copie aux squads",async()=>{
    await page.evaluate(()=>openModal("editteam",curTeamRecord().id));await page.waitForTimeout(160);
    const v=await page.locator(".modal input").first().inputValue();
    if(!v)throw new Error("nom non pré-rempli");
    await page.locator(".modal input").first().fill("U15 Wonders");
    await page.locator(".modal button").filter({hasText:"Enregistrer"}).click();await page.waitForTimeout(220);
    const r=await page.evaluate(()=>({team:curTeamRecord().name,squad:curSquad().name}));
    if(r.team!=="U15 Wonders")throw new Error("équipe="+r.team);
    if(r.squad!=="U15 Wonders")throw new Error("copie du squad non rafraîchie : "+r.squad);
  });
  await step("la saison ne porte pas de catégorie, l'équipe oui",async()=>{
    await page.evaluate(()=>{state.modalDraft=null;openModal("newseason")});
    await page.waitForTimeout(160);
    if(/Catégorie/.test(await page.textContent(".modal")))
      throw new Error("la modale de saison propose encore une catégorie");
    await page.evaluate(()=>closeModal());await page.waitForTimeout(120);
    await page.evaluate(()=>{state.modalDraft=null;openModal("editteam",curTeamRecord().id)});
    await page.waitForTimeout(160);
    if(!/Catégorie/.test(await page.textContent(".modal")))
      throw new Error("la modale d'équipe a perdu sa catégorie");
    await page.evaluate(()=>closeModal());await page.waitForTimeout(120);
    /* Le champ n'est plus écrit, et une valeur héritée d'une base
       existante ne s'affiche plus nulle part. */
    const r=await page.evaluate(()=>{
      /* Une valeur que rien d'autre ne peut porter : l'équipe s'appelle
         « U15 Wonders », son nom ne doit pas faire passer le test. */
      curSeason().category="ZZ9";curTeamRecord().category="U16";render();
      const barres=Array.prototype.map.call(document.querySelectorAll(".ctx-bar"),
        function(x){return x.textContent}).join("|");
      const neuve=mkSeason("Témoin");
      delete curSeason().category;
      return {ecrit:"category" in neuve,saison:barres.indexOf("ZZ9")!==-1,
        equipe:curTeamRecord().category};
    });
    if(r.ecrit)throw new Error("mkSeason porte encore une catégorie");
    if(r.saison)throw new Error("une catégorie de saison s'affiche encore");
    if(r.equipe!=="U16")throw new Error("la catégorie de l'équipe a bougé : "+r.equipe);
    await page.waitForTimeout(120);
  });
  await step("nouvelle saison reprenant l'effectif précédent",async()=>{
    const teamName=await page.evaluate(()=>curTeamRecord().name);
    await page.evaluate(()=>openModal("newseason"));await page.waitForTimeout(140);
    await page.locator(".modal input").first().fill("Saison suivante");
    await page.locator(".modal select").last().selectOption({index:1});   // « Effectif de départ »
    await page.locator(".modal button").filter({hasText:"Créer"}).click();await page.waitForTimeout(220);
    const r=await page.evaluate(()=>({
      n:DB.seasons.length,name:curSeason().name,roster:curSquad().roster.length,
      statuses:curSquad().roster.map(e=>e.status).join(","),
      nums:curSquad().roster.map(e=>e.number).join(","),
      players:DB.players.length
    }));
    if(r.n!==2||r.name!=="Saison suivante")throw new Error(JSON.stringify(r));
    const camp=await page.evaluate(()=>({n:curSquad().campaigns.length,kind:curSquad().campaigns[0].kind}));
    if(camp.n!==1||camp.kind!=="tryout")throw new Error("campagne initiale absente : "+JSON.stringify(camp));
    if(r.roster!==4)throw new Error("roster repris="+r.roster);
    if(r.statuses!=="candidate,candidate,candidate,candidate")throw new Error("statuts="+r.statuses);
    if(r.players!==4)throw new Error("base dupliquée: "+r.players);
  });

  say("\n── Sélection multiple : convocation et base du club");
  await step("retirer plusieurs convocations d'un coup",async()=>{
    await page.evaluate(()=>{state.tab="players";state.playersPane="roster";pickStart("roster")});
    await page.waitForTimeout(200);
    const n=await page.locator(".pick-box").count();
    if(n!==4)throw new Error("lignes cochables="+n);
    await page.locator(".list-row").nth(0).click();
    await page.locator(".list-row").nth(1).click();
    await page.waitForTimeout(150);
    const c=await page.textContent("#pickCount");
    if(!/2 sélectionnées/.test(c||""))throw new Error("compteur="+c);
    await page.locator(".pick-act").filter({hasText:"Retirer"}).click();
    await accepterDialogue(page);
    const r=await page.evaluate(()=>({roster:curSquad().roster.length,base:DB.players.length,pick:state.pickMode}));
    if(r.roster!==2)throw new Error("roster="+r.roster);
    if(r.base!==4)throw new Error("la base du club a perdu des fiches : "+r.base);
    if(r.pick)throw new Error("mode sélection non quitté");
  });
  await step("le retrait annonce ce qu'il emporte avant d'agir",async()=>{
    /* Une retenue, des compteurs en cours de saisie : le cas où le retrait
       n'est plus anodin. */
    await page.evaluate(()=>{
      const s=curSquad(),e=s.roster[0];
      setRosterStatus(s,e,"selected");
      statsOf(s,e.playerId).atk_kill=3;
      const v=mkSelectorView({name:"Vue A",campaignId:s.activeCampaignId});
      v.playerIds=s.roster.map(x=>x.playerId);
      v.playerIds.forEach(pid=>{v.data[pid]=mkEntryData()});
      s.selectorViews.push(v);
      state.tab="players";state.playersPane="roster";pickStart("roster");
    });
    await page.waitForTimeout(200);
    await page.locator(".pill").filter({hasText:"Toutes"}).first().click();
    await page.waitForTimeout(200);
    const avert=await page.textContent("#pickWarn");
    if(!/retenue/.test(avert||""))throw new Error("avertissement muet : "+avert);
    if(!/compteurs/.test(avert||""))throw new Error("compteurs non signalés : "+avert);
  });
  await step("vider la convocation ne laisse aucune référence orpheline",async()=>{
    await page.locator(".pick-act").filter({hasText:"Retirer"}).click();
    const dlg=await accepterDialogue(page);
    if(!/retenue sort de l'effectif/.test(dlg))throw new Error("confirmation muette : "+dlg);
    const r=await page.evaluate(()=>{
      const s=curSquad();
      return {roster:s.roster.length,effectif:curTeam().playerIds.length,
        stats:Object.keys(s.stats).length,
        vue:s.selectorViews[0].playerIds.length,
        donnees:Object.keys(s.selectorViews[0].data).length,
        base:DB.players.length,
        vide:DB.log.filter(l=>/Convocation vidée/.test(l.text)).length};
    });
    if(r.roster!==0)throw new Error("roster="+r.roster);
    if(r.effectif!==0)throw new Error("effectif orphelin="+r.effectif);
    if(r.stats!==0)throw new Error("compteurs orphelins="+r.stats);
    if(r.vue!==0||r.donnees!==0)throw new Error("vue orpheline="+r.vue+"/"+r.donnees);
    if(r.base!==4)throw new Error("la base du club a perdu des fiches : "+r.base);
    if(r.vide!==1)throw new Error("journal : "+r.vide+" ligne(s) de vidage au lieu d'une");
  });
  await step("convoquer en lot depuis la base, dans l'ordre choisi",async()=>{
    await page.evaluate(()=>{
      const an={"Léa":"2011","Sofia":"2009","Maya":"2012"};       // Alice : fiche sans année
      DB.players.forEach(p=>{p.birthYear=an[p.firstName]||""});
      state.tab="players";state.playersPane="db";
      /* v7 : la base passe par la barre de liste partagée. « age/asc »
         range les plus âgées d'abord, comme l'ancien « birth/old ». */
      state.lists=state.lists||{};
      state.lists["db-players"]={q:"",sort:"age",dir:"asc",filters:{},open:false};
      pickStart("db");
    });
    await page.waitForTimeout(220);
    const ordre=await page.$$eval(".list-row .pname",els=>els.map(e=>e.textContent.split(" ")[0]).join(","));
    if(ordre!=="Sofia,Léa,Maya,Alice")throw new Error("ordre de la base : "+ordre);
    await page.locator("button").filter({hasText:/^Tout \(/}).first().click();
    await page.waitForTimeout(200);
    await page.locator(".pick-act").filter({hasText:"Convoquer"}).click();
    await page.waitForTimeout(280);
    const r=await page.evaluate(()=>({roster:curSquad().roster.length,pick:state.pickMode}));
    if(r.roster!==4)throw new Error("convoquées="+r.roster);
    if(r.pick)throw new Error("mode sélection non quitté");
  });
  await step("archiver en lot, puis réactiver",async()=>{
    await page.evaluate(()=>{state.playersPane="db";pickStart("db")});
    await page.waitForTimeout(200);
    await page.locator(".list-row").nth(0).click();
    await page.locator(".list-row").nth(1).click();
    await page.waitForTimeout(150);
    await page.locator(".pick-act").filter({hasText:"Archiver"}).click();
    await page.waitForTimeout(250);
    const arch=await page.evaluate(()=>DB.players.filter(p=>p.archived).length);
    if(arch!==2)throw new Error("archivées="+arch);
    /* Archiver ne décroche personne : la fiche rangée reste dans sa saison. */
    const roster=await page.evaluate(()=>curSquad().roster.length);
    if(roster!==4)throw new Error("archiver a touché la convocation : "+roster);
    await page.evaluate(()=>{pickStart("db")});await page.waitForTimeout(200);
    await page.locator("button").filter({hasText:/^Tout \(/}).first().click();
    await page.waitForTimeout(180);
    await page.locator(".pick-act").filter({hasText:"Réactiver"}).click();
    await page.waitForTimeout(250);
    const reste=await page.evaluate(()=>DB.players.filter(p=>p.archived).length);
    if(reste!==0)throw new Error("archivées restantes="+reste);
  });
  await step("supprimer plusieurs fiches efface jusqu'aux lignes de match",async()=>{
    await page.evaluate(()=>{
      const s=curSquad();
      const ev=mkEvent({kind:"league",name:"Journée 1",opponent:"Lions"});s.events.push(ev);
      s.sessions.unshift({id:uid(),eventId:ev.id,name:"Journée 1",date:nowISO(),result:mkResult(),
        entries:s.roster.map(e=>({playerId:e.playerId,number:e.number,name:"",position:"",
          stats:normStats({atk_kill:4})}))});
      s.submissions.push({id:uid(),campaignId:s.activeCampaignId,selectorName:"Marc",viewName:"Vue A",
        at:nowISO(),entries:s.roster.map(e=>Object.assign(mkEntryData(),{playerId:e.playerId,number:e.number}))});
      state.playersPane="db";pickStart("db");
    });
    await page.waitForTimeout(220);
    await page.locator(".list-row").nth(0).click();
    await page.locator(".list-row").nth(1).click();
    await page.waitForTimeout(150);
    const avert=await page.textContent("#pickWarn");
    if(!/historique/.test(avert||""))throw new Error("historique non signalé : "+avert);
    await page.locator(".pick-act").filter({hasText:"Supprimer"}).click();
    const dlg2=await accepterDialogue(page);
    if(!/Rien ne se récupère/.test(dlg2))throw new Error("confirmation muette : "+dlg2);
    if(!/archivez plutôt/.test(dlg2))throw new Error("l'archivage n'est pas proposé : "+dlg2);
    const r=await page.evaluate(()=>{
      const s=curSquad();
      return {base:DB.players.length,roster:s.roster.length,
        lignes:s.sessions[0].entries.length,
        soumis:s.submissions[0].entries.length,
        fantomes:computeGlobalPlayers(s).filter(p=>!playerById(p.id)).length,
        log:DB.log.filter(l=>l.kind==="player").length};
    });
    if(r.base!==2)throw new Error("base="+r.base);
    if(r.roster!==2)throw new Error("convocation="+r.roster);
    if(r.lignes!==2)throw new Error("lignes de match restantes="+r.lignes);
    if(r.soumis!==2)throw new Error("relevés d'évaluateur restants="+r.soumis);
    if(r.fantomes)throw new Error("le cumul garde "+r.fantomes+" joueuse(s) sans fiche");
    if(!r.log)throw new Error("journal sans trace de la suppression");
  });

  say("\n── Numérotation : la série sous les yeux");
  await step("la série se devine de l'effectif, et se règle",async()=>{
    await page.evaluate(()=>{
      const s=curSquad();
      /* Un effectif propre à cette section : huit convoquées, sans numéro. */
      s.roster=[];s.playerIds=[];s.numbering=null;
      for(let i=1;i<=8;i++){
        const p=mkDbPlayer({firstName:"Num"+i,lastName:"Test"});DB.players.push(p);
        s.roster.push(mkRosterEntry(p.id,"",""));
      }
      state.tab="players";state.playersPane="numbers";state.numPlayer=null;
      state.numFilter="all";saveNow();render();
    });
    await page.waitForTimeout(300);
    const auto=await page.evaluate(()=>numberingOf(curSquad()));
    if(auto.from!==1||auto.to!==8)throw new Error("série devinée : "+JSON.stringify(auto));
    /* On la règle à la main : douze chasubles, de 1 à 12. */
    await page.locator(".card input").nth(1).fill("12");
    await page.locator(".card input").nth(1).blur();
    await page.waitForTimeout(300);
    const reglee=await page.evaluate(()=>curSquad().numbering);
    if(reglee.from!==1||reglee.to!==12)throw new Error("série réglée : "+JSON.stringify(reglee));
    const t=await page.textContent(".card");
    if(!/12 numéros/.test(t))throw new Error("décompte : "+t);
  });

  await step("choisir une athlète, toucher un numéro, enchaîner",async()=>{
    await page.locator(".list-row").first().click();
    await page.waitForTimeout(300);
    const n=await page.locator(".seq-tile").count();
    if(n!==12)throw new Error("tuiles="+n);
    const nom=async()=>await page.evaluate(()=>fullName(playerById(state.numPlayer)));
    if(await nom()!=="Num1 Test")throw new Error("athlète choisie : "+await nom());
    await page.locator(".seq-tile").filter({hasText:/^5$/}).click();
    await page.waitForTimeout(280);
    /* L'écran est passé à la suivante sans numéro, sans rien demander. */
    if(await nom()!=="Num2 Test")throw new Error("pas d'enchaînement : "+await nom());
    await page.locator(".seq-tile").filter({hasText:/^6$/}).click();
    await page.waitForTimeout(280);
    if(await nom()!=="Num3 Test")throw new Error("enchaînement 2 : "+await nom());
    const r=await page.evaluate(()=>curSquad().roster.map(e=>e.number).join(","));
    if(r!=="5,6,,,,,,")throw new Error("numéros posés : "+r);
  });

  await step("un numéro pris porte le nom de qui l'a",async()=>{
    const prise=page.locator(".seq-tile.taken");
    if(await prise.count()!==2)throw new Error("tuiles prises="+await prise.count());
    const t=await prise.first().textContent();
    if(!/Num1/.test(t))throw new Error("la tuile ne nomme pas son porteur : "+t);
    /* Y compris la sienne : « elle » ne disait rien à personne. */
    const choisie=await page.evaluate(()=>state.numPlayer);
    await page.evaluate(()=>{const s=curSquad();state.numPlayer=s.roster[0].playerId;render()});
    await page.waitForTimeout(250);
    const mienne=await page.locator(".seq-tile.mine").textContent();
    if(/elle/.test(mienne)||!/Num1/.test(mienne))
      throw new Error("sa propre tuile : "+mienne);
    await page.evaluate((pid)=>{state.numPlayer=pid;render()},choisie);
    await page.waitForTimeout(200);
  });

  await step("le lui reprendre échange les deux dossards",async()=>{
    /* Num3 a besoin du 5, que porte Num1. Elle a le 9 : on échange. */
    await page.locator(".seq-tile").filter({hasText:/^9$/}).click();
    await page.waitForTimeout(280);
    await page.evaluate(()=>{
      const s=curSquad();state.numPlayer=s.roster[2].playerId;render();
    });
    await page.waitForTimeout(250);
    await page.locator(".seq-tile").filter({hasText:/^5Num1/}).click();
    await accepterDialogue(page);
    const r=await page.evaluate(()=>{
      const s=curSquad();
      return s.roster.slice(0,3).map(e=>fullName(playerById(e.playerId))+"="+(e.number||"—")).join(" ");
    });
    if(!/Num1 Test=9/.test(r)||!/Num3 Test=5/.test(r))throw new Error("échange : "+r);
  });

  await step("toucher son propre numéro le retire",async()=>{
    /* L'échange a fait passer l'écran à la suivante sans numéro : on
       revient sur Num3, qui porte le 5. */
    await page.evaluate(()=>{
      const s=curSquad();state.numPlayer=s.roster[2].playerId;render();
    });
    await page.waitForTimeout(250);
    if(!await page.locator(".seq-tile.mine").count())throw new Error("son numéro n'est pas marqué");
    await page.locator(".seq-tile.mine").click();
    await page.waitForTimeout(300);
    const n=await page.evaluate(()=>{
      const s=curSquad();return s.roster[2].number;
    });
    if(n!=="")throw new Error("numéro non retiré : "+n);
  });

  await step("numéroter tout l'effectif ne crée aucun doublon",async()=>{
    await page.evaluate(()=>{state.numPlayer=null;state.numFilter="none";render()});
    await page.waitForTimeout(250);
    for(let i=0;i<8;i++){
      const reste=await page.evaluate(()=>missingNumbers(curSquad()).length);
      if(!reste)break;
      if(!await page.locator(".list-row").count())break;
      await page.locator(".list-row").first().click();
      await page.waitForTimeout(220);
      const libre=page.locator(".seq-tile:not(.taken):not(.mine)").first();
      await libre.click();
      await page.waitForTimeout(240);
      await page.evaluate(()=>{state.numPlayer=null;render()});
      await page.waitForTimeout(180);
    }
    const r=await page.evaluate(()=>({
      sans:missingNumbers(curSquad()).length,
      dup:Object.keys(dupNumbers(curSquad())).length,
      nums:curSquad().roster.map(e=>e.number).join(",")}));
    if(r.sans)throw new Error(r.sans+" athlète(s) sans numéro : "+r.nums);
    if(r.dup)throw new Error("doublons : "+r.nums);
  });

  await step("la barre de l'athlète ne mange pas la série",async()=>{
    /* Elle vit à côté du contenu qui défile, pas dedans : collée dans un
       conteneur à padding, elle laissait passer des demi-tuiles au-dessus
       d'elle. Et ouvrir la grille ne doit pas hériter du défilement de la
       liste, sinon on tombe au milieu des numéros. */
    await page.evaluate(()=>{
      const s=curSquad();s.numbering={from:1,to:99};
      state.numPlayer=null;state.numFilter="all";render();
    });
    await page.waitForTimeout(300);
    await page.evaluate(()=>{document.querySelector(".content").scrollTop=300});
    await page.waitForTimeout(200);
    await page.locator(".list-row").first().click();
    await page.waitForTimeout(350);
    const r=await page.evaluate(()=>{
      const c=document.querySelector(".content"),head=document.querySelector(".num-head");
      const cr=c.getBoundingClientRect();
      const t1=document.querySelectorAll(".seq-tile")[0].getBoundingClientRect();
      return {dedans:c.contains(head),scroll:Math.round(c.scrollTop),
        barreAuDessus:Math.round(head.getBoundingClientRect().bottom)<=Math.round(cr.top)+1,
        premiereVisible:Math.round(t1.top)>=Math.round(cr.top)-1};
    });
    if(r.dedans)throw new Error("la barre défile avec la série");
    if(r.scroll!==0)throw new Error("la grille s'ouvre déjà défilée : "+r.scroll);
    if(!r.barreAuDessus)throw new Error("la barre chevauche le contenu");
    if(!r.premiereVisible)throw new Error("la première tuile est coupée");
    /* La série défile jusqu'au bout : le dernier numéro est atteignable. */
    await page.evaluate(()=>{const c=document.querySelector(".content");c.scrollTop=c.scrollHeight});
    await page.waitForTimeout(280);
    const fin=await page.evaluate(()=>{
      const cr=document.querySelector(".content").getBoundingClientRect();
      const ts=[...document.querySelectorAll(".seq-tile")];
      const d=ts[ts.length-1].getBoundingClientRect();
      return d.bottom<=cr.bottom+1&&d.top>=cr.top-1;
    });
    if(!fin)throw new Error("le dernier numéro de la série reste hors d'atteinte");
  });


  await ctx.close();await b.close();
  say("\n"+PASS+" contrôles réussis.");
  say(ERRORS.length?("❌ "+ERRORS.length+" problème(s):\n"+ERRORS.join("\n")):"✅ Aucun problème");
  process.exit(ERRORS.length?1:0);
})();
