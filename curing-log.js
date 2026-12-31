// "My curing log" / "Mes salaisons" (curing-log.html): follows each piece of dry-cured meat,
// from the bag to its ideal final weight. Everything is saved in this browser and, on devices
// connected with a key, in a private GitHub repository (see "GitHub" below).
(() => {
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
// Every text is written as L('English','Français')
let lang
const L=(en,fr)=>lang==='fr'?fr:en,loc=()=>L('en-CA','fr-FR')
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')
const today=()=>iso(new Date()),date=s=>new Date(s+'T12:00'),diff=(a,b)=>Math.round((date(b)-date(a))/864e5),plus=(s,n)=>{const d=date(s);d.setDate(d.getDate()+n);return iso(d)}
const show=s=>date(s).toLocaleDateString(loc(),{month:'short',day:'numeric'})
const g=n=>Math.round(n).toLocaleString(loc())+' g',few=n=>n.toLocaleString(loc(),{maximumFractionDigits:1})+' g',pc=n=>n.toLocaleString(loc(),{maximumFractionDigits:2})+L('%',' %')
const days=n=>n+' '+L(n===1?'day':'days',n<2?'jour':'jours')

// From the recipe site's curing guide. Amounts are % of the meat; bag 0 = dries at once, followed on one test piece.
const kinds={
duck:{name:['Duck breast','Magret de canard'],salt:2.5,extra:[],bag:5,lose:40,time:['2 weeks or more','2 semaines ou plus'],spice:['Pepper and spices','Poivre et épices']},
jowl:{name:['Guanciale','Guanciale'],salt:2.25,extra:[['Sugar','Sucre',1.5]],bag:5,lose:35,time:['3 to 5 weeks','3 à 5 semaines'],spice:['Pepper, bay leaf, thyme, rosemary','Poivre, laurier, thym, romarin']},
coppa:{name:['Coppa','Coppa'],salt:2.25,extra:[],bag:15,lose:35,time:['2 to 3 months','2 à 3 mois'],spice:['Pepper, garlic, bay leaf, juniper','Poivre, ail, laurier, genièvre']},
belly:{name:['Dried pork belly','Poitrine séchée'],salt:3.5,extra:[['Sugar','Sucre',.35],['Pepper','Poivre',.2]],bag:7,lose:30,time:['about 6 weeks','environ 6 semaines'],spice:['Pepper','Poivre']},
saucisson:{name:['Saucisson','Saucisson'],salt:2.5,extra:[['Sugar','Sucre',.5],['Pepper','Poivre',.25],['Granulated garlic','Ail semoule',.5]],bag:0,lose:45,time:['about 3 weeks','environ 3 semaines'],spice:['Infused red wine, pepper coating','Vin rouge infusé, enrobage au poivre']}}
// Spices people type are shown in the page's language when they are in this list, and as typed otherwise
const spices=[['pepper','poivre'],['black pepper','poivre noir'],['white pepper','poivre blanc'],['pink pepper','baies roses'],['sichuan pepper','poivre du Sichuan'],['peppercorns','poivre en grains'],['garlic','ail'],['granulated garlic','ail semoule'],['garlic powder','ail en poudre'],['onion powder','oignon en poudre'],['bay leaf','laurier'],['bay leaves','feuilles de laurier'],['bay','laurier'],['juniper','genièvre'],['juniper berries','baies de genièvre'],['thyme','thym'],['rosemary','romarin'],['sage','sauge'],['oregano','origan'],['fennel','fenouil'],['fennel seeds','graines de fenouil'],['coriander','coriandre'],['cumin','cumin'],['nutmeg','muscade'],['cloves','clous de girofle'],['cinnamon','cannelle'],['ginger','gingembre'],['mustard','moutarde'],['chili','piment'],['chilli','piment'],['chili flakes','piment en flocons'],['smoked paprika','paprika fumé'],['espelette pepper','piment d’Espelette'],['herbes de provence','herbes de Provence'],['spices','épices'],['herbs','herbes'],['sugar','sucre'],['brown sugar','cassonade'],['honey','miel'],['maple syrup','sirop d’érable'],['red wine','vin rouge'],['white wine','vin blanc'],['orange zest','zeste d’orange'],['lemon zest','zeste de citron'],['and','et']]
const inLang=text=>{const to=lang==='fr'?1:0;return text.split(/(\s*[,;+&/\n]\s*|\s+(?:and|et)\s+)/i).map(w=>{const k=w.trim().toLowerCase().replace(/'/g,'’'),t=k&&spices.find(s=>s[1-to].toLowerCase()===k)?.[to];return !t?w:/^\s/.test(w)?' '+t+' ':/^\p{Lu}/u.test(w)?t[0].toUpperCase()+t.slice(1):t}).join('')}
const kind=p=>kinds[p.k]||kinds.coppa,name=p=>p.name||L(...kind(p).name),spice=p=>p.spice?inLang(p.spice):L(...kind(p).spice)

let all=[],sel=null,mode='view'
const read=([id,p])=>({id,raw:p,k:p.k,name:p.name,spice:p.spice,note:p.note,done:!!p.done,in:p.in,fresh:+p.fresh||0,salt:+p.salt||0,lose:+p.lose||kinds[p.k]?.lose||35,cure:+p.cure||0,w:Object.entries(p.w||{}).filter(w=>DAY.test(w[0])).map(([d,v])=>[d,+v]).filter(w=>w[1]>0).sort((a,b)=>a[0]<b[0]?-1:1)})
// Saved on this device: {id: piece}, a piece's weights being {date: grams}
const DAY=/^\d{4}-\d\d-\d\d$/,KEY='curing-log',stored=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}}
const load=()=>{all=Object.entries(stored()).filter(e=>DAY.test(e[1]?.in)).map(read).sort((a,b)=>a.in<b.in?-1:a.in>b.in?1:a.id<b.id?-1:1)}
const store=log=>{localStorage.setItem(KEY,JSON.stringify(log));navigator.storage?.persist?.().catch(()=>{});load();sync()}
const put=(id,p)=>{const log=stored();if(p)log[id]=p;else delete log[id];store(log)},change=(id,part)=>put(id,{...stored()[id],...part})
const list=()=>all.filter(p=>!p.done),cur=()=>list().find(p=>p.id===sel)
const last=p=>p.w.at(-1),loss=p=>p.w.length?100*(1-last(p)[1]/p.w[0][1]):0,goal=p=>(p.w.length?p.w[0][1]:p.fresh)*(1-p.lose/100),ready=p=>p.w.length>0&&last(p)[1]<=goal(p)+.01
const eta=p=>{if(p.w.length<2||ready(p))return null;const[a,b]=p.w.slice(-2),r=(a[1]-b[1])/diff(a[0],b[0]);if(!(r>0))return null;const n=Math.ceil((b[1]-goal(p))/r);return n<400?plus(b[0],n):null}
const state=p=>{if(ready(p))return L('Ready','Prêt');if(p.w.length)return L(`${Math.round(loss(p))}% lost`,`${Math.round(loss(p))} % perdus`);const n=diff(today(),plus(p.in,p.cure));return n>0?L('Rinse in ','À rincer dans ')+days(n):n?L('Rinse now','À rincer maintenant'):L('Rinse today','À rincer aujourd’hui')}

const shape={duck:'<path d="M50 6C78 16 88 52 80 88 74 112 60 124 50 124 38 124 24 110 20 84 14 50 24 16 50 6Z" fill="#F1CFA6"/><path d="M50 18C70 26 78 54 71 86 66 105 58 113 50 113 41 113 33 103 29 82 24 52 32 26 50 18Z" fill="#A93A3C"/><path d="M34 46 66 60M31 66 68 80M34 87 62 98" stroke="#8A2430" stroke-width="3" fill="none"/>',
jowl:'<path d="M50 4C62 20 90 66 88 96 86 118 66 124 48 124 28 124 12 114 13 94 15 64 40 20 50 4Z" fill="#8F4A34"/><path d="M50 26C60 42 78 74 76 94 74 108 62 112 49 112 35 112 24 106 25 92 27 70 43 42 50 26Z" fill="#F6DCC6"/><path d="M34 84C44 76 58 92 70 82M36 100C46 94 56 104 68 97" stroke="#B8464A" stroke-width="7" fill="none" stroke-linecap="round"/>',
coppa:'<rect x="24" y="6" width="52" height="118" rx="25" fill="#A4413C"/><path d="M36 22C46 40 34 60 44 78 52 94 40 106 46 118M62 14C54 34 68 52 60 74 56 90 66 100 60 114" stroke="#F0C9B2" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M24 34H76M23 56H77M23 78H77M25 100H75M50 6V124" stroke="#FFF1E2" stroke-width="2" fill="none"/>',
belly:'<rect x="20" y="8" width="60" height="114" rx="8" fill="#F4D6BF"/><path d="M34 10V120M50 10V120M66 10V120" stroke="#B0444A" stroke-width="7"/>'}
function draw(p){if(p.k==='saucisson'){const z=1-loss(p)/250,one=x=>`<g transform="translate(${x} 128) scale(${z})"><rect x="-24" y="-34" width="48" height="34" rx="9" fill="#8E3230"/><path d="M-15-25h.1M-4-28h.1M8-24h.1M17-28h.1M-18-14h.1M-7-17h.1M4-13h.1M15-16h.1M-12-6h.1M0-5h.1M12-6h.1" stroke="#FFE9DA" stroke-width="4.5" stroke-linecap="round"/></g>`;return `<svg viewBox="0 0 150 200" aria-hidden="true"><path d="M24 0V130M126 0V130" stroke="#FFF1E2" stroke-width="2.5"/>${one(48)}${one(102)}<path d="M14 131H136M30 131v7M45 131v7M60 131v7M75 131v7M90 131v7M105 131v7M120 131v7" stroke="#D7A08F" stroke-width="5" stroke-linecap="round"/></svg>`}
const hang=p.w.length,s=hang?1-loss(p)/250:.8,x=75-50*s
return `<svg viewBox="0 0 150 200" aria-hidden="true">${hang?`<path d="M75 0V${52+4*s}" stroke="#FFF1E2" stroke-width="2.5"/><g transform="translate(${x} 48) scale(${s})">${shape[p.k]}</g>`:`<g transform="translate(${x} 82) scale(${s})">${shape[p.k]}</g><rect x="21" y="62" width="108" height="134" rx="9" fill="#fff" fill-opacity=".2" stroke="#fff" stroke-width="2"/><path d="M21 76H129" stroke="#F0A79A" stroke-width="5"/><path d="M34 90V150" stroke="#fff" stroke-width="4" stroke-opacity=".6" stroke-linecap="round"/>`}</svg>`}

function piece(p){const bag=p.cure>0,K=kind(p),hang=p.w.length,out=plus(p.in,p.cure),left=diff(today(),out),e=eta(p),ok=ready(p);let h,t
if(ok){h=L(`${name(p)} is ready`,`${name(p)} : c’est prêt`);t=L(`It has lost ${Math.round(loss(p))}% of its weight. The goal was ${p.lose}%.`,`Perte de ${Math.round(loss(p))} % de son poids. L’objectif était de ${pc(p.lose)}.`)}
else if(hang){h=L(`${g(last(p)[1]-goal(p))} left to lose`,`Encore ${g(last(p)[1]-goal(p))} à perdre`);t=e&&e>=today()?L(`At this pace, it will be ready around ${show(e)}.`,`À ce rythme, ce sera prêt vers le ${show(e)}.`.replace('..','.')):hang>1?L('Weigh it again to update the date.','Pesez à nouveau pour mettre la date à jour.'):L(`Drying usually takes ${K.time[0]}.`,`Le séchage prend en général ${K.time[1]}.`)}
else if(left>0){h=L(`Leave it in the bag ${left} more ${left===1?'day':'days'}`,`Encore ${days(left)} dans le sachet`);t=L(`Rinse it on ${show(out)}. Turn the bag from time to time.`,`À rincer le ${show(out)}. Retournez le sachet de temps en temps.`.replace('..','.'))}
else{h=L('Rinse it, dry it and weigh it','Rincez, séchez et pesez');t=L(`It has been in the bag for ${days(diff(p.in,today()))}. This weight is the starting point for drying.`,`Dans le sachet depuis ${days(diff(p.in,today()))}. Ce poids est le point de départ du séchage.`)}
const row=(a,b)=>`<div><dt>${a}</dt><dd>${b}</dd></div>`,about=hang?'':L('About ','Environ ')
return `<section><div class="next"><div><h2>${esc(h)}</h2><p>${esc(t)}</p><div class="ideal"><div><b>${g(hang?last(p)[1]:p.fresh)}</b>${hang?(bag?L('Last weight','Dernier poids'):L('Test piece, last weight','Pièce témoin, dernier poids')):L('Fresh weight','Poids frais')}</div><div><b>${about}${g(goal(p))}</b>${L('Ideal final weight','Poids final idéal')}</div></div></div>
<form class="act" id="weigh"><label>${hang?(bag?L('Weight today (g)','Poids du jour (g)'):L('Test piece today (g)','Pièce témoin (g)')):L('Weight after rinsing (g)','Poids après rinçage (g)')}<input id="wg" inputmode="decimal" autocomplete="off" required></label><label>Date<input id="wd" type="date" value="${today()}" min="${hang?p.w[0][0]:p.in}" max="${today()}" required></label><button class="go">${hang?L('Add this weight','Ajouter ce poids'):L('Start drying','Commencer le séchage')}</button>${ok?`<button class="go" type="button" data-finish>${L('Mark as finished','Marquer comme terminé')}</button>`:''}</form></div>
<ol class="steps" style="grid-template-columns:repeat(${bag?3:2},1fr)">${bag?`<li class="on"><b>${L('In the bag','Dans le sachet')}</b><span>${show(p.in)}</span></li>`:''}<li class="${hang?'on':''}"><b>${bag?L('Rinsed, drying','Rincé, au séchage'):L('Moulded, drying','Moulé, au séchage')}</b><span>${hang?show(p.w[0][0]):L('Planned ','Prévu le ')+show(out)}</span></li><li class="${ok?'on':''}"><b>${L('Ready','Prêt')}</b><span>${ok?show(last(p)[0]):e&&e>=today()?L('Around ','Vers le ')+show(e):L('After ','Après ')+L(...K.time)}</span></li></ol>
<div class="cols"><div><h3>${bag?L('Weight','Poids'):L('Weight of the test piece','Poids de la pièce témoin')}</h3>${hang>1?`<svg class="chart" id="chart" role="img" aria-label="${L('Weight at each weighing, down to the goal','Poids à chaque pesée, jusqu’à l’objectif')}"></svg>`:`<p class="empty">${hang?L('Weigh it again in about a week to see the curve.','Pesez à nouveau dans une semaine environ pour voir la courbe.'):L('The weight curve starts when you take it out of the bag.','La courbe commence à la sortie du sachet.')}</p>`}
${hang?`<dl class="weights">${p.w.map((w,i)=>row(show(w[0]),g(w[1])+(i?`, −${Math.round(100*(1-w[1]/p.w[0][1]))}${L('%',' %')}`:L(' at the start',' au départ'))+(i||(bag&&hang===1)?`<button class="x" data-weight="${esc(w[0])}">${L('Delete','Supprimer')}</button>`:''))).reverse().join('')}</dl>`:''}</div>
<div><h3>${L('The cure','Le salage')}</h3><dl>${row(bag?L('Fresh weight','Poids frais'):L('Meat and fat','Maigre et gras'),g(p.fresh))}${row(`${L('Salt','Sel')} (${pc(p.salt)})`,few(p.fresh*p.salt/100))}${K.extra.map(x=>row(`${L(x[0],x[1])} (${pc(x[2])})`,few(p.fresh*x[2]/100))).join('')}${row(L('Spices','Épices'),esc(spice(p)))}${bag?row(L('Time in the bag','Temps dans le sachet'),days(hang?diff(p.in,p.w[0][0]):p.cure)):''}${row(L('Weight to lose','Poids à perdre'),pc(p.lose))}${row(L('Ideal final weight','Poids final idéal'),about+g(goal(p)))}</dl>${p.note?`<h3 class="notes">Notes</h3><p class="text">${esc(p.note)}</p>`:''}
<div class="links"><button class="del" data-edit>${L('Edit','Modifier')}</button>${hang&&!ok?`<button class="del" data-finish>${L('Finish it now','Terminer maintenant')}</button>`:''}<button class="del" data-drop="${esc(p.id)}">${L('Delete this piece','Supprimer cette pièce')}</button></div></div></div></section>`}

// Once weighed while drying, a piece can't switch between bag and test piece: its weights would mean something else
function form(p){const k=p?p.k:'duck',K=kinds[k]||kinds.coppa,bag=K.bag>0,fixed=p&&p.w.length>(bag?0:1),max=fixed?p.w[bag?0:1][0]:today(),v=x=>esc(String(x).replace('.',L('.',',')))
return `<form class="fresh" id="make"><h2>${p?L('Edit ','Modifier : ')+esc(name(p)):L('Start a new piece','Nouvelle pièce')}</h2><div class="fields">
<label>${L('What are you curing?','Que salez-vous ?')}<select id="fk">${Object.entries(kinds).map(([i,x])=>`<option value="${i}"${i===k?' selected':''}${fixed&&x.bag>0!==bag?' disabled':''}>${L(...x.name)}</option>`).join('')}</select></label><label>${L('Name (optional)','Nom (facultatif)')}<input id="fn" maxlength="60" autocomplete="off" value="${esc(p?.name)}"></label>
<label><span id="lf"></span><input id="ff" inputmode="decimal" autocomplete="off" value="${p?v(p.fresh):''}" required></label><label>${L('Salt (%)','Sel (%)')}<input id="fs" inputmode="decimal" value="${v(p?p.salt:K.salt)}" required></label>
<label><span id="ld"></span><input id="fd" type="date" value="${p?p.in:today()}" max="${max}" required></label><label><span id="lc"></span><input id="fc" inputmode="decimal" autocomplete="off" value="${p?(bag?p.cure:v(p.w[0]?.[1]??'')):K.bag}" required></label>
<label class="wide">${L('Weight to lose (%)','Poids à perdre (%)')}<input id="fl" inputmode="decimal" value="${v(p?p.lose:K.lose)}" required></label><label class="wide">${L('Spices','Épices')}<input id="fp" maxlength="200" value="${esc(p?spice(p):L(...K.spice))}"></label>
<label class="wide">Notes<textarea id="fo" rows="2" maxlength="2000">${esc(p?.note)}</textarea></label></div><div class="sum"><div id="sum"></div><button class="go" id="save"></button><button class="del" type="button" data-cancel>${L('Cancel','Annuler')}</button></div></form>`}
const num=i=>parseFloat($(i).value.replace(/\s/g,'').replace(',','.'))||0
const grams=i=>{const s=$(i).value.replace(/\s/g,'');return /^\d{1,3}[.,]\d{3}$/.test(s)?+s.replace(/[.,]/,''):num(i)} // 1,240 and 1.240 are 1240 g
function sum(){const K=kinds[$('fk').value]||kinds.coppa,bag=K.bag>0,f=grams('ff'),s=num('fs'),lose=num('fl')
$('lf').textContent=bag?L('Fresh weight (g)','Poids frais (g)'):L('Meat and fat (g)','Maigre et gras (g)');$('ld').textContent=bag?L('In the bag on','Dans le sachet le'):L('Drying from','Au séchage le');$('lc').textContent=bag?L('Days in the bag','Jours dans le sachet'):L('Test piece (g)','Pièce témoin (g)');$('save').textContent=mode==='edit'?L('Save','Enregistrer'):bag?L('Put it in the bag','Mettre dans le sachet'):L('Start drying','Commencer le séchage')
const line=(a,b)=>`<b>${a}</b><p>${b}</p>`,base=bag?f:grams('fc'),extra=K.extra.map(x=>`${few(f*x[2]/100)} ${L('of ','de ')}${L(x[0],x[1]).toLowerCase()}`)
$('sum').innerHTML=f>0?line(few(f*s/100),L('of salt','de sel')+(extra.length?', '+extra.join(', '):'')+(s<K.salt?`<br><strong>${L(`Below your guide’s ${K.salt}%. Salt is what protects dried meat.`,`Sous les ${pc(K.salt)} de votre guide. C’est le sel qui protège la viande séchée.`)}</strong>`:''))+(bag&&$('fd').value?line(show(plus($('fd').value,Math.round(num('fc')))),L('rinse it and start drying','rincer et commencer le séchage')):'')+(base>0&&lose>0&&lose<100?line(g(base*(1-lose/100)),bag?L('ideal final weight, worked out again from its weight after rinsing','poids final idéal, recalculé d’après le poids après rinçage'):L('ideal final weight of the test piece','poids final idéal de la pièce témoin')):''):`<p>${L('Type the weight to get the salt, the dates and the ideal final weight.','Entrez le poids pour obtenir le sel, les dates et le poids final idéal.')}</p>`}

function chart(p){const s=$('chart');if(!s)return;const W=s.clientWidth,H=270,l=8,r=70,t=26,b=34,s0=p.w[0],e=eta(p),end=Math.max(diff(s0[0],p.w.at(-1)[0]),e?diff(s0[0],e):0,1),lo=Math.min(goal(p),p.w.at(-1)[1])*.94
const X=d=>l+(W-l-r)*d/end,Y=v=>t+(H-t-b)*(s0[1]-v)/(s0[1]-lo),P=p.w.map(w=>[X(diff(s0[0],w[0])),Y(w[1]),w[1]]),z=P.at(-1),G=goal(p)
s.innerHTML=`<rect x="0" y="${Y(G)}" width="${W}" height="${H-b-Y(G)+6}" fill="var(--blush)"/><text x="8" y="${Y(G)+20}">${L('Ready below ','Prêt sous ')}${g(G)}</text>${e&&z[2]>G?`<path d="M${z[0]} ${z[1]}L${X(end)} ${Y(G)}" stroke="var(--accent)" stroke-width="2.5" stroke-dasharray="3 7" stroke-linecap="round"/>`:''}<path d="M${P.map(q=>q[0]+' '+q[1]).join('L')}" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linejoin="round"/>${P.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="var(--accent)"/><text class="v" x="${q[0]+10}" y="${q[1]-8}">${g(q[2])}</text>`).join('')}<text x="0" y="${H-6}">${show(s0[0])}</text><text x="${X(end)}" y="${H-6}" text-anchor="middle">${show(plus(s0[0],end))}</text>`}

const vals=()=>Object.fromEntries([...document.querySelectorAll('main input,main textarea,main select')].filter(e=>e.id).map(e=>[e.id,[e.value,e.defaultValue??'']]))
let drawn=''
function render(){
lang=document.documentElement.lang
const pieces=list();if(mode==='view'&&!cur())sel=pieces[0]?.id??null
if(mode==='edit'&&!cur())mode='view'
// New data from another phone must not wipe what is being typed
const key=mode+sel+lang,kept=key===drawn?vals():null,f=document.activeElement?.id,at=f&&document.activeElement.selectionStart;drawn=key
document.title=L('Curing log','Carnet de salaison');$('title').textContent=L('My curing log','Mes salaisons');$('new').textContent=L('Start a new piece','Nouvelle pièce')
$('copy').textContent=L('Save a copy','Enregistrer une copie');$('open').textContent=L('Open a copy','Ouvrir une copie');$('copy').hidden=!all.length
status()
const twin=p=>pieces.some(q=>q!==p&&name(q)===name(p)) // same name: the fresh weight tells them apart
$('pieces').style.setProperty('--n',pieces.length||1);$('pieces').innerHTML=pieces.map(p=>`<button class="piece" data-id="${esc(p.id)}" aria-pressed="${mode!=='new'&&p.id===sel}">${draw(p)}<b>${esc(name(p))}</b>${twin(p)?`<i>${g(p.fresh)}</i>`:''}<span>${state(p)}</span></button>`).join('')
$('view').innerHTML=mode==='new'?form():mode==='edit'?form(cur()):cur()?piece(cur()):`<p class="empty">${L('Nothing is curing right now. Start a new piece to begin your log.','Rien au salage pour le moment. Ajoutez une nouvelle pièce pour commencer votre carnet.')}</p>`
const done=all.filter(p=>p.done).sort((a,b)=>(last(b)?.[0]||'')<(last(a)?.[0]||'')?-1:1)
$('finished').hidden=!done.length;$('finished').querySelector('h2').textContent=L('Finished','Terminées')
$('done').innerHTML=done.map(p=>`<article><h3>${esc(name(p))}</h3><p>${p.w.length?L(`${g(p.w[0][1])} to ${g(last(p)[1])}`,`${g(p.w[0][1])} à ${g(last(p)[1])}`)+`, −${Math.round(loss(p))}${L('%',' %')}<br>${days(diff(p.w[0][0],last(p)[0]))} ${L('of drying','de séchage')}, ${show(last(p)[0])}`:''}<br>${L('Salt','Sel')} ${pc(p.salt)}</p><form class="note" data-note="${esc(p.id)}"><label>${L('How was it?','Alors, c’était comment ?')}<textarea id="n-${esc(p.id)}" rows="2" maxlength="2000">${esc(p.note)}</textarea></label><button class="del">${L('Save the note','Enregistrer la note')}</button></form><div class="links"><button class="del" data-back="${esc(p.id)}">${L('Put it back','Remettre au séchage')}</button><button class="del" data-drop="${esc(p.id)}">${L('Delete','Supprimer')}</button></div></article>`).join('')
if(kept)for(const[i,[v,d]]of Object.entries(kept)){const e=$(i);if(e&&v!==d)e.value=v}
if(mode!=='view')sum();else if(cur())chart(cur())
if(kept&&f&&$(f)&&f!==document.activeElement?.id){$(f).focus({preventScroll:true});try{if(at!=null)$(f).setSelectionRange(at,at)}catch{}}}

let undo=null,timer;const say=(text,back)=>{$('what').textContent=text;undo=back||null;$('back').textContent=L('Undo','Annuler');$('back').hidden=!back;$('undo').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('undo').hidden=true,10000)}
function save(work,after){try{work()}catch{return say(L('Not saved. This browser is blocking storage or has no space left.','Non enregistré. Ce navigateur bloque l’enregistrement ou n’a plus de place.'))}$('undo').hidden=true;after?.();render()}
const raw=p=>JSON.parse(JSON.stringify(p.raw))
const blank=()=>{const e=$('wg');if(e)e.value=e.defaultValue}

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,p=cur()
if(b.id==='back'){const f=undo;if(f)save(f)}
else if(b.id==='new'){mode='new';drawn='';render();$('view').scrollIntoView({block:'start'})}
else if('cancel'in d){mode='view';render()}
else if(d.id){sel=d.id;mode='view';render();if($('view').getBoundingClientRect().top>innerHeight*.6)$('view').scrollIntoView({block:'start'})}
else if('edit'in d){mode='edit';drawn='';render()}
else if('finish'in d)save(()=>change(p.id,{done:true}),()=>say(L(`${name(p)} moved to Finished`,`${name(p)} : dans les pièces terminées`),()=>change(p.id,{done:false})))
else if(d.back)save(()=>change(d.back,{done:false}),()=>{sel=d.back;mode='view'})
else if(d.drop){const q=all.find(x=>x.id===d.drop),old=raw(q);save(()=>put(q.id,null),()=>say(L(`${name(q)} deleted`,`${name(q)} : supprimé`),()=>put(q.id,old)))}
else if(d.weight){const old=raw(p),now=raw(p);delete now.w[d.weight];save(()=>put(p.id,now),()=>say(L('Weight deleted','Poids supprimé'),()=>put(p.id,{...raw(all.find(x=>x.id===p.id)),w:{...all.find(x=>x.id===p.id).raw.w,[d.weight]:old.w[d.weight]}})))}})

document.addEventListener('submit',e=>{e.preventDefault();const p=cur()
if(e.target.dataset.note){const id=e.target.dataset.note,v=$('n-'+id).value.trim();return save(()=>change(id,{note:v}),()=>say(L('Note saved','Note enregistrée')))}
if(e.target.id==='weigh'){const v=grams('wg'),d=$('wd').value;if(!(v>0))return $('wg').focus();return save(()=>change(p.id,{w:{...p.raw.w,[d]:v}}),blank)}
const k=$('fk').value,K=kinds[k]||kinds.coppa,bag=K.bag>0,f=grams('ff'),lose=num('fl'),sp=$('fp').value.trim();for(const[i,ok]of[['ff',f>0],['fs',num('fs')>0],['fc',bag?num('fc')>=1:grams('fc')>0],['fl',lose>0&&lose<100]])if(!ok)return $(i).focus()
const data={k,name:$('fn').value.trim(),fresh:f,salt:num('fs'),lose,cure:bag?Math.round(num('fc')):0,in:$('fd').value,spice:K.spice.includes(sp)?'':sp,note:$('fo').value.trim()}
if(mode==='edit'){const was=kind(p).bag>0;if(bag&&was)return save(()=>change(p.id,data),()=>mode='view')
const now={...raw(p),...data};now.w={...now.w};if(!was&&p.w.length)delete now.w[p.w[0][0]];if(!bag)now.w[data.in]=grams('fc');return save(()=>put(p.id,now),()=>mode='view')}
const id=Date.now().toString(36);save(()=>put(id,{...data,done:false,w:bag?{}:{[data.in]:grams('fc')}}),()=>{sel=id;mode='view'})})

document.addEventListener('input',e=>{if(mode==='view')return;if(e.target.id==='fk'){const K=kinds[e.target.value],v=x=>String(x).replace('.',L('.',',')),p=mode==='edit'&&cur(),O=p&&kind(p)
// Editing keeps the salt really used, and whatever differed from the guide
if(!p)$('fs').value=v(K.salt);$('fl').value=v(p&&p.lose!==O.lose?p.lose:K.lose);$('fp').value=p?.spice?spice(p):L(...K.spice)
$('fc').value=p&&!K.bag&&!O.bag?v(p.w[0]?.[1]??''):p&&K.bag&&O.bag&&p.cure!==O.bag?p.cure:K.bag||''}if(e.target.closest('#make'))sum()})
addEventListener('resize',()=>{if(mode==='view'&&cur())chart(cur())})

// A copy of the whole log, as a file: share sheet on a phone, download on a computer
const said=e=>{if(e?.name!=='AbortError')say(L('The copy could not be saved.','La copie n’a pas pu être enregistrée.'))}
$('copy').addEventListener('click',async()=>{const file=new File([JSON.stringify({curingLog:1,pieces:stored()},null,1)],'mes-salaisons-'+today()+'.json',{type:'application/json'})
if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]}))return navigator.share({files:[file]}).catch(said)
const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)})
$('open').addEventListener('click',()=>$('file').click())
$('file').addEventListener('change',async()=>{const f=$('file').files[0];$('file').value='';if(!f)return
let got;try{got=JSON.parse(await f.text())}catch{}
const good=got?.curingLog?Object.entries(got.pieces||{}).filter(([,p])=>kinds[p?.k]&&DAY.test(p.in)&&p.fresh>0):[]
if(!good.length)return say(L('This file is not a copy of the log.','Ce fichier n’est pas une copie du carnet.'))
const before=stored();save(()=>store({...before,...Object.fromEntries(good)}),()=>say(L(`${good.length} ${good.length===1?'piece':'pieces'} opened from the copy`,`${good.length} ${good.length===1?'pièce ouverte':'pièces ouvertes'} depuis la copie`),()=>store(before)))})

// GitHub: the log is one file, log.json, in a private repository. Each device has its own copy and
// remembers the last version shared with GitHub (BASE), so changes made on two devices are combined.
const REPO='LudivineDev/curing-log',API='https://api.github.com/repos/'+REPO,BASE='curing-log-base',TOKEN='curing-log-key'
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},base=()=>{try{return JSON.parse(get(BASE))||{}}catch{return{}}}
const isMap=x=>!!x&&typeof x==='object'&&!Array.isArray(x)
const flat=x=>isMap(x)?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+flat(x[k])).join()+'}':JSON.stringify(x)??'',same=(a,b)=>flat(a)===flat(b)
// What changed on one side wins; changed on both: field by field, and a change wins over a deletion
const merge=(was,mine,theirs)=>{if(same(mine,theirs)||same(mine,was))return theirs;if(same(theirs,was))return mine
if(isMap(mine)&&isMap(theirs)){const out={};for(const k of new Set([...Object.keys(theirs),...Object.keys(mine)])){const v=merge(isMap(was)?was[k]:undefined,mine[k],theirs[k]);if(v!==undefined)out[k]=v}return out}
return mine===undefined?theirs:mine}
const encode=x=>{let s='';for(const b of new TextEncoder().encode(JSON.stringify(x,null,1)))s+=String.fromCharCode(b);return btoa(s)}
const decode=s=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0))))
const call=async(path,key,body)=>{const r=await fetch(API+path,{method:body?'PUT':'GET',cache:'no-store',signal:AbortSignal.timeout?.(20000),headers:{Authorization:'Bearer '+key,Accept:'application/vnd.github+json'},body:body&&JSON.stringify(body)});return{code:r.status,data:await r.json().catch(()=>({}))}}
const fail=why=>Object.assign(new Error(why),{why})
async function exchange(key){for(let n=0;n<4;n++){
const got=await call('/contents/log.json',key);let theirs={},sha
if(got.code===200){sha=got.data.sha;theirs=null;try{theirs=decode(got.data.content).pieces}catch{}if(!isMap(theirs)||!got.data.content)throw fail('file')}
else if(got.code===404){if((await call('',key)).code!==200)throw fail('key')} // the repository opens: only the file is missing yet
else throw fail(got.code===401?'key':'busy')
const mine=stored(),all3=merge(base(),mine,theirs)||{}
if(!sha||!same(all3,theirs)){const put=await call('/contents/log.json',key,{message:'Curing log',content:encode({curingLog:1,pieces:all3}),sha})
if(put.code===409||put.code===422){await new Promise(r=>setTimeout(r,300*(n+1)));continue} // another device saved first: read again
if(put.code===401||put.code===403||put.code===404)throw fail('write');if(put.code>201)throw fail('busy')}
if(get(TOKEN)!==key)return // disconnected meanwhile
localStorage.setItem(KEY,JSON.stringify(merge(mine,stored(),all3)||{}));localStorage.setItem(BASE,JSON.stringify(all3)) // keeps what was typed meanwhile
return}throw fail('busy')}
let running=null,again=false,trouble='',at=null
function sync(){const key=get(TOKEN);if(!key)return Promise.resolve();if(running){again=true;return running}
running=(async()=>{const before=flat(stored());try{do{again=false;await exchange(key)}while(again);trouble='';at=new Date()}catch(e){trouble=e.why||'offline'}
running=null;if(flat(stored())!==before){load();render()}else status()})();return running}
const troubles={key:()=>L('GitHub refuses the key. It may be wrong, expired, or not allowed to open the curing-log repository.','GitHub refuse la clé. Elle est peut-être fausse, expirée ou sans accès au dépôt curing-log.'),write:()=>L('The key can read the log but not save it. It needs the permission “Contents: Read and write”.','La clé peut lire le carnet, mais pas l’enregistrer. Il lui faut l’autorisation « Contents : Read and write ».'),
file:()=>L('The file log.json on GitHub can’t be read. Nothing was changed there.','Le fichier log.json sur GitHub est illisible. Rien n’y a été modifié.'),busy:()=>L('GitHub is not answering properly. The app will try again.','GitHub ne répond pas correctement. L’application réessaiera.'),offline:()=>L('No connection. The app will try again.','Pas de connexion. L’application réessaiera.')}
function status(){const on=!!get(TOKEN),wait=on&&!same(stored(),base())
$('keep').textContent=!on?trouble?troubles[trouble]():L('Your log is saved on this device only. Connect it to GitHub to see the same log on all your devices.','Votre carnet est enregistré sur cet appareil seulement. Connectez-le à GitHub pour voir le même carnet sur tous vos appareils.')
:trouble?troubles[trouble]()+(wait?' '+L('Your latest changes are kept on this device.','Vos derniers changements sont gardés sur cet appareil.'):''):at&&!wait?L('Saved on GitHub at ','Enregistré sur GitHub à ')+at.toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit'}):L('Saving on GitHub…','Enregistrement sur GitHub…')
$('keep').classList.toggle('bad',!!trouble)
$('connect').textContent=L('Connect to GitHub','Connecter à GitHub');$('connect').hidden=on||!$('key-form').hidden;$('leave').textContent=L('Disconnect this device','Déconnecter cet appareil');$('leave').hidden=!on
$('key-label').textContent=L('GitHub access key','Clé d’accès GitHub');$('key-go').textContent=L('Connect','Connecter');$('key-no').textContent=L('Cancel','Annuler')}
const showKey=on=>{$('key-form').hidden=!on;$('key').value='';if(!get(TOKEN))trouble='';status();if(on)$('key').focus()}
$('connect').addEventListener('click',()=>showKey(true));$('key-no').addEventListener('click',()=>showKey(false))
$('key-form').addEventListener('submit',async e=>{e.preventDefault();e.stopPropagation();const key=$('key').value.trim();if(!/^[\w-]+$/.test(key))return $('key').focus()
$('key-go').disabled=true;try{localStorage.setItem(TOKEN,key)}catch{}trouble='';await sync();$('key-go').disabled=false
if(trouble==='key'||trouble==='write'){localStorage.removeItem(TOKEN);status();return $('keep').scrollIntoView({block:'center'})}showKey(false);if(!trouble)say(L('Connected to GitHub','Connecté à GitHub'))})
$('leave').addEventListener('click',()=>{const key=get(TOKEN),was=get(BASE);localStorage.removeItem(TOKEN);localStorage.removeItem(BASE);trouble='';at=null;status()
say(L('Disconnected. The log stays on this device.','Déconnecté. Le carnet reste sur cet appareil.'),()=>{localStorage.setItem(TOKEN,key);if(was)localStorage.setItem(BASE,was);sync()})})
// See the other devices' changes: on opening, on coming back, and every minute while the page is in view
const look=()=>{if(!document.hidden)sync()};document.addEventListener('visibilitychange',look);addEventListener('online',look);addEventListener('pageshow',e=>{if(e.persisted)look()});setInterval(look,60000)

addEventListener('storage',e=>{if(e.key===KEY){load();render()}}) // changed in another tab
document.addEventListener('language',render) // the flags, from lang.js
load();render();sync()
})();
