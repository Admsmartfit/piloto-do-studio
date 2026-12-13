// Testes da distribuição de aulas. Rodar: node testes/equilibrio.js
const fs=require('fs'),vm=require('vm'),path=require('path'),dir=path.join(__dirname,'..');
const app=fs.readFileSync(dir+'/assets/app.js','utf8');
function ctx(page,busca){const store={},els={},el=()=>({innerHTML:'',style:{},textContent:'',classList:{toggle(){}},value:'',checked:false});
 const c={console,setTimeout(){},clearTimeout(){},confirm:()=>true,prompt:()=>'1234',localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]},sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},
  location:{search:busca||'',href:''},document:{title:'',body:{insertAdjacentHTML(){}},getElementById:i=>els[i]||(els[i]=el()),querySelector:el},URLSearchParams};
 vm.createContext(c);let js='';if(page)js=fs.readFileSync(dir+'/'+page,'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
 vm.runInContext(app+'\n'+js+`
 ;const ok=(c,m)=>{if(!c)throw Error(m)};
 const D='2026-12-15',at=(h,pid,d)=>S.slots.find(s=>s.date==(d||D)&&s.h==h&&s.mod=='EZbody'&&s.pid==pid);
 const limpa=()=>{S.bookings=[];S.recurrings=[];S.waitlist=[];S.companionHolds=[];S.slots.forEach(s=>{s.ext=0;s.extSexo=null});S.clients.forEach(c=>{c.prefPid=null;c.prefSexoProf=null;if(c.cred)c.cred={saldo:99,venc:'30/12'}})};
 const fixa=(a,b)=>{indices=()=>({1:{pct:a,pot:1,rec:0},2:{pct:b,pot:1,rec:0}})};const root=()=>$('root').innerHTML;limpa();`,c);
 return s=>vm.runInContext('(()=>{'+s+'})()',c)}
const T=[
['Às 10h livres: um botão com 2 vagas','aluno.html','?t=agendar',`S.aluno.id=8;S.aluno.mod=V.mod='EZbody';V.dia=D;render();const n=(root().match(/>10h(00)?<br>/g)||[]).length;ok(n==1,'botões '+n);ok(horas(D).find(x=>x.h==10).cap-horas(D).find(x=>x.h==10).oc==2,'vagas')`],
['Uma máquina ocupada: semana mostra 1 vaga','aluno.html','?t=agendar',`S.aluno.id=8;V.mod='EZbody';V.dia=D;V.view='sem';at(10,1).ext=1;at(10,1).extSexo='M';const x=horas(D).find(x=>x.h==10);ok(x.st=='active'&&x.cap-x.oc==1,'estado');render();ok(/1 vaga</.test(root()),'html')`],
['40% x 60%: vai para o de 40%',null,'',`fixa(60,40);ok(escolheSlot(8,D,10,'EZbody').slot.pid==2,'a');fixa(40,60);ok(escolheSlot(8,D,10,'EZbody').slot.pid==1,'b')`],
['55% x 60% com aula vizinha: vai para o segundo',null,'',`fixa(55,60);at(11,2).ext=1;const e=escolheSlot(8,D,10,'EZbody');ok(e.slot.pid==2,e.motivo)`],
['Horas não disputadas não mudam o índice',null,'',`at(10,1).ext=1;const a=JSON.stringify(indices('EZbody'));genSlots(S,{id:99,pid:2,mod:'EZbody',res:'EZbody 02',weekdays:[1,2,3,4,5],startH:21,endH:22,cap:1},HOJE,28);ok(a==JSON.stringify(indices('EZbody')),'mudou')`],
['Escolha explícita prevalece com índice 90%',null,'',`fixa(90,10);const e=escolheSlot(8,D,10,'EZbody',{prefPid:1});ok(e.slot.pid==1&&e.origem=='escolha','x')`],
['Fechar dia: cativo passa para o outro, sem estorno','instrutor.html','',`fixa(10,90);criarCativo(7,at(10,1).id);const b=S.bookings.find(b=>b.cid==7&&SL(b.slotId).date==D);ok(SL(b.slotId).pid==1,'início');const sd=C(7).cred.saldo;S.pid=1;$('fd').value=D;fecharDia();ok(SL(b.slotId).pid==2&&b.status=='confirmed','não repassou');ok(C(7).cred.saldo==sd,'saldo');ok(S.bookings.filter(x=>x.cid==7&&ATIVO.includes(x.status)&&SL(x.slotId).date==D).length==1,'duplicou')`],
['Fechar dia sem outro profissional: cancela e devolve','instrutor.html','',`const sd=C(8).cred.saldo;const b=reservar(8,at(7,1).id,'regular');S.pid=1;$('fd').value=D;fecharDia();ok(b.status=='cancelled'&&C(8).cred.saldo==sd,'x')`],
['Fechar dia: quem escolheu o profissional decide','instrutor.html','',`const b=reservar(8,at(10,1).id,'regular',null,{origem:'escolha'});S.pid=1;$('fd').value=D;fecharDia();ok(b.status=='cancelled','repassou sem perguntar');ok(/vaga com Camila/.test(S.notifications.find(n=>n.toRole=='aluno'&&n.cid==8).msg),'aviso')`],
['Data liberada não volta em outra máquina',null,'',`criarCativo(7,at(10,1).id);const r=S.recurrings[0],b=S.bookings.find(b=>b.cid==7&&SL(b.slotId).date==D);liberarData(b.id);alocaCativo(r);ok(!S.bookings.some(x=>x.cid==7&&ATIVO.includes(x.status)&&SL(x.slotId).date==D),'realocou')`],
['Trava de sexo entre alunos é igual nas duas máquinas',null,'',`reservar(7,at(10,1).id,'regular');ok(/indispon/.test(podeReservar(8,at(10,2).id)),'M com F');ok(!podeReservar(11,at(10,2).id),'F com F');ok(!podeReservar(13,at(10,2).id),'dupla')`],
['Regra desligada: ordem da lista',null,'',`S.politicas.equilibrioAtivo=false;fixa(90,10);ok(escolheSlot(8,D,10,'EZbody').slot.id==S.slots.find(s=>s.date==D&&s.h==10&&s.mod=='EZbody').id,'x')`],
['Preferido sem vaga: oferece o outro','aluno.html','?t=agendar',`C(8).prefPid=1;S.aluno.id=8;V.mod='EZbody';V.dia=D;at(10,1).ext=1;at(10,1).extSexo='M';V.sid=at(10,1).id;render();ok(/Disponível às 10h(00)? com Camila/.test(root()),'html')`],
['Preferência por sexo do profissional',null,'',`fixa(10,90);ok(escolheSlot(11,D,10,'EZbody',{prefSexo:'F'}).slot.pid==2,'x')`],
['Adaptação mantém o profissional',null,'',`fixa(90,10);C(4).adapt=1;reservar(4,at(10,1,'2026-12-10').id,'regular');ok(escolheSlot(4,D,10,'EZbody').slot.pid==1,'x')`],
['Teto de cativos com preferência',null,'',`S.politicas.tetoPrefCativoPct=1;const id=criarCativo(7,at(18,1).id,{prefPid:1});ok(S.recurrings.find(r=>r.id==id).modo=='horario','teto');S.politicas.tetoPrefCativoPct=60;const i2=criarCativo(11,at(17,1).id,{prefPid:1});ok(S.recurrings.find(r=>r.id==i2).modo=='preferencia','pref')`],
['Fila: quem aceita qualquer um vem primeiro',null,'',`at(10,1).ext=at(10,2).ext=1;entrarFila(8,at(10,1).id,1);entrarFila(1,at(10,1).id);at(10,1).ext=0;at(10,2).ext=0;avisaEspera(at(10,1),'t');ok(S.waitlist.find(w=>w.cid==1).notified&&!S.waitlist.find(w=>w.cid==8).notified,'ordem');avisaEspera(at(10,2),'t');ok(!S.waitlist.find(w=>w.cid==8).notified,'ofereceu outro')`],
['Distribuição real converge',null,'',`const ids=[];for(let i=0;i<30;i++){S.clients.push({id:900+i,nome:'T'+i,sexo:'M',est:'ativo',pk:'anual',cred:{saldo:99},tl:[]});ids.push(900+i)}let i=0;const hs=S.slots.filter(s=>s.mod=='EZbody'&&s.pid==1&&disputada(s)&&s.date>HOJE&&s.date<=addD(HOJE,14)).slice(0,30);hs.forEach(s=>{const e=escolheSlot(ids[i],s.date,s.h,'EZbody');reservar(ids[i++],e.slot.id,'regular',null,e)});const I=indices('EZbody');ok(Math.abs(I[1].pct-I[2].pct)<=12,I[1].pct+' x '+I[2].pct)`],
['Página Parceiros mostra o painel','parceiros.html','',`S.role='dono';render();ok(/Equilíbrio de aulas/.test(root())&&!/encontrou um erro/.test(root()),'html')`],
['Migração converte cativo antigo',null,'',`ok(seed().recurrings.every(r=>r.modo=='horario'&&r.res===undefined),'seed')`]];
let f=0;for(const [n,p,q,c] of T){try{ctx(p,q)(c);console.log('OK   '+n)}catch(e){f++;console.log('FALHA '+n+': '+e.message)}}console.log(f?f+' falha(s)':'Todos os '+T.length+' testes passaram');process.exit(f?1:0);
