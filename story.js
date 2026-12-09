const sources={
 monitor:['UNCTAD calculations · WITS/TRAINS and WHO/UNICEF JMP','https://seitarotaketani.github.io/WWT-dashboard/'],
 goods:['UNCTAD · Treatment equipment and HS codes','https://seitarotaketani.github.io/WWT-dashboard/'],
 brief:['UNCTAD–SMEP · Beyond compliance','https://smepprogramme.org/resources-1/beyond-compliance-trade-as-a-channel-for-the-adoption-of-industrial-wastewater-treatment-in-the-global-south/'],
 pilot:['SMEP · Partial water recycling in textiles','https://smepprogramme.org/resources-1/business-case-partial-water-recycling-in-the-textile-industry/'],
 finance:['SMEP · Bridging the funding gap','https://smepprogramme.org/resources-1/bridging-the-funding-gap-overcoming-information-asymmetries-to-scale-industrial-wastewater-treatment-and-reuse-in-developing-countries/'],
 kenya:['SMEP · Mr Green Africa','https://smepprogramme.org/project/mr-green-africa/'],
 pakistan:['SMEP · SAFECONOMY','https://smepprogramme.org/project/safeconomy-reinventing-the-textile-circular-economy/'],
 event:['Register for the online side event','https://unctad.org/meeting/water-and-trade-hidden-footprints-traded-solutions-industrial-water-reuse']
};
const chapters=['At the mill','Across the border','The tariff gap','Making reuse pay'];
// Introduction, map, four independent chapter sequences and a closing invitation.
const sequences=[
 [
 ['export',0,'The water behind an export','A textile shipment crosses the ocean. What happens to the water used to make it?'],
 ['contrast',21,'How much water can a mill use again?','At two textile facilities in Bangladesh, a SMEP pilot found that 70–80% of already-treated wastewater could be recovered for reuse.','pilot'],
 ['journey',22,'What closes the loop?','A mill needs pumps to move water, membranes to filter it and parts to keep the system running. When these cross a border, trade policy enters the factory.','brief']
 ],
 [
 ['mill',1,'Water goes into the fabric','At a textile mill, water carries dye into the fibres and rinses excess dye away. Each new batch needs water of the right quality.','brief'],
 ['dye-bath',7,'What leaves the dye bath?','The fabric moves on to finishing. The rinse water can still contain dyes, salts and processing chemicals. Its next use depends on what treatment can remove.','brief'],
 ['membrane',8,'A route back to production','A membrane can separate a usable water stream from a more concentrated stream that still needs management. Recovered water can replace part of the mill’s freshwater intake.','pilot']
 ],
 [
 ['equipment',2,'The equipment crosses borders','A treatment plant brings together pumps, filters and instruments. A manufacturer sourcing these abroad faces a different tariff schedule for each product.','goods'],
 ['pump',17,'Inside the pump','An impeller turns to move water through the treatment system. Bringing the machine into the country is only the first purchase.','goods'],
 ['spares',9,'When one part wears out','A worn impeller can stop the line. A replacement may enter under a different customs code from the pump it keeps running.','goods'],
 ['classify',10,'Six digits at customs','HS 842121 covers machinery for filtering or purifying water. UNCTAD tracks this alongside 15 other product codes to compare how economies tariff treatment equipment. Some of those goods also serve other industries.','goods']
 ],
 [
 ['ranking',11,'109 economies','UNCTAD ranked economies by the share of people using safely managed drinking water and divided them into quarters. The EU counts once because its members share an external tariff.','monitor'],
 ['tariffs',12,'Compare the four quarters','For each economy, UNCTAD averaged applied MFN rates across 16 goods. It then compared the median economy in each quarter. The largest difference is between the lowest- and highest-access groups.','monitor'],
 ['parts',13,'The gap extends to spares','For three codes covering pump, compressor and filter parts, the median MFN tariff is 6.7% in the lowest-access quarter and 2.7% in the highest. Those rates matter each time a plant imports a replacement.','monitor']
 ],
 [
 ['reuse',14,'70–80%','At two textile facilities in Bangladesh, SMEP tested recycling on water already treated by an effluent plant. Its business case found that 70–80% could be recovered for reuse.','pilot'],
 ['cost',15,'About US$0.30 per m³','That was the estimated recycling cost in the Bangladesh business case. For a mill deciding whether to invest, the value of the freshwater it can save matters alongside the cost of operating the system.','pilot'],
 ['kenya',18,'A different wash line','In Nairobi, Mr Green Africa’s plastics-recycling pilot targeted water from washing used plastic. Its treatment plant was designed to reduce water use and limit microplastics in the effluent.','kenya'],
 ['pakistan',19,'90% water reuse','In Pakistan, the SAFECONOMY project reports 90% water reuse in prototype tests at two textile factories. The project tested the technology on local textile effluent before moving towards a commercial pilot.','pakistan'],
 ['financing',20,'What does a lender need?','A manufacturer can show a lender how much water it recovers, what the system costs to run and how the savings support repayment. SMEP’s work in Kenya identifies gaps in this evidence as a barrier to financing.','finance']
 ]];
const mapScene=['map',6,'Follow the water',''];
const ending=['discussion',5,'Water and trade','Hidden footprints, traded solutions for industrial water reuse'];
const get=id=>document.getElementById(id),stage=get('stage'),map=get('map');
const lookup=new Map();
sequences.forEach((seq,group)=>seq.forEach((s,pos)=>lookup.set(s[0],{s,group,pos})));
lookup.set('map',{s:mapScene,group:-1,pos:0});lookup.set('discussion',{s:ending,group:5,pos:0});
const palettes=[['#103968','#f5f9ff','#a8d9ff'],['#eff6fb','#13395c','#2b638b'],['#e2f0fa','#123a59','#23638c'],['#f4eee4','#243e5a','#80583c'],['#dfebfa','#163b60','#395f8a']];
let current,full=false,lastStop=0;
const visited=new Set();
function navigate(id){location.hash=id}
chapters.forEach((name,i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>{full=false;navigate(sequences[i+1][0][0])};map.append(b)});
function nextId(){
 const {s,group,pos}=current;
 if(group===-1)return sequences[1][0][0];
 if(group===5)return 'map';
 const seq=sequences[group];
 if(pos+1<seq.length)return seq[pos+1][0];
 if(!group||!full)return 'map';
 return group===4?'discussion':sequences[group+1][0][0];
}
function backId(){
 const {group,pos}=current;
 if(group===-1)return 'journey';
 if(group===5)return full?'financing':'map';
 if(pos>0)return sequences[group][pos-1][0];
 if(group===0)return null;
 return full&&group>1?sequences[group-1].at(-1)[0]:'map';
}
function next(){if(current.group===-1)full=true;navigate(nextId())}
function back(){const id=backId();if(id)navigate(id)}
function sourceLink(key){const [name,url]=sources[key];return '<a href="'+url+'" target="_blank" rel="noopener">'+name+' ↗</a>'}
function show(){
 const target=lookup.get(location.hash.slice(1))||lookup.get('export');if(target===current)return;
 const old=current;current=target;
 const {s,group,pos}=target,[id,art,title,body,source]=s;
 const onMap=group===-1,end=group===5,cover=id==='export';
 const theme=cover||onMap||end?0:group===0?1:group===1?2:group===2?3:group===3?1:4;
 const [paper,ink,accent]=palettes[theme];
 for(const [k,v] of Object.entries({paper,ink,accent}))stage.style.setProperty('--'+k,v);
 const oldScroll=window.scrollY;stage.className=onMap?'mapmode':cover||end?'cover':'';
 get('kicker').textContent=onMap?'Choose a chapter':end?'2026 UN Water Conference · Online side event':group===0?['UNCTAD · SMEP · December 2026','Bangladesh · Textile recycling','Industrial water reuse'][pos]:chapters[group-1];
 get('title').textContent=title;get('body').textContent=body;get('detail').innerHTML=source?sourceLink(source):'';
 if(id==='mill'||id==='membrane')get('detail').innerHTML+=' · <a href="feature.html#equipment">Scroll through the vessel →</a>';
 if(end)get('detail').innerHTML='<p>Join governments, manufacturers and financiers to discuss how trade policy and investment can make industrial water reuse affordable.</p><span class="date">9 December 2026 · 10:00–11:15 CET · 13:00–14:15 GST</span><a class="cta" target="_blank" rel="noopener" href="'+sources.event[1]+'">Register for the side event ↗</a><span class="partners">With UNU-INWEH, SIWI, United Nations ESCAP and Chatham House.</span>';
 get('art').setAttribute('aria-label',title+'. '+body+(art===12?' From lowest access to highest: 6.4%, 3.6%, 2.5% and 2.7%.':''));
 map.hidden=!onMap;
 if(group>0&&group<5){lastStop=group-1;visited.add(lastStop)}
 Array.from(map.children).forEach((b,i)=>{b.classList.toggle('visited',visited.has(i));b.setAttribute('aria-label',chapters[i]+(visited.has(i)?', visited':''))});
 get('contents').textContent=onMap?'Side event ↗':'⌖  Story map';get('back').hidden=!backId();
 const n=sequences[group]?.length||1;
 get('step').textContent=onMap||end?'':(pos+1)+' / '+n;
 get('next').textContent=onMap?'Play full story →':end?'Back to map':cover?'Start →':nextId()==='map'?'Open map →':nextId()==='discussion'?'Side event →':'Next →';
 get('progress').style.width=onMap?'0':(pos+1)*100/n+'%';
 waterfront.go(art,group>0&&group<5?group-1:lastStop,old&&group===old.group&&pos<old.pos?-1:1);
 if(!waterfront.paused){[get('kicker'),get('title'),get('body'),get('detail')].forEach((e,i)=>{e.getAnimations().forEach(a=>a.cancel());e.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:510,delay:i*80,fill:'backwards',easing:'ease-out'})})}
 if(oldScroll)window.scrollTo(0,0);
}
get('contents').onclick=()=>{if(current.group===-1){full=false;navigate('discussion')}else navigate('map')};get('next').onclick=next;get('back').onclick=back;
function motionLabel(){const l=waterfront.paused?'Resume animation':'Pause animation';get('motion').textContent=waterfront.paused?'▶':'Ⅱ';get('motion').setAttribute('aria-label',l);get('motion').title=l}
get('motion').onclick=()=>{waterfront.pause(!waterfront.paused);motionLabel()};
window.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowRight')next();if(e.key==='ArrowLeft')back();if(e.key==='Escape')navigate('map')});
window.addEventListener('hashchange',show);motionLabel();show();
