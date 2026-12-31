const norm=s=>s.normalize('NFD').replace(/\u093c/g,'').normalize('NFC').toLowerCase();
const N={},M={},F={};
const add=(o,words,v)=>norm(words).split(' ').forEach(w=>o[w]=v);
const list=(s,start=0)=>s.split(' ').forEach((w,i)=>w.split('|').forEach(x=>N[norm(x)]=i+start));
// Hindi 0-99
list("शून्य एक दो तीन चार पांच|पाँच छह|छः|छे सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उनासी अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे");
// Marathi 0-99
list("शून्य एक दोन तीन चार पाच सहा सात आठ नऊ दहा अकरा बारा तेरा चौदा पंधरा सोळा सतरा अठरा एकोणीस वीस एकवीस बावीस तेवीस चोवीस पंचवीस सव्वीस सत्तावीस अठ्ठावीस एकोणतीस तीस एकतीस बत्तीस तेहतीस चौतीस पस्तीस छत्तीस सदतीस अडतीस एकोणचाळीस चाळीस एक्केचाळीस बेचाळीस त्रेचाळीस चव्वेचाळीस पंचेचाळीस सेहेचाळीस सत्तेचाळीस अठ्ठेचाळीस एकोणपन्नास पन्नास एक्कावन्न बावन्न त्रेपन्न चोपन्न पंचावन्न छप्पन्न सत्तावन्न अठ्ठावन्न एकोणसाठ साठ एकसष्ट बासष्ट त्रेसष्ट चौसष्ट पासष्ट सहासष्ट सदुसष्ट अडुसष्ट एकोणसत्तर सत्तर एक्काहत्तर बाहत्तर त्र्याहत्तर चौऱ्याहत्तर पंच्याहत्तर शहात्तर सत्याहत्तर अठ्ठ्याहत्तर एकोणऐंशी ऐंशी एक्क्याऐंशी ब्याऐंशी त्र्याऐंशी चौऱ्याऐंशी पंच्याऐंशी शहाऐंशी सत्त्याऐंशी अठ्ठ्याऐंशी एकोणनव्वद नव्वद एक्क्याण्णव ब्याण्णव त्र्याण्णव चौऱ्याण्णव पंच्याण्णव शहाण्णव सत्त्याण्णव अठ्ठ्याण्णव नव्याण्णव");
list("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty");
"thirty forty fifty sixty seventy eighty ninety".split(' ').forEach((w,i)=>N[w]=30+i*10);
"एकशे दोनशे तीनशे चारशे पाचशे सहाशे सातशे आठशे नऊशे".split(' ').forEach((w,i)=>N[norm(w)]=(i+1)*100);
add(N,'दीडशे',150);add(N,'अडीचशे',250);add(N,'दीड डेढ़',1.5);add(N,'अडीच ढाई',2.5);
add(M,'सौ शे शंभर hundred',100);add(M,'हजार हज़ार thousand k',1000);add(M,'लाख lakh lakhs lac',1e5);add(M,'करोड़ कोटी crore',1e7);
add(F,'साडे साढ़े',.5);add(F,'सव्वा सवा',.25);add(F,'पावणे पौने',-.25);
const CUR=/^(₹|रुप|रुपए|rupee|rs$|रु$)/;
const FILL=new Set(norm("को का के की से ने ला चे ची चा दिए दिये दिया दिले दिला दिली दे दो लिए घेतले आले मिले जमा उधार आज कडून पासून received from to paid gave given got of and a only /-").split(' '));
function parse(text){
 const t=norm(text).replace(/[०-९]/g,d=>'०१२३४५६७८९'.indexOf(d)).replace(/(\d),(?=\d)/g,'$1')
  .replace(/₹|\/-/g,' रुपये ').replace(/(\d)(?=[^\d\s.])/g,'$1 ').replace(/[,!?।-]|\.(?!\d)/g,' ').split(/\s+/).filter(Boolean);
 const found=[],used=new Set();let run=null;
 const end=()=>{if(run){run.v=run.total+run.cur+(run.frac||0);found.push(run);run=null}};
 t.forEach((w,i)=>{
  let n=/^\d+(\.\d+)?$/.test(w)?+w:N[w];const m=M[w],f=F[w];
  if(n===undefined&&!m&&f===undefined){if(!(w==='and'&&run&&run.cur%100===0))end();return}
  used.add(i);
  if(run&&n!==undefined&&run.cur&&!(run.cur%100===0&&n<run.cur||run.cur%100>=20&&run.cur%10===0&&n<10))end();
  run=run||{total:0,cur:0,frac:0,start:i};run.end=i;
  if(f!==undefined)run.frac=f;
  else if(m){let base=run.cur||1;base+=run.frac;run.frac=0;
   if(m===100)run.cur=base*100;else{run.total+=base*m;run.cur=0}}
  else run.cur+=n;
 });end();
 const near=r=>CUR.test(t[r.end+1]||'')||CUR.test(t[r.start-1]||'');
 const best=found.find(near)||[...found].sort((a,b)=>b.v-a.v)[0];
 const name=t.filter((w,i)=>!used.has(i)&&!CUR.test(w)&&!FILL.has(w)).map(w=>w.replace(/कडून$/,'')).join(' ');
 return{amount:best?best.v:null,name,others:found.filter(r=>r!==best).map(r=>r.v)};
}
