// =====================================================================
// Biohacking Studio · Piloto
// Modelo: créditos (Bio-Credits) · cobrança só PIX (Asaas) · parceiros PJ por sessão
// Estado compartilhado entre todas as páginas via localStorage
// =====================================================================
const KEY='bhs_piloto_v4';
const HOJE='2026-12-08'; // data simulada (terça)
const NOW_H=10.5; // relógio simulado: terça 08/12, 10h30
const HOJE_TXT='terça, 08 dez';
const CRED=15; // 1 crédito avulso = R$ 15
// Serviços: créditos, capacidade/h, duração, repasse ao parceiro [pico 35%, padrão 40%, vale/FDS 45%], taxa de disponibilidade (no-show < 6 h)
const SERV={
 'EZbody':{nome:'EZbody (EMS)',cr:4,avulso:60,cap:2,durMin:60,dur:'40 min + 20 min de ritual',rep:[21,24,27],ns:12},
 'Musculação':{nome:'Bio-Force (musculação)',cr:1,avulso:15,cap:10,durMin:60,dur:'60 min em fluxo circular',rep:[5.25,6,6.75],ns:3},
 'Cellu-Erase':{nome:'Cellu-Erase (eletrolipólise)',cr:3,avulso:40,cap:2,durMin:80,dur:'80 min (40 aparelho + 40 bike)',rep:[24,24,24],ns:12},
 'Avaliação':{nome:'Avaliação Biohacking',cr:0,avulso:20,cap:1,durMin:40,dur:'40 min + demo EZbody',rep:[0,0,0],ns:0},
 'Start':{nome:'Avaliação + Sessão Pacote Start',cr:0,avulso:59.90,cap:2,durMin:60,dur:'Avaliação + demo EMS leve',rep:[20,24,20],ns:10,lockGenero:true}};
SERV['EZbody'].lockGenero=true;SERV['Cellu-Erase'].lockGenero=true;SERV['Musculação'].lockGenero=false;SERV['Avaliação'].lockGenero=false;SERV['EZbody'].nome='EZbody / EMS (Neural-Boost)';
// Pacote Start Biohacking: R$ 59,90 no PIX · 1 por CPF · 15 dias · 1 avaliação + 1 EMS + 2 Bio-Force
const START={preco:59.90,dias:15,split:{estetica:20,ems:24,emsPromo:20,musc:12},asaas:1.99,simples:0.06};
const startSplit=()=>START.split.estetica+(S.politicas.tarifaPromoStartEms?START.split.emsPromo:START.split.ems)+START.split.musc;
const startLiquido=()=>START.preco-startSplit()-START.preco*START.simples-START.asaas;
const RECURSOS=['EZbody 01','EZbody 02','Salão Bio-Force','Cellu-Erase','Sala de Avaliação'];
const MODS={'EZbody 01':'EZbody','EZbody 02':'EZbody','Salão Bio-Force':'Musculação','Cellu-Erase':'Cellu-Erase','Sala de Avaliação':'Avaliação'};
const SNOME=m=>m=='Musculação'?'Bio-Force':m;
const FAIXA=['Pico (35%)','Padrão (40%)','Vale / FDS (45%)'];
function faixa(h,fds){if(fds)return 2;if((h>=6&&h<9)||(h>=17&&h<21))return 0;return 2} // 06-09/17-21 pico · 09-17/21-22 vale
function repasse(mod,h,fds){return (SERV[mod]||SERV['Musculação']).rep[faixa(h,fds)]}
// Objetivo de entrada (perfil) → mix sugerido de 24 créditos/mês
const PROGS={vit:'Vitalidade & Conforto 360',seca:'Seca & Define 360',firm:'Firming & Redensificação',sculpt:'Sculpt & Glúteo Max'};
const PROG_SEM={vit:'Ter EZbody (Edema/Relax) · Qua Bio-Force leve · Qui EZbody · Sáb Bio-Force',seca:'Ter EZbody · Qua Cellu-Erase · Qui EZbody · Sex Bio-Force',firm:'Ter EZbody · Qua Bio-Force · Qui EZbody · Sex/Sáb Bio-Force',sculpt:'Ter EZbody Pump · Qua/Sex Bio-Force glúteo · Qui EZbody'};
const MIX={seca:'4 EZbody + 2 Cellu-Erase + 2 Bio-Force',firm:'4 EZbody + 8 Bio-Force',vit:'4 EZbody (Edema/Easy Relax) + 8 Bio-Force leve',sculpt:'3 EZbody + 12 Bio-Force'};
const PROTS={edema:{n:'Treino de Edema',f:'5 Hz',r:'2 s',p:'350 µs',o:'contínuo',t:'5 min/grupo'},fibra:{n:'Adaptação Fibra Vermelha',f:'20 Hz',r:'1 s',p:'300 µs',o:'4s/4s',t:'5 min/grupo'},emag:{n:'Emagrecimento',f:'7 Hz',r:'1 s',p:'350 µs',o:'contínuo',t:'5 min/grupo'},hiper:{n:'Hipertrofia "Pump"',f:'85 Hz',r:'0,5 s',p:'400 µs',o:'4s/4s',t:'5 min/grupo'},relax:{n:'Easy Relax',f:'100 Hz',r:'2 s',p:'250 µs',o:'contínuo',t:'5 min/grupo'}};
// Planos de 24 créditos/ciclo: [PIX Automático mensal, desconto à vista %, meses, nome, total PIX à vista]
const PRICE={mensal:[360,0,1,'Mensal Flex',360],tri:[336,5,3,'Trimestral',957.60],sem:[318,6,6,'Semestral',1793.52],anual:[299,6.4,12,'Anual Âncora',3360]};
const eqMes=k=>PRICE[k][4]/PRICE[k][2];
const porCred=k=>eqMes(k)/24;
const EST_LABEL={lead:'Lead novo',conversa:'Em conversa',agendado:'Avaliação agendada',visitou:'Visitou',proposta:'Proposta',novo:'Cliente novo (0-90d)',ativo:'Ativo',risco:'Em risco',congelado:'Congelado',ex:'Ex-cliente',perdido:'Perdido / frio'};
const ROLES={dono:'Dono (SLU)',gestor:'Gestor Operacional',cons:'Consultor / Recepção',pers:'Personal / Parceiro PJ',aluno:'Aluno (link mágico)'};
const RK=()=>S.role=='gestor'?'dono':S.role; // gestor herda a visão operacional do dono
const MODES={
 tec:{nome:'Studio com tecnologia (EZbody)',unidade:'Programa com créditos',entrada:'start',flags:['creditos30d','equip48h','anamneseProt','fichaCargas','waitlist','splitPj','cativo','lockGenero','gamificacao','catracaQr']},
 pers:{nome:'Personal trainer',unidade:'Pacote de sessões / mensal',entrada:'aval_sessao',flags:['anamneseProt','fichaCargas','splitPj']},
 bout:{nome:'Studio boutique',unidade:'Pacote de créditos / mensal',entrada:'exp_turma',flags:['creditos30d','spotBooking','waitlist','splitPj','gamificacao','wellhub','cartaoRec']},
 acad:{nome:'Academia',unidade:'Mensalidade livre',entrada:'dropin',flags:['catracaQr','fichaCargas','cartaoRec','wellhub','gamificacao']}};
const FLAG_INFO={
 creditos30d:['Créditos com validade (30 dias)','Converte planos em carteira de créditos que expiram ao fim do ciclo, gerando receita de breakage.'],
 equip48h:['Agenda por equipamento e trava de 48 h','Controla vagas por máquina física e impõe descanso mínimo de 48 h entre sessões de EMS/eletrolipólise.'],
 anamneseProt:['Anamnese guiada e matriz de protocolo','Cruza 5 perguntas clínicas com parâmetros de frequência, rampa e travas de segurança na sessão.'],
 fichaCargas:['Módulo Técnico (ficha, vídeos, cargas e dor)','Exibe vídeos curtos de execução, evolução de cargas/medidas e envia alertas de dor tardia ao personal.'],
 gamificacao:['Módulo Comportamental (pontos, medalhas e Stories)','Concede pontos por check-in, gera cards de 50/100 sessões para Stories e libera recompensas.'],
 waitlist:['Lista de espera de 1 toque','Notifica automaticamente o 1º aluno elegível da fila quando um horário lotado é liberado (> 6 h).'],
 cativo:['Horário cativo para planos Trimestral+','Trava dia e hora fixos semanais para contratos de 3+ meses e limita o Mensal Flex à janela móvel de 7 dias.'],
 lockGenero:['Alocação dinâmica de gênero e duplas','O 1º agendado define o gênero do horário (1/2 F ou M), com exceção apenas para duplas vinculadas.'],
 spotBooking:['Mapa de sala (Spot Booking)','Permite escolher a posição exata (bike, reformer, tapete ou máquina 01/02) no momento da reserva.'],
 splitPj:['Split automático de pagamento (Asaas / Pagar.me)','Divide o valor recebido entre estúdio e parceiro PJ conforme faixa horária ou custódia quinzenal.'],
 cartaoRec:['Cartão recorrente e tokenização em 2 toques','Habilita assinatura no cartão salvo para renovações e compra de adicionais em 2 cliques.'],
 wellhub:['Agregadores (Wellhub / TotalPass)','Converte o check-in diário do agregador em 1 crédito contabilizado pelo valor líquido repassado.'],
 catracaQr:['Controle de acesso (QR Code / Facial / Biometria)','Libera catraca ou fechadura biométrica 20 min antes e depois da sessão confirmada.']};
const flag=k=>(S.flags||[]).includes(k);
const DIAS=['Seg 07','Ter 08','Qua 09','Qui 10','Sex 11','Sáb 12','Dom 13'];
const PILARES=[['Dica',25],['Bastidor',15],['Depoimento',15],['Educativo EMS',25],['Comunidade',10],['Aviso',10]];
const GRAD={azul:'linear-gradient(160deg,#0EA5E9,#1E3A8A)',rosa:'linear-gradient(160deg,#F472B6,#7C3AED)',verde:'linear-gradient(160deg,#34D399,#065F46)',laranja:'linear-gradient(160deg,#FB923C,#9A3412)',cinza:'linear-gradient(160deg,#94A3B8,#1E293B)',roxo:'linear-gradient(160deg,#A78BFA,#312E81)'};
// Ramp-up do plano de negócios: [mês, ocup. útil, ocup. FDS, alunos, bruto, repasses, receita studio, Asaas+Simples, lucro, caixa acumulado]
const RAMP=[[1,12,0,35,10745.32,4692,6053.32,375.83,-14662.51,-14662.51],[2,18,0,53,16187.27,7068,9119.27,566.18,-11786.90,-26449.41],[3,24,20,76,23167.61,10197,12970.61,805.28,-8174.67,-34624.09],[4,30,25,95,28928.33,12732,16196.33,1039.66,-5183.33,-39807.42],[5,36,30,113,34689.04,15267,19422.04,1246.72,-2164.68,-41972.10],[6,41,35,130,39592.07,17424,22168.07,1422.76,405.30,-41566.80],[7,48,35,150,45891.72,20178,25713.72,1650.59,3723.13,-37843.67],[8,55,35,171,52177.51,22926,29251.51,1877.91,7033.60,-30810.07],[9,62,35,191,58423.30,25650,32773.30,2103.78,10329.53,-20480.55],[10,66,35,203,62065.13,27240,34825.13,2235.48,12249.65,-8230.90],[11,68,35,209,63865.26,28026,35839.26,2300.58,13198.68,4967.78],[12,70,35,215,65651.53,28806,36845.53,2365.17,14140.35,19108.14]];
const FIXOS=[['Aluguel',8000],['Energia',4000],['Água',400],['Manutenção, limpeza e café self-service',1500],['Franquia Avaliações Biohacking (reavaliações até 225 ativos)',1500],['Diarista MEI 2x/semana',1440],['Responsável Técnico (RT CREF)',400],['Marketing / tráfego pago',2000],['Aulas demonstrativas gratuitas (substituídas pelo Pacote Start)',0],['Softwares / API',500]];
const FIX_TOT=FIXOS.reduce((a,f)=>a+f[1],0); // R$ 19.740

const MOD_IMG=[
 ['D01','Dica de treino','4:5, 1:1','Pilar Dica','div'],['D02','Carrossel educativo (5 cards)','4:5','"O que é EMS?", mitos e verdades','div'],['D03','Conheça o espaço','4:5, 9:16','Pilar Bastidor','div'],['D04','Equipamento em destaque','4:5, 9:16','Apresentar EZbody ou Cellu-Erase','div'],['D05','Depoimento','4:5, 9:16','Pilar Depoimento (com autorização)','div'],['D06','Antes e depois (fotos reais)','4:5','Resultado real com autorização','div'],['D07','Frase motivacional','1:1, 9:16','Dias sem pauta','div'],['D08','Horários da semana','4:5, 9:16','Aviso fixo ou mudança','div'],['D09','Aviso / feriado','9:16','Feriados e recados','div'],['D10','Data comemorativa','4:5, 9:16','Calendário de datas','div'],['D11','Apresente o parceiro','4:5','Pilar Comunidade','div'],['D12','Pergunta para o público','9:16','Story de engajamento','div'],
 ['P01','Oferta com preço','4:5, 9:16','Desconto em plano','pro'],['P02','Pacote Start Biohacking (R$ 59,90)','4:5, 9:16','Captar novos alunos (entrada paga)','pro'],['P03','Contagem regressiva','9:16','Stories durante a Promoção','pro'],['P04','Último dia','9:16','Story final','pro'],['P05','Esgotado','4:5, 9:16','Limite atingido','pro'],['P06','Traga um amigo','4:5, 9:16','Objetivo Indicação','pro'],['P07','Pacote de créditos','4:5','Vender créditos avulsos','pro'],['P08','Volta para o studio','4:5, 9:16','Reativar ex-alunos','pro'],['P09','Upgrade de plano','4:5','Alunos ativos','pro'],['P10','Desafio de N dias','4:5, 9:16','Engajar e vender','pro'],['P11','Carrossel da oferta (4 cards)','4:5','Explicar condições','pro'],['P12','Membros Fundadores / sazonal','4:5, 9:16','Datas comerciais','pro']];
const MOD_TXT={L01:['Dica','{titulo} {dica1} · {dica2} · {dica3}. Quer treinar com acompanhamento? Chama no WhatsApp: {link} {hashtags}'],L02:['Bastidor','Assim começa o dia aqui no {studio}, das 6h às 22h. Vem conhecer: {endereco} {hashtags}'],L03:['Depoimento','“{frase}” — {nome}, aluno há {tempo}. Sua história começa com uma avaliação: {link}'],L04:['Oferta','{oferta}: de {preco_de} por {preco_por} até {fim}. Garanta pelo WhatsApp com o código {codigo}: {link}'],L05:['Pacote Start','Pacote Start Biohacking: avaliação + 1 EMS + 2 musculação por R$ 59,90 até {fim}. Só {vagas} vagas. Garanta: {link}'],L06:['Último dia','Último dia de {oferta}! Depois de hoje volta ao preço normal. {link}'],L07:['Traga um amigo','Treinar junto é melhor. Indique um amigo e os dois ganham {brinde}. Até {fim}: {link}']};
const MOD_WA={W01:['Mensagem pronta do link','Oi! Quero saber da oferta {codigo}.'],W02:['Primeira resposta (perfis)','Oi, {nome}! Aqui é do {studio} 💙 Qual é o seu objetivo principal?\n1) Emagrecer\n2) Firmeza e tônus\n3) Dor, inchaço ou 50+\n4) Performance e definição'],W03:['Convite para avaliação','{nome}, tenho horário para sua Avaliação Biohacking com aula demonstrativa de EZbody em {dia} às {hora}. Posso confirmar?'],W04:['Lembrete da avaliação','Oi, {nome}! Amanhã às {hora} é sua avaliação. Venha com roupa confortável e garrafa de água. Endereço: {endereco}'],W05:['Proposta pós-avaliação','{nome}, gostou da sessão? O plano {plano} sai por {preco_por}/mês no PIX até {fim}. Quer garantir?'],W06:['Oferta para a base','Oi, {nome}! {oferta} só até {fim}. Responda QUERO para garantir. Para não receber mais, responda SAIR.'],W07:['Reativação','{nome}, sentimos sua falta no {studio}! Para voltar, preparamos {oferta} até {fim}. Responda SAIR para não receber.'],W08:['Follow-up de lead parado','Oi, {nome}! Ainda posso te ajudar a começar? Tenho horários essa semana, das 6h às 22h.'],W09:['Créditos vencendo','Oi, {nome}! Você tem {saldo} créditos que vencem em {venc}. Quer que eu reserve seus horários desta semana?']};

function seed(){const st={
 role:'dono',
 mes:{n:6,entrou:15900,meta:39592,prev:40350,contratado:38900,inad:2.1,ativos:130},
 travas:{maxDesc:10,auto:false,paused:false,pisoCred:11.00},
 idleSent:false,flags:MODES.tec.flags.slice(),companionHolds:[],customModels:[],vendasSemOrigem:[],consultoras:['Júlia','Marcos'],repassePago:false,nid:300,ig:{conectado:true,limite:25,usados:3},waApi:'oficial',modo:'tec',freq:{feed:3,stories:5},
 aluno:{id:11,cargas:{'Leg press':[60,65,70,72],'Cadeira extensora':[25,27,30,30],'Remada baixa':[30,32,32,35]},pontos:340,ind:2,booked:[],cancel:null,mod:'EZbody'},
 kit:{studio:'Biohacking Studio',cor1:'#2563EB',cor2:'#0EA5E9',tom:'Falamos assim: direto, baseado em dados, respeitando o pouco tempo de quem nos procura.\nNão falamos: "milagre", "sem esforço", "corpo perfeito".',endereco:'Rua das Palmeiras, 120 · Moema',whatsapp:'(11) 99999-0000',instagram:'@biohackingstudio',hashtags:'#ezbody #biohacking #moema',logos:3,fotos:10},
 parceiros:[
  {id:1,nome:'Rafa Moreira',sexo:'M',inicio:'2026-06-01',tipo:'EZbody',contrato:'PJ · cessão de infraestrutura',q:{pico:22,padrao:10,vale:14,ns:2}},
  {id:2,nome:'Camila Torres',sexo:'F',inicio:'2026-06-01',tipo:'EZbody',contrato:'PJ · cessão de infraestrutura',q:{pico:16,padrao:8,vale:20,ns:1}},
  {id:3,nome:'Diego Lopes',sexo:'M',inicio:'2026-06-01',tipo:'Musculação',contrato:'PJ · cessão de infraestrutura',q:{pico:190,padrao:80,vale:150,ns:6}},
  {id:4,nome:'Bianca Reis',sexo:'F',inicio:'2026-06-01',tipo:'Cellu-Erase',contrato:'Salão-Parceiro 60% + franquia de avaliações R$ 1.500',q:{pico:4,padrao:2,vale:4,ns:0},aval:41},
  {id:5,nome:'Paulo Sena',sexo:'M',inicio:'2026-06-01',tipo:'RT',contrato:'Responsável Técnico CREF · R$ 400/mês',q:null}],
 demos:{usadas:17,limite:30,extras:0},
 clients:[
  {id:1,tempoCasaDias:305,sexo:'F',cpf:'111.037.059-01',nome:'Ana Souza',wa:'(11) 98811-2034',est:'risco',risco:'vermelho',prog:'seca',prot:'emag',plano:'Anual Âncora',pk:'anual',pay:'auto',valor:299,contrato:3588,dias:22,cred:{saldo:24,venc:'15/12'},motivo:'22 dias sem vir · 24 créditos parados · visitou FAQ de cancelamento',tl:['Mar · Comprou Anual Âncora (PIX Automático)','Nov · Frequência caiu','Há 7 dias · Visitou FAQ de cancelamento'],kan:'vermelho',auto:'Nenhuma (evita mensagem robótica)',consent:true},
  {id:2,tempoCasaDias:120,sexo:'M',cpf:'222.074.118-02',nome:'Bruno Lima',wa:'(11) 97722-4410',est:'risco',risco:'laranja',prog:'seca',prot:'emag',plano:'Trimestral',pk:'tri',pay:'auto',valor:336,contrato:1008,dias:5,pixFalhaH:30,cred:{saldo:0,venc:'—'},motivo:'PIX Automático não debitado há 30 h',recusado:true,tl:['Mês 4 · Renovação Mensal Flex','Há 30 h · PIX Automático não debitado (saldo insuficiente)'],kan:'laranja',auto:'Nova tentativa + PIX copia e cola enviado',consent:true},
  {id:3,sexo:'F',cpf:'333.111.177-03',semRespMin:125,firstPromo:'FUNDADOR',lastPromo:'FUNDADOR',promoDataEntrada:'2026-12-08',nome:'Carla Mendes',wa:'(11) 96655-1290',est:'lead',origem:'Instagram',promo:'FUNDADOR',perfil:'Firmeza e tônus',prog:'firm',valor:3360,tl:['Hoje 08h30 · Chegou pelo link FUNDADOR'],consent:true},
  {id:4,tempoCasaDias:3,medidas:[{data:'2026-12-05',cint:92,peso:78.4,fotoTag:'base'}],sexo:'F',cpf:'444.148.236-04',nome:'Mariana Costa',wa:'(11) 95544-8821',est:'novo',onb:3,adapt:1,prog:'vit',prot:'edema',plano:'Semestral',pk:'sem',pay:'avista',valor:298.92,contrato:1793.52,cred:{saldo:20,venc:'05/01'},perfilClin:'Lipedema',dor:8,dorTxt:'Dor tardia nota 8 após Adaptação 1',tl:['Dia 0 · Comprou Semestral à vista no PIX','Dia 1 · Adaptação 1 (Edema 5 Hz)','Dia 3 · Relatou dor 8/10 no WhatsApp D+2'],consent:true},
  {id:5,sexo:'F',cpf:'555.185.295-05',consultora:'Júlia',nome:'Juliana Rocha',wa:'(11) 94433-7781',est:'agendado',origem:'Indicação (Fernanda)',perfil:'Emagrecimento',prog:'seca',valor:3360,quando:'Hoje 16h',tl:['Ontem · Avaliação agendada'],consent:true},
  {id:6,posVisitaH:30,sexo:'M',cpf:'666.222.354-06',consultora:'Marcos',nome:'Pedro Alves',wa:'(11) 93322-9012',est:'proposta',origem:'Clínica parceira (nutrologia)',perfil:'Firmeza e tônus',prog:'firm',valor:3360,tl:['Ontem · Avaliação feita','Ontem · Proposta enviada (régua de 7 dias D+1)'],consent:true},
  {id:7,tempoCasaDias:245,sexo:'F',cpf:'777.259.413-07',duplaId:13,nome:'Fernanda Dias',wa:'(11) 92211-3345',est:'ativo',prog:'sculpt',prot:'hiper',plano:'Anual Âncora',pk:'anual',pay:'avista',valor:280,contrato:3360,dias:1,cred:{saldo:6,venc:'18/12'},tl:['Abr · Comprou Anual Âncora à vista','Jul · Formatura dia 90'],consent:true},
  {id:8,tempoCasaDias:35,sexo:'M',cpf:'888.296.472-08',nome:'Ricardo Nunes',wa:'(11) 91100-5567',est:'risco',risco:'amarelo',prog:'seca',prot:'emag',plano:'Mensal Flex',pk:'mensal',pay:'auto',valor:360,contrato:360,dias:8,cred:{saldo:17,venc:'14/12'},motivo:'8 dias sem check-in · 17 créditos vencem em 14/12',tl:['Nov · Comprou Mensal Flex','Há 8 dias · Último check-in'],kan:'amarelo',auto:'WhatsApp "Sentimos a sua falta!" assinado pelo parceiro',consent:true},
  {id:9,tempoCasaDias:150,sexo:'F',cpf:'999.333.531-09',nome:'Helena Prado',wa:'(11) 98877-6655',est:'congelado',prog:'vit',prot:'relax',plano:'Semestral',pk:'sem',pay:'avista',valor:298.92,contrato:1793.52,cred:{saldo:24,venc:'congelado'},volta:'15/12',tl:['Há 12 dias · Congelou 30 dias (viagem) · créditos pausados'],consent:true},
  {id:10,ultEmsDias:45,sexo:'M',cpf:'110.370.590-10',nome:'Marcos Vieira',wa:'(11) 97766-5544',est:'ex',prog:'seca',valor:0,motivoSaida:'Financeiro',wb:'D+60',kan:'cancelados',tl:['Out · Cancelou (financeiro)','D+30 · "Como você está?" enviado','D+60 · Prova social enviada'],consent:true},
  {id:11,caneta:true,tempoCasaDias:24,medidas:[{data:'2026-11-14',cint:84,peso:68.2,fotoTag:'base'},{data:'2026-11-28',cint:82.5,peso:67.1,fotoTag:'d14'},{data:'2026-12-05',cint:81,peso:66.4,fotoTag:'d21'}],sessoes:48,sexo:'F',cpf:'221.407.649-11',nome:'Patrícia Gomes',wa:'(11) 96543-2109',est:'novo',onb:24,adapt:3,prog:'firm',prot:'fibra',plano:'Trimestral',pk:'tri',pay:'avista',valor:319.20,contrato:957.60,cred:{saldo:14,venc:'22/12'},dias:0,tl:['Dia 0 · Comprou Trimestral à vista no PIX','Semana 2 · 3 adaptações concluídas','Dia 21 · Primeira vitória: -3 cm cintura'],consent:true},
  {id:14,sexo:'F',cpf:'144.518.826-14',ultEmsDias:18,nome:'Sônia Ribeiro',wa:'(11) 93456-7788',est:'ex',prog:'firm',valor:0,motivoSaida:'Falta de tempo',wb:'D+30',kan:'cancelados',tl:['Nov · Cancelou (falta de tempo) · última sessão EMS há 18 dias'],consent:true},
  {id:15,sexo:'F',cpf:'155.555.885-15',ultEmsDias:60,nome:'Cláudia Moura',wa:'(11) 94567-1122',est:'ex',prog:'vit',valor:0,motivoSaida:'Saúde ou lesão',wb:'D+60',kan:'cancelados',tl:['Out · Cancelou (saúde ou lesão: cirurgia no joelho)'],consent:true},
  {id:13,tempoCasaDias:245,sexo:'M',cpf:'131.413.767-13',duplaId:7,nome:'Gustavo Dias',wa:'(11) 92211-9988',est:'ativo',prog:'seca',prot:'emag',plano:'Anual Âncora',pk:'anual',pay:'avista',valor:280,contrato:3360,dias:2,cred:{saldo:12,venc:'18/12'},tl:['Abr · Comprou Anual Âncora à vista (casal com Fernanda)'],consent:true},
  {id:12,semRespMin:8,sexo:'M',cpf:'332.444.708-12',consultora:'Júlia',nome:'Lucas Martins',wa:'(11) 95432-1098',est:'conversa',origem:'Balcão',perfil:'Performance e definição',prog:'sculpt',valor:3360,tl:['Hoje · Entrou pela porta'],consent:true},
 ],
 templates:[
  {id:1,pid:1,mod:'EZbody',res:'EZbody 01',weekdays:[1,2,3,4,5],startH:6,endH:11,cap:1,active:true},
  {id:2,pid:2,mod:'EZbody',res:'EZbody 02',weekdays:[1,2,3,4,5],startH:10,endH:20,cap:1,active:true},
  {id:3,pid:3,mod:'Musculação',res:'Salão Bio-Force',weekdays:[1,2,3,4,5,6],startH:6,endH:21,cap:10,active:true},
  {id:4,pid:4,mod:'Cellu-Erase',res:'Cellu-Erase',weekdays:[2,4],startH:10,endH:16,cap:2,active:true},
  {id:5,pid:4,mod:'Avaliação',res:'Sala de Avaliação',weekdays:[1,2,3,4,5],startH:15,endH:18,cap:1,active:true},
  {id:6,pid:1,mod:'EZbody',res:'EZbody 01',weekdays:[1,2,3,4,5],startH:17,endH:21,cap:1,active:true}],
 slots:[],bookings:[],recurrings:[],waitlist:[{id:1,cid:12,mod:'EZbody',weekday:2,h:8,desde:'2026-12-01'},{id:2,cid:6,mod:'EZbody',weekday:4,h:18,desde:'2026-12-03'}],workoutLogs:[
  {id:1,bookingId:null,cid:11,pid:3,date:'2026-12-04',cargas:{'Leg press':72,'Remada baixa':35},emsInt:null,rpe:7,dor:2,notaAluno:'Senti a lombar no último set do leg press',respInstrutor:''},
  {id:2,bookingId:null,cid:7,pid:1,date:'2026-12-07',cargas:{},emsInt:65,rpe:8,dor:3,notaAluno:'Intensidade boa, pode subir?',respInstrutor:''}],
 notifications:[{id:1,toRole:'dono',cid:null,title:'Bem-vindo à v4',msg:'Agenda, aluno e parceiros agora usam os mesmos horários (slots) e reservas.',href:'agenda.html',read:false,h:'agora'}],
 expenses:[{id:1,desc:'Reposição de shots e café',cat:'Insumos',val:380,date:'2026-12-03',fixa:false},{id:2,desc:'Troca de eletrodos EZbody 02',cat:'Manutenção',val:640,date:'2026-12-05',fixa:false}],
 consentLogs:[{id:1,cid:11,tipo:'PAR-Q',ok:true,date:'2026-11-14'},{id:2,cid:11,tipo:'LGPD',ok:true,date:'2026-11-14'},{id:3,cid:4,tipo:'Imagem',ok:false,date:'2026-11-30'}],
 auditLogs:[],
 fin:{custodiaSaldo:28450,competenciaMes:15900,breakageMes:1420,pixTransfUsadas:26,proLabore:8900,pctLocacaoEquip:20,mesOperacao:6,caixaMes:15900},
 politicas:{lateCancelHoras:6,taxaDispPct:50,quorumFdsCreditos:3,maxFaltasOnboarding:2,faltasBloqueioAgenda:3,diasBloqueioAgenda:7,janelaFlexDias:7,janelaCativoDias:30,segregacaoGenero:'estrito',politicaSexoNaoInf:'cabine_exclusiva',tarifaPromoStartEms:false,tetoCativoPicoPct:100,graceHorasPix:48,equilibrioAtivo:true,equilibrioJanelaDias:14,equilibrioFolgaPts:10,tetoPrefCativoPct:60,tetoNovosPct:85},
 pid:1,
 conversas:[
  {id:1,cid:3,modo:'humano',dono:null,unread:2,msgs:[{de:'cli',t:'Oi! Quero saber da oferta FUNDADOR.',h:'08:30'},{de:'bot',t:'Oi, Carla! Aqui é do Biohacking Studio 💙 Qual é o seu objetivo principal?\n1) Emagrecer\n2) Firmeza e tônus\n3) Dor, inchaço ou 50+\n4) Performance e definição',h:'08:30'},{de:'cli',t:'2. Trabalho até tarde, só consigo depois das 19h',h:'08:32'},{de:'bot',t:'Entendi! Vou chamar uma consultora para te ajudar 😊',h:'08:32'}]},
  {id:2,cid:5,modo:'bot',dono:'Júlia',unread:0,msgs:[{de:'bot',t:'Oi, Juliana! Sua Avaliação Biohacking está confirmada para hoje às 16h. Endereço: Rua das Palmeiras, 120.',h:'Ontem'},{de:'cli',t:'Obrigada! Vou sim',h:'Ontem'},{de:'bot',t:'Lembrete: hoje às 16h é sua avaliação. Venha com roupa confortável e garrafa de água 💧',h:'08:00'}]},
  {id:3,cid:2,modo:'humano',dono:'Júlia',unread:1,msgs:[{de:'bot',t:'Oi, Bruno! O PIX Automático da renovação não foi debitado. Segue o PIX copia e cola para não perder seus créditos.',h:'Ontem'},{de:'cli',t:'Vou ver isso hoje à noite',h:'07:50'}]},
  {id:4,cid:10,modo:'humano',dono:null,unread:1,msgs:[{de:'bot',t:'Marcos, olha o resultado da turma de novembro: média de -4 cm de cintura em 8 semanas 💪 Quer fazer uma reavaliação gratuita?',h:'Seg'},{de:'cli',t:'Oi! Como funciona pra voltar? Tá mais barato?',h:'09:12'}]},
  {id:5,cid:12,modo:'bot',dono:'Júlia',unread:0,msgs:[{de:'op',t:'Oi Lucas, foi um prazer te receber! Te mando os horários da avaliação.',h:'09:40'}]}],
 reguas:[
  {id:'lead',n:'Lead novo → resposta em 30 s com pergunta de perfil e 2 horários',modo:'auto'},
  {id:'lead4h',n:'Lead sem resposta 4 h → "sua vaga fica reservada até às 20h"; 48 h → tarefa de ligação',modo:'auto'},
  {id:'fila',n:'Lead sem dono em 15 min → distribui para o próximo da fila',modo:'auto'},
  {id:'aval',n:'Avaliação agendada → confirmação, lembretes 24 h e 2 h, triagem PAR-Q',modo:'auto'},
  {id:'semvenda',n:'Avaliação sem venda → régua de 7 dias (D+1 resumo, D+3 depoimento, D+7 condição)',modo:'auto'},
  {id:'dor',n:'Sessão de adaptação EZbody → WhatsApp D+1 e D+2 sobre dor tardia (0-10)',modo:'auto'},
  {id:'cred',n:'Créditos parados → aviso 7 dias antes de vencer, com horários livres',modo:'auto'},
  {id:'risco',n:'Radar diário → amarelo recebe "Sentimos a sua falta!" do parceiro',modo:'auto'},
  {id:'cobranca',n:'PIX Automático não debitado → nova tentativa, PIX copia e cola e tarefa humana no 3º dia',modo:'auto'},
  {id:'fds',n:'Fim de semana → horário só abre com quórum de 3 créditos; convite para completar',modo:'sugestao'},
  {id:'upgrade',n:'Mês 2 do Mensal Flex / mês 11 do anual → oferta de plano mais longo',modo:'sugestao'},
  {id:'ocioso',n:'Horário vale < 35% com meta atrasada → oferta para ex-alunos e leads antigos',modo:'sugestao'},
  {id:'winback',n:'Fim do acesso → reativação D+30, D+60, D+90',modo:'auto'}],
 midia:[
  {id:1,nome:'Fachada do studio',g:'cinza',orig:'upload',tags:['espaço','fachada'],pessoa:false,aut:false,uso:12},
  {id:2,nome:'Equipamento EZbody 01',g:'azul',orig:'upload',tags:['equipamento','EMS'],pessoa:false,aut:false,uso:4},
  {id:3,nome:'Salão Bio-Force (luz circadiana)',g:'verde',orig:'upload',tags:['espaço','musculação'],pessoa:false,aut:false,uso:40},
  {id:4,nome:'Ana no leg press',g:'laranja',orig:'upload',tags:['aluna','musculação'],pessoa:true,aut:true,uso:60},
  {id:5,nome:'Mariana na sessão EZbody',g:'rosa',orig:'upload',tags:['aluna','EMS'],pessoa:true,aut:false,uso:99},
  {id:6,nome:'Rafa (parceiro EZbody)',g:'roxo',orig:'upload',tags:['equipe','parceiro'],pessoa:true,aut:true,uso:20},
  {id:7,nome:'Textura energia azul',g:'azul',orig:'ia',tags:['fundo','abstrato'],pessoa:false,aut:false,uso:90,cmd:'Fundo abstrato com ondas elétricas azuis, estilo minimalista, cores do Kit'},
  {id:8,nome:'Balcão de shots e café',g:'laranja',orig:'upload',tags:['espaço','self-service'],pessoa:false,aut:false,uso:45}],
 posts:[
  {id:1,tipo:'Divulgação',pilar:'Educativo EMS',modelo:'D02',titulo:'O que é EMS? Mitos e verdades',leg:'EMS não é milagre: é método. 40 minutos que cabem na sua agenda. Arrasta para ver os 4 mitos 👉 #ezbody',dia:0,hora:'19:00',st:'Publicado',midia:7,metr:{alc:2140,eng:186,seg:14,conv:6}},
  {id:2,tipo:'Divulgação',pilar:'Bastidor',modelo:'D03',titulo:'6h da manhã, luz fria',leg:'Assim começa o dia aqui no Biohacking Studio, das 6h às 22h. Vem conhecer: Rua das Palmeiras, 120',dia:1,hora:'07:30',st:'Publicado',midia:3,metr:{alc:980,eng:61,seg:3,conv:1}},
  {id:3,tipo:'Promoção',pilar:'',modelo:'P12',titulo:'Membros Fundadores · Anual',leg:'Membros Fundadores: Anual Âncora de R$ 299 por R$ 280/mês à vista no PIX até 31/12. Código FUNDADOR: bhs.link/fundador',dia:2,hora:'12:00',st:'Agendado',midia:2,promo:'FUNDADOR'},
  {id:4,tipo:'Divulgação',pilar:'Depoimento',modelo:'D05',titulo:'Depoimento Mariana',leg:'“Em 3 semanas já sinto as pernas mais leves” — Mariana',dia:3,hora:'19:00',st:'Rascunho',midia:5},
  {id:5,tipo:'Divulgação',pilar:'Dica',modelo:'D01',titulo:'3 dicas para a dor tardia',leg:'Dor no 2º dia é normal. 1) Hidrate · 2) Caminhe leve · 3) Durma bem. Quer treinar com acompanhamento? bhs.link/wa',dia:4,hora:'12:00',st:'Rascunho',midia:4},
  {id:6,tipo:'Promoção',pilar:'',modelo:'P03',titulo:'FUNDADOR contagem regressiva (story)',leg:'Faltam 23 dias para fechar as vagas de Membros Fundadores',dia:5,hora:'10:00',st:'Manual pendente',midia:7,promo:'FUNDADOR'},
  {id:7,tipo:'Divulgação',pilar:'Comunidade',modelo:'D11',titulo:'Apresente o parceiro: Rafa',leg:'Conheça o Rafa, técnico de EMS do nosso pool de parceiros.',dia:-1,hora:'19:00',st:'Publicado',midia:6,metr:{alc:1420,eng:133,seg:9,conv:2}},
  {id:8,tipo:'Divulgação',pilar:'Aviso',modelo:'D09',titulo:'Fim de semana sob demanda',leg:'Sábado e domingo: o horário abre quando juntar 3 créditos agendados. Reserve pelo app!',dia:-2,hora:'10:00',st:'Publicado',midia:8,metr:{alc:640,eng:22,seg:0,conv:0}}],
 promos:[
  {id:1,cod:'FUNDADOR',obj:'Novos alunos',oferta:'Anual Âncora à vista no PIX',plano:'anual',de:299,por:280,inicio:'01/12',fim:'31/12',meta:35,limite:50,custo:2000,st:'Ativa',cliques:412,leads:23,exp:11,vendas:9,receita:30240,publico:'Seguidores + página + clínicas parceiras'},
  {id:2,cod:'PREVENDA',obj:'Novos alunos',oferta:'Trimestral à vista com 1 avaliação extra',plano:'tri',de:336,por:319.2,inicio:'15/10',fim:'15/11',meta:20,limite:0,custo:1200,st:'Analisada',cliques:880,leads:41,exp:19,vendas:14,receita:13406.4,nota:4,conclusao:'Pré-venda via Meta Ads e clínicas parceiras converteu bem; gargalo foi o comparecimento (46%). Repetir com lembrete de 2 h mais forte.',publico:'Seguidores'},
  {id:3,cod:'VOLTA25',obj:'Reativar ex-alunos',oferta:'Semestral à vista + reavaliação',plano:'sem',de:318,por:298.92,inicio:'01/11',fim:'20/11',meta:8,limite:0,custo:300,st:'Encerrada',cliques:96,leads:12,exp:6,vendas:3,receita:5380.56,publico:'38 ex-alunos com consentimento'}]
 };buildAgenda(st);return st}

const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
const $=id=>document.getElementById(id);
const R=n=>'R$ '+Math.round(n).toLocaleString('pt-BR');
const R2=n=>'R$ '+Number(n).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const C=id=>S.clients.find(c=>c.id==id);
const P=id=>S.promos.find(p=>p.id==id);
const M=id=>S.midia.find(m=>m.id==id);
const PA=id=>S.parceiros.find(p=>p.id==id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const qs=k=>new URLSearchParams(location.search).get(k);
const first=n=>n.split(' ')[0];
const ini=n=>n.split(' ').map(x=>x[0]).slice(0,2).join('');
function fill(t,v){return t.replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m)}
function varsBase(extra){const k=S.kit,p=S.promos.find(x=>x.st=='Ativa')||{};return Object.assign({studio:k.studio,endereco:k.endereco,whatsapp:k.whatsapp,instagram:k.instagram,hashtags:k.hashtags,oferta:p.oferta,preco_de:p.de&&R(p.de),preco_por:p.por&&R(p.por),fim:p.fim,codigo:p.cod,link:p.cod?'bhs.link/'+p.cod.toLowerCase():'bhs.link/wa',vagas:vagasStart(),brinde:'4 créditos extras',plano:p.plano&&PRICE[p.plano][3]},extra||{})}
function vagasStart(){if(typeof S=='undefined'||!S.slots)return 9;const lim=addD(HOJE,7);return S.slots.filter(s=>s.mod=='Avaliação'&&s.date<=lim&&absH(s.date,s.h)>NOW_H&&stSlot(s)=='active').length}
const fmtMin=m=>m<60?m+' min':m<1440?Math.floor(m/60)+' h':Math.floor(m/1440)+' d';
// ---------- SLAs de captação: 15 min fila · 2 h · 4 h · 48 h · 7 dias ----------
function slaAvanca(min){const log=[];S.filaIdx=S.filaIdx||0;
 S.clients.filter(c=>['lead','conversa'].includes(c.est)&&!c.respondido).forEach(c=>{const a=c.semRespMin||0,b=a+min;c.semRespMin=b;
  if(b>=15&&!c.consultora){c.consultora=S.consultoras[S.filaIdx++%S.consultoras.length];c.tl.push(`Hoje · Sem dono em 15 min → distribuído para ${c.consultora}`);log.push(c.nome+' → '+c.consultora)}
  if(a<240&&b>=240){addMsg(c.id,'bot',`Oi, ${first(c.nome)}! Sua vaga para o Pacote Start fica pré-reservada até às 20h. Quer que eu confirme? 💙`);c.tl.push('Hoje · 4 h sem resposta: mensagem automática de vaga pré-reservada');log.push(c.nome+': msg 4 h')}
  if(a<2880&&b>=2880){c.tl.push('48 h sem resposta: card de ligação em Hoje');log.push(c.nome+': ligação 48 h')}
  if(b>=10080){c.est='perdido';c.motivoPerda='Sem resposta (7 dias)';c.tl.push('Hoje · 7 dias sem resposta → Frio / Perdido');evento(c,'lead','perdido','SLA 7 dias');log.push(c.nome+': perdido')}});
 S.clients.filter(c=>['visitou','proposta'].includes(c.est)).forEach(c=>c.posVisitaH=(c.posVisitaH||0)+min/60);
 return log}
function evento(c,de,para,motivo){(c.eventosEstagio=c.eventosEstagio||[]).push({de,para,motivo,quando:HOJE+' '+hfmt(NOW_H)})}
// ---------- Pacote Start ----------
function startDisponivel(c){if(!c.cpf)return 'Informe o CPF (1 Pacote Start por CPF)';const dig=x=>(x||'').replace(/\D/g,'');if(S.clients.some(x=>x.id!=c.id&&x.startPkg&&dig(x.cpf)==dig(c.cpf))||c.startPkg)return 'Este CPF já comprou o Pacote Start';return ''}
function venderStart(c){c.startPkg={ativo:true,pagoEm:HOJE,venceEm:addD(HOJE,START.dias),avalFeita:false,emsRest:1,muscRest:2,precoPago:START.preco};const sp=startSplit();
 S.fin.caixaMes+=START.preco;S.fin.competenciaMes+=START.preco;S.mes.entrou+=START.preco;(S.startLog=S.startLog||[]).push({pid:distribuiNovo('EZbody'),cid:c.id,date:HOJE,split:sp,liq:startLiquido(),promo:!!S.politicas.tarifaPromoStartEms});
 c.tl.push(`Hoje · Comprou Pacote Start (PIX ${R2(START.preco)}) · split ${R2(sp)} aos parceiros · válido até ${ddmm(c.startPkg.venceEm)}`)}
function credTag(c){if(!c.cred)return '';const s=c.cred.saldo;return `<span class="tag ${s==0?'t-red':s>=15?'t-yel':'t-grn'}">${s} créditos · vence ${c.cred.venc}</span>`}

// =====================================================================
// MOTOR DE AGENDA v4 · templates → slots (30 dias) → bookings
// =====================================================================
const DSEM=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const dtU=iso=>new Date(iso+'T00:00:00Z');
const addD=(iso,n)=>{const d=dtU(iso);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const dow=iso=>dtU(iso).getUTCDay();
const isFds=iso=>dow(iso)==0||dow(iso)==6;
const ddmm=iso=>iso.slice(8,10)+'/'+iso.slice(5,7);
const dlabel=iso=>DSEM[dow(iso)]+' '+ddmm(iso);
const absH=(iso,h)=>(dtU(iso)-dtU(HOJE))/36e5+h; // horas desde hoje 00h
const hfmt=h=>String(Math.floor(h)).padStart(2,'0')+'h'+(h%1?String(Math.round(h%1*60)).padStart(2,'0'):'');
const ATIVO=['confirmed','quorum_wait','presente'];
const BST={confirmed:['Confirmada','t-grn'],quorum_wait:['Aguardando quórum','t-yel'],presente:['Presente','t-blu'],falta:['Falta','t-red'],late_cancel:['Cancelada < 6 h','t-org'],cancelled:['Cancelada','']};
const SL=id=>S.slots.find(x=>x.id==id);
const BK=id=>S.bookings.find(x=>x.id==id);
const bOf=(sid,st)=>(st||S).bookings.filter(b=>b.slotId==sid&&ATIVO.includes(b.status));
const ocup=(s,st)=>(s.ext||0)+bOf(s.id,st).length+((st||S).companionHolds||[]).filter(h=>h.slotId==s.id).length;
const isAval=t=>t=='avaliacao'||t=='start_aval';
function crHora(date,h,st){st=st||S;return st.slots.filter(s=>s.date==date&&s.h==h&&s.status!='cancelled').reduce((t,s)=>t+(s.ext||0)*SERV[s.mod].cr+bOf(s.id,st).reduce((a,b)=>a+b.crCost,0),0)}
function stSlot(s){if(s.status=='cancelled')return 'cancelled';if(ocup(s)>=s.cap)return 'full';if(isFds(s.date)&&s.mod!='Avaliação'&&crHora(s.date,s.h)<S.politicas.quorumFdsCreditos)return 'quorum_pending';return 'active'}
const SST={active:['Vagas','t-grn'],full:['Lotado','t-org'],cancelled:['CANCELADO PELO STUDIO','t-red'],quorum_pending:['Aguardando quórum','t-yel']};
// gera slots concretos de um template (pula dias fechados e duplicados)
function genSlots(st,t,from,days){from=from||HOJE;days=days||30;let n=0;const step=t.mod=='Cellu-Erase'?2:1,dur=SERV[t.mod].durMin;
 for(let d=0;d<days;d++){const iso=addD(from,d);if(!t.weekdays.includes(dow(iso)))continue;if((st.fechados||[]).includes(t.pid+'|'+iso))continue;
  for(let h=t.startH;h+dur/60<=t.endH+0.01;h+=step){if(st.slots.some(s=>s.res==t.res&&s.date==iso&&s.h==h&&s.status!='cancelled'))continue;
   const seedx=(d*31+h*7+t.id*13)%10,fds=isFds(iso),pico=faixa(h,false)==0;
   let ext=0;if(!fds&&iso!=HOJE){if(t.cap==1)ext=t.mod=='Avaliação'?(seedx<3?1:0):(pico?(seedx<7?1:0):(seedx<2?1:0));else ext=Math.round(t.cap*(pico?(0.55+seedx/25):(0.1+seedx/30)));ext=Math.min(ext,t.cap)}
   st.slots.push({id:++st.nid,tplId:t.id,pid:t.pid,date:iso,h,durMin:dur,res:t.res,mod:t.mod,cap:t.cap,ext,extSexo:ext?(seedx%2?'M':'F'):null,status:'active',cancelReason:null});n++}}
 return n}
function buildAgenda(st){st.fechados=[];st.nid=1000;st.templates.forEach(t=>genSlots(st,t));
 const find=(date,h,res)=>st.slots.find(s=>s.date==date&&s.h==h&&s.res==res);
 const add=(date,h,res,cid,status,type)=>{const s=find(date,h,res);if(!s)return;s.ext=Math.min(s.ext,s.cap-1);
  st.bookings.push({id:++st.nid,slotId:s.id,cid,recId:null,type:type||(s.mod=='Avaliação'?'avaliacao':'regular'),crCost:SERV[s.mod].cr,repasse:repasse(s.mod,s.h,isFds(date)),status,checklist:{hidratado:false,alimentado:false,area:null},xpAwarded:0,createdAt:'2026-12-05'})};
 const T=HOJE,QUI='2026-12-10',QUA='2026-12-09',SAB='2026-12-12';
 // horários cativos (planos Trimestral/Semestral/Anual): pré-alocados em toda a janela gerada
 const cat=(cid,res,wds,h)=>{const rid=++st.nid,s0=st.slots.find(s=>s.res==res&&s.h==h);st.recurrings.push({id:rid,cid,pid:s0?s0.pid:1,mod:MODS[res],res,weekday:wds[0],h,freq:'weekly',active:true,cativo:true,modo:'horario',prefPid:null});
  wds.slice(1).forEach(w=>st.recurrings.push({id:++st.nid,cid,pid:s0?s0.pid:1,mod:MODS[res],res,weekday:w,h,freq:'weekly',active:true,cativo:true,modo:'horario',prefPid:null}));
  st.recurrings.filter(r=>r.cid==cid&&r.res==res&&r.h==h).forEach(r=>st.slots.filter(s=>s.res==res&&s.h==h&&dow(s.date)==r.weekday).forEach(s=>{s.ext=0;
   st.bookings.push({id:++st.nid,slotId:s.id,cid,recId:r.id,type:'recurring',crCost:SERV[s.mod].cr,repasse:repasse(s.mod,s.h,false),status:'confirmed',checklist:{hidratado:false,alimentado:false,area:null},xpAwarded:0,createdAt:'2026-11-20'})}))};
 cat(7,'EZbody 01',[2,4],6);cat(2,'EZbody 01',[2,4],8);cat(11,'EZbody 01',[2,4],18);cat(4,'EZbody 02',[2,4],10);st.recurrings.forEach(r=>{delete r.pid;delete r.res});
 const setSt=(cid,h,stt)=>{const b=st.bookings.find(b=>b.cid==cid&&st.slots.find(s=>s.id==b.slotId&&s.date==T&&s.h==h));if(b)b.status=stt};
 st.bookings.forEach(b=>{if(!b.recId)return;const c=st.clients.find(x=>x.id==b.cid),sl=st.slots.find(x=>x.id==b.slotId),v=c.cred&&c.cred.venc,[dd,mm]=(v||'').split('/');if(mm&&sl.date>(+mm>=12?'2026-':'2027-')+mm+'-'+dd)b.prealoc=true});
 setSt(7,6,'presente');setSt(2,8,'presente');add(T,7,'EZbody 01',8,'falta');add(T,10,'Salão Bio-Force',7,'confirmed');add(T,12,'Cellu-Erase',7,'confirmed');
 add(T,14,'Salão Bio-Force',1,'confirmed');add(T,16,'Sala de Avaliação',5,'confirmed','avaliacao');
 add(T,19,'EZbody 01',8,'confirmed');add(T,20,'Salão Bio-Force',11,'confirmed');
 add(QUI,10,'Salão Bio-Force',11,'confirmed');add(QUA,10,'EZbody 02',6,'confirmed');
 add(SAB,9,'Salão Bio-Force',7,'quorum_wait');add(SAB,9,'Salão Bio-Force',11,'quorum_wait')}
// validações de reserva · retorna texto do bloqueio ou ''
function podeReservar(cid,sid,o){o=o||{};const s=SL(sid),c=C(cid),sv=SERV[s.mod],st=stSlot(s);
 if(st=='cancelled')return 'Horário cancelado pelo studio';if(st=='full')return 'Horário lotado';
 if(absH(s.date,s.h)+(o.encaixe?1:0)<NOW_H)return 'Esse horário já passou';
 if(s.mod=='Avaliação'&&!isAval(o.type))return 'Horário exclusivo para Avaliação Biohacking';
 if(c.bloqAte&&c.bloqAte>HOJE&&!o.encaixe)return 'Agendamento antecipado bloqueado até '+ddmm(c.bloqAte)+' por faltas (só encaixe presencial)';
 if(!isAval(o.type)&&!o.cativo&&!o.encaixe&&!temCativo(c)&&s.date>addD(HOJE,S.politicas.janelaFlexDias))return `${c.plano||'Avulso'}: reserva só nos próximos ${S.politicas.janelaFlexDias} dias (horário cativo é dos planos Trimestral, Semestral e Anual)`;
 if(!o.cativo&&temCativo(c)&&s.date>addD(HOJE,S.politicas.janelaCativoDias))return 'Fora da janela de '+S.politicas.janelaCativoDias+' dias';
 {const g=canBookGender(s,c,o);if(!g.ok)return g.reason=='lotado'?'Horário lotado':'Horário indisponível'}
 const a0=absH(s.date,s.h),a1=a0+s.durMin/60;
 for(const b of S.bookings.filter(b=>b.cid==cid&&ATIVO.includes(b.status))){const x=SL(b.slotId);if(!x)continue;const b0=absH(x.date,x.h),b1=b0+x.durMin/60;
  if(x.id==sid)return 'Você já está nesse horário';
  if(a0<b1&&b0<a1)return 'Conflito com sua reserva de '+SNOME(x.mod)+' em '+dlabel(x.date)+' '+hfmt(x.h)+(x.durMin>60?' ('+x.durMin+' min)':'');
  if(s.mod=='EZbody'&&x.mod=='EZbody'&&Math.abs(a0-b0)<48)return 'Recuperação de 48 h do EZbody: há sessão em '+dlabel(x.date)+' '+hfmt(x.h)}
 if(o.cativo&&preAloc(c,s))return '';
 if(o.extraCr!=null){if(c.cred&&c.cred.saldo-o.extraCr<sv.cr)return 'Créditos insuficientes'}
 else if(sv.cr&&(!c.cred||c.cred.saldo<sv.cr))return 'Créditos insuficientes ('+(c.cred?c.cred.saldo:0)+' de '+sv.cr+')';
 return ''}
// ---------- Alocação dinâmica de gênero e duplas (lockGenero) ----------
// "estação" = todas as máquinas do mesmo serviço na mesma hora (EZbody 01 + 02; Cellu-Erase com 2 lugares)
function estacao(s){return S.slots.filter(x=>x.date==s.date&&x.h==s.h&&x.mod==s.mod&&x.status!='cancelled')}
function ocupantes(s,ignoraCid){const P=estacao(s),L=[];P.forEach(x=>{for(let i=0;i<(x.ext||0);i++)L.push({sexo:x.extSexo||'N',ext:true});
  bOf(x.id).forEach(b=>{if(b.cid!=ignoraCid)L.push(C(b.cid))});(S.companionHolds||[]).filter(h=>h.slotId==x.id).forEach(h=>{const hc=C(h.hostCid);L.push({sexo:hc.sexo,holdDe:h.hostCid,duplaId:hc.id})})});return L}
function canBookGender(slot,v,o){o=o||{};if(!SERV[slot.mod].lockGenero||!flag('lockGenero'))return{ok:true};
 const P=estacao(slot),cap=P.reduce((a,x)=>a+x.cap,0),occ=ocupantes(slot,v.id);
 if(occ.length>=cap)return{ok:false,reason:'lotado'};if(!occ.length)return{ok:true,canBringCompanion:cap>=2};
 const f=occ[0],pol=S.politicas;
 if(f.id&&(f.duplaId==v.id||v.duplaId==f.id))return{ok:true,isDuplaOverride:true};
 if(f.holdDe&&(f.holdDe==v.id||o.guestOf==f.holdDe))return{ok:true,isDuplaOverride:true};
 const bio=pol.segregacaoGenero=='biombo'&&f.aceitaBiombo&&v.aceitaBiombo;
 if(f.sexo=='N'||v.sexo=='N'||!v.sexo)return pol.politicaSexoNaoInf=='biombo'&&bio?{ok:true,viaBiombo:true}:{ok:false,reason:'indisponivel_genero'};
 if(f.sexo==v.sexo)return{ok:true};if(bio)return{ok:true,viaBiombo:true};return{ok:false,reason:'indisponivel_genero'}}
function genTag(s){if(!SERV[s.mod].lockGenero||!flag('lockGenero')||s.status=='cancelled')return '';const P=estacao(s),cap=P.reduce((a,x)=>a+x.cap,0),occ=ocupantes(s);
 if(occ.length!=1||cap<2)return '';const g=occ[0].sexo;return g=='F'?'<span class="gtag">♀ 1 vaga F (ou dupla)</span>':g=='M'?'<span class="gtag m">♂ 1 vaga M (ou dupla)</span>':'<span class="gtag">1 vaga · cabine exclusiva</span>'}
// "Reservar com acompanhante": trava a 2ª máquina por 15 min
function irmaoLivre(s){return estacao(s).find(x=>x.id!=s.id&&ocup(x)<x.cap)||(s.cap-ocup(s)>=2?s:null)}
function reservarComDupla(cid,sid){const c=C(cid),d=C(c.duplaId),s=SL(sid),s2=irmaoLivre(s);if(!d||!s2)return 'Sem 2ª máquina livre';
 const e=podeReservar(d.id,s2.id);if(e&&!/indispon/.test(e))return d.nome+': '+e;reservar(cid,sid,'regular');reservar(d.id,s2.id,'regular');return ''}
function criarHold(cid,sid,wa){const s=SL(sid),s2=irmaoLivre(s);if(!s2)return null;reservar(cid,sid,'regular');const h={id:++S.nid,slotId:s2.id,hostCid:cid,guestWa:wa,expiresAtMin:15,token:'inv'+S.nid};S.companionHolds.push(h);
 addMsg(cid,'bot',`Convite enviado para ${wa}: bhs.link/c/${h.token} (vaga travada por 15 min)`);return h}
function holdConfirma(hid,nome,sexo){const h=S.companionHolds.find(x=>x.id==hid),host=C(h.hostCid);S.companionHolds=S.companionHolds.filter(x=>x.id!=hid);
 const id=++S.nid;S.clients.push({id,nome:nome||'Convidado(a) de '+first(host.nome),wa:h.guestWa,sexo:sexo||host.sexo,est:'lead',origem:'Convite de aluno',prog:'seca',valor:3360,duplaId:host.id,tl:['Hoje · Confirmou convite de '+host.nome],consent:true,cred:{saldo:4,venc:ddmm(addD(HOJE,15))},indicadoPorId:host.id});
 reservar(id,h.slotId,'regular');return C(id)}
function holdExpira(hid){const h=S.companionHolds.find(x=>x.id==hid);S.companionHolds=S.companionHolds.filter(x=>x.id!=hid);if(h)avisaEspera(SL(h.slotId),'convite expirou')}
// ---------- Lista de espera de 1 toque ----------
function naFila(cid,s){return S.waitlist.find(w=>w.cid==cid&&w.slotId&&!w.notified&&(w.slotId==s.id||estacao(s).some(x=>x.id==w.slotId)))}
function entrarFila(cid,sid,prefPid){if(naFila(cid,SL(sid)))return false;S.waitlist.push({id:++S.nid,slotId:sid,cid,prefPid:prefPid||null,createdAt:HOJE,notified:false});return true}
const freqDe=cid=>S.bookings.filter(b=>b.cid==cid&&b.status=='presente').length;
// ---------- Horário cativo (Regras 1–4) ----------
const CATIVO_PK=['tri','sem','anual'];
function vencISO(c){const v=c.cred&&c.cred.venc;if(!v||!/^\d\d\/\d\d$/.test(v))return addD(HOJE,30);const [d,m]=v.split('/');return (+m>=12?'2026-':'2027-')+m+'-'+d}
const preAloc=(c,s)=>temCativo(c)&&s.date>vencISO(c);
const temCativo=c=>!!c&&CATIVO_PK.includes(c.pk)&&!['ex','perdido'].includes(c.est);
function tetoOk(mod,weekday,h,ignoraCid){if(mod!='EZbody'||faixa(h,false)!=0)return true;const n=S.recurrings.filter(r=>r.active&&r.cativo&&r.mod=='EZbody'&&r.weekday==weekday&&r.h==h&&r.cid!=ignoraCid).length;return (n+1)/2*100<=S.politicas.tetoCativoPicoPct}
// ---------- Equilíbrio entre profissionais ----------
// Índice = repasse recebido + previsto ÷ repasse possível, só nas horas disputadas (2+ profissionais no mesmo serviço)
const atende=(p,mod)=>p.tipo==mod;
const disputada=s=>new Set(estacao(s).map(x=>x.pid)).size>1;
const temDisputa=mod=>S.parceiros.filter(p=>atende(p,mod)).length>1;
function indices(mod){const J=S.politicas.equilibrioJanelaDias,a=addD(HOJE,-J),z=addD(HOJE,J),g={},bk={},out={};
 S.bookings.forEach(b=>(bk[b.slotId]=bk[b.slotId]||[]).push(b));
 S.slots.forEach(s=>{if(s.mod!=mod||s.status=='cancelled'||s.date<a||s.date>z)return;const k=s.date+'|'+s.h;(g[k]=g[k]||[]).push(s)});
 S.parceiros.filter(p=>atende(p,mod)).forEach(p=>out[p.id]={rec:0,pot:0,pct:null});
 Object.values(g).forEach(L=>{if(new Set(L.map(s=>s.pid)).size<2)return;L.forEach(s=>{const o=out[s.pid]=out[s.pid]||{rec:0,pot:0,pct:null},v=repasse(s.mod,s.h,isFds(s.date));o.pot+=v*s.cap;o.rec+=v*(s.ext||0);
  (bk[s.id]||[]).forEach(b=>{if(ATIVO.includes(b.status))o.rec+=v;else if(['late_cancel','falta'].includes(b.status))o.rec+=v*S.politicas.taxaDispPct/100})})});
 const novo=id=>{const p=PA(id);return p&&p.inicio&&p.inicio>addD(HOJE,-J)};
 Object.values(out).forEach(o=>{if(o.pot)o.pct=o.rec/o.pot*100});
 const vet=Object.keys(out).filter(id=>!novo(id)&&out[id].pct!=null),med=vet.length?vet.reduce((t,id)=>t+out[id].pct,0)/vet.length:50;
 Object.keys(out).forEach(id=>{if(novo(id)){out[id].pct=med;out[id].novo=true}else if(out[id].pct==null)out[id].pct=med});return out}
const indiceEq=(pid,mod)=>(indices(mod)[pid]||{pct:0}).pct;
function ocupTotal(pid,mod){const z=addD(HOJE,S.politicas.equilibrioJanelaDias),L=S.slots.filter(s=>s.pid==pid&&(!mod||s.mod==mod)&&s.status!='cancelled'&&s.date>=HOJE&&s.date<=z);const cap=L.reduce((a,s)=>a+s.cap,0);return cap?L.reduce((a,s)=>a+ocup(s),0)/cap*100:0}
const vizinha=s=>S.slots.some(x=>x.pid==s.pid&&x.date==s.date&&x.status!='cancelled'&&Math.abs(x.h-s.h)==1&&ocup(x)>0);
const ultAuto=pid=>S.bookings.reduce((m,b)=>b.origemAloc=='auto'&&(SL(b.slotId)||{}).pid==pid?Math.max(m,b.id):m,0);
const clienteNovo=c=>['lead','conversa','agendado','visitou','proposta','novo'].includes(c.est)&&!S.bookings.some(b=>b.cid==c.id&&b.status=='presente'&&!isAval(b.type));
// Decide quem atende naquela hora. Devolve {slot,origem,motivo,alt}; alt = a preferência do aluno não tinha vaga
function escolheSlot(cid,date,h,mod,o){o=o||{};const c=o.cli||C(cid),P=S.politicas;let L=S.slots.filter(s=>s.date==date&&s.h==h&&s.mod==mod&&s.status!='cancelled'&&ocup(s)<s.cap),alt=false;
 const r=(slot,origem,motivo)=>({slot,origem,motivo,alt});if(!L.length)return r(null,null,'lotado');
 const pp=o.prefPid!==undefined?o.prefPid:c.prefPid,sx=o.prefSexo!==undefined?o.prefSexo:c.prefSexoProf;
 if(pp&&PA(pp)&&atende(PA(pp),mod)){const x=L.find(s=>s.pid==pp);if(x)return r(x,'escolha','escolha do aluno');alt=true}
 else if(sx&&['EZbody','Cellu-Erase'].includes(mod)){const F=L.filter(s=>PA(s.pid).sexo==sx);if(F.length)L=F;else alt=true}
 if(L.length==1)return r(L[0],'auto','único com vaga');
 if(!P.equilibrioAtivo)return r(L[0],'auto','ordem da lista');
 if(c.est=='novo'){const ant=S.bookings.filter(b=>b.cid==c.id&&ATIVO.includes(b.status)&&!isAval(b.type)&&SL(b.slotId)&&SL(b.slotId).mod==mod&&absH(SL(b.slotId).date,SL(b.slotId).h)<absH(date,h)).sort((a,b)=>absH(SL(b.slotId).date,SL(b.slotId).h)-absH(SL(a.slotId).date,SL(a.slotId).h));
  if((c.adapt||0)+ant.filter(b=>b.status!='presente').length<3&&ant[0]){const x=L.find(s=>s.pid==SL(ant[0].slotId).pid);if(x)return r(x,'adaptacao','continuidade na adaptação')}}
 if(clienteNovo(c)){const F=L.filter(s=>ocupTotal(s.pid,mod)<=P.tetoNovosPct);if(F.length)L=F;if(L.length==1)return r(L[0],'auto','teto de novos alunos')}
 const I=indices(mod),ix=s=>I[s.pid].pct,mn=Math.min(...L.map(ix));
 L=L.filter(s=>ix(s)-mn<P.equilibrioFolgaPts);if(L.length==1)return r(L[0],'auto','menor índice');
 if(c.sexo=='F'&&!sx&&SERV[mod].lockGenero&&!ocupantes(L[0]).length){const n=s=>S.clients.filter(x=>x.prefSexoProf==PA(s.pid).sexo).length,m=Math.min(...L.map(n)),F=L.filter(s=>n(s)==m);if(F.length<L.length){L=F;if(L.length==1)return r(L[0],'auto','profissional menos pedido por sexo')}}
 const V=L.filter(vizinha);if(V.length)L=V;if(L.length==1)return r(L[0],'auto','aula na hora vizinha');
 L=L.slice().sort((a,b)=>ix(a)-ix(b)||ultAuto(a.pid)-ultAuto(b.pid));return r(L[0],'auto','menor índice (desempate)')}
// Porta de entrada (Pacote Start / primeira aula): menor índice, abaixo do teto de novos
function distribuiNovo(mod){const I=indices(mod);let L=S.parceiros.filter(p=>atende(p,mod)&&S.templates.some(t=>t.pid==p.id&&t.active));if(!L.length)L=S.parceiros.filter(p=>atende(p,mod));
 if(!S.politicas.equilibrioAtivo)return L[0].id;const F=L.filter(p=>ocupTotal(p.id,mod)<=S.politicas.tetoNovosPct);if(F.length)L=F;
 const k=p=>I[p.id].pct+(I[p.id].pot?(S.startLog||[]).filter(x=>(x.pid||1)==p.id).length*START.split.ems/I[p.id].pot*100:0);return L.slice().sort((a,b)=>k(a)-k(b))[0].id}
// Cativo com preferência: limite por profissional nas horas de pico disputadas
function tetoPrefOk(pid,mod,weekday,h,ignoraCid){if(faixa(h,false)!=0)return true;const H=new Set();S.slots.forEach(s=>{if(s.pid==pid&&s.mod==mod&&s.status!='cancelled'&&s.date>HOJE&&s.date<=addD(HOJE,7)&&!isFds(s.date)&&faixa(s.h,false)==0&&disputada(s))H.add(dow(s.date)+'|'+s.h)});
 if(!H.has(weekday+'|'+h))return true;const n=S.recurrings.filter(r=>r.active&&r.cativo&&r.modo=='preferencia'&&r.prefPid==pid&&r.mod==mod&&H.has(r.weekday+'|'+r.h)&&!(r.cid==ignoraCid&&r.weekday==weekday&&r.h==h)).length;return (n+1)/H.size*100<=S.politicas.tetoPrefCativoPct}
// Quem escolheu o profissional decide; os demais podem ser repassados. Não usa podeReservar: a trava de sexo vale para a hora inteira
const exigeProf=b=>{const r=b.recId&&S.recurrings.find(x=>x.id==b.recId);return b.origemAloc=='escolha'||!!(r&&r.modo=='preferencia')};
function substituto(b){const s=SL(b.slotId),c=C(b.cid),sx=['EZbody','Cellu-Erase'].includes(s.mod)&&c.prefSexoProf;const L=estacao(s).filter(x=>x.id!=s.id&&x.pid!=s.pid&&ocup(x)<x.cap&&(!sx||PA(x.pid).sexo==sx));if(L.length<2)return L[0]||null;const I=indices(s.mod);return L.sort((a,x)=>I[a.pid].pct-I[x.pid].pct)[0]}
const livreNaHora=s=>estacao(s).find(x=>x.id!=s.id&&x.pid!=s.pid&&ocup(x)<x.cap);
function reatribuir(bid,o){o=o||{};const b=BK(bid),s=SL(b.slotId),x=o.sid?SL(o.sid):substituto(b);if(!x||x.status=='cancelled'||ocup(x)>=x.cap||x.date!=s.date||x.h!=s.h||x.mod!=s.mod)return false;
 const c=C(b.cid);b.slotId=x.id;b.repasse=repasse(x.mod,x.h,isFds(x.date));b.origemAloc='troca';b.motivoAloc=o.motivo||'troca de profissional';
 c.tl&&c.tl.push(`Hoje · ${SNOME(s.mod)} ${dlabel(s.date)} ${hfmt(s.h)}: ${first(PA(s.pid).nome)} → ${first(PA(x.pid).nome)} (${b.motivoAloc})`);
 notify('aluno',b.cid,'Seu horário está mantido ✅',`${SNOME(x.mod)} ${dlabel(x.date)} ${hfmt(x.h)} será com ${first(PA(x.pid).nome)}.`,'aluno.html?t=agendar');
 notify('pers',b.cid,'Aula repassada',`${c.nome} · ${dlabel(x.date)} ${hfmt(x.h)}: ${first(PA(s.pid).nome)} → ${first(PA(x.pid).nome)}`,'instrutor.html');
 audit(o.ator||'Sistema','troca_profissional',`${c.nome} · ${dlabel(x.date)} ${hfmt(x.h)}`,`${first(PA(s.pid).nome)} → ${first(PA(x.pid).nome)} · ${b.motivoAloc}`);return true}
// Quantas aulas passam para outro profissional e quantas seriam canceladas
function prevCancela(L){let passa=0,cai=0;L.forEach(s=>{const vagas={};bOf(s.id).forEach(b=>{const x=!exigeProf(b)&&substituto(b);if(x&&(vagas[x.id]||0)+ocup(x)<x.cap){vagas[x.id]=(vagas[x.id]||0)+1;passa++}else cai++})});return{passa,cai}}
const ORIG_ALOC={auto:['automático','t-blu'],adaptacao:['adaptação: mesmo profissional','t-blu'],escolha:['escolha do aluno','t-pur'],troca:['profissional trocado','t-yel']};
const origTag=b=>b.origemAloc&&ORIG_ALOC[b.origemAloc]?`<span class="tag ${ORIG_ALOC[b.origemAloc][1]}" title="${esc(b.motivoAloc||'')}">${ORIG_ALOC[b.origemAloc][0]}</span>`:'';
function criarCativo(cid,sid,o){o=o||{};const s0=SL(sid),wd=dow(s0.date),c=C(cid);const rid=++S.nid;const pref=o.prefPid&&tetoPrefOk(o.prefPid,s0.mod,wd,s0.h,cid);S.recurrings.push({id:rid,cid,mod:s0.mod,weekday:wd,h:s0.h,freq:'weekly',active:true,cativo:true,modo:pref?'preferencia':'horario',prefPid:pref?o.prefPid:null});const com=pref?'com '+first(PA(o.prefPid).nome)+' (preferência)':'qualquer profissional';
 const feitos=alocaCativo(S.recurrings[S.recurrings.length-1]);c.tl&&c.tl.push(`Hoje · Horário cativo: ${DSEM[wd]} ${hfmt(s0.h)} ${SNOME(s0.mod)} · ${com} (${feitos} datas pré-alocadas)`);
 audit(c.nome,'cativo_criado',`${DSEM[wd]} ${hfmt(s0.h)} ${SNOME(s0.mod)}`,com);return rid}
function alocaCativo(r){let n=0;const datas=[...new Set(S.slots.filter(s=>s.mod==r.mod&&s.h==r.h&&dow(s.date)==r.weekday&&s.status!='cancelled'&&absH(s.date,s.h)>NOW_H).map(s=>s.date))].sort();
 datas.forEach(d=>{// verifica por data e hora: uma data liberada não pode voltar em outra máquina
  if(S.bookings.some(b=>{const x=SL(b.slotId);return b.cid==r.cid&&x&&x.date==d&&x.h==r.h&&x.mod==r.mod&&(ATIVO.includes(b.status)||b.liberada)}))return;
  const e=escolheSlot(r.cid,d,r.h,r.mod,{prefPid:r.modo=='preferencia'?r.prefPid:null});if(!e.slot||podeReservar(r.cid,e.slot.id,{cativo:true}))return;
  reservar(r.cid,e.slot.id,'recurring',r.id,e);n++});return n}
function liberarData(bid){const b=BK(bid),s=SL(b.slotId);const late=cancelarReserva(bid,'aluno');b.liberada=true;
 if(!late)notify('aluno',b.cid,'Data liberada',`${dlabel(s.date)} ${hfmt(s.h)} liberado. ${b.crCost} créditos de volta; sua série continua nas próximas semanas.`,'aluno.html?t=agendar');
 avisaEspera(s,late?'encaixe de última hora':'vaga liberada pelo titular');return late}
function avisaEspera(s,why){if(!flag('waitlist'))return 0;
 let fila=S.waitlist.filter(w=>w.slotId&&!w.notified&&estacao(s).some(x=>x.id==w.slotId)&&(!w.prefPid||w.prefPid==s.pid));
 fila=fila.sort((a,b)=>(a.prefPid?1:0)-(b.prefPid?1:0)||(flag('gamificacao')?freqDe(b.cid)-freqDe(a.cid):0)); // quem aceita qualquer profissional vem primeiro
 const alvo=fila.find(w=>!podeReservar(w.cid,s.id)||/Créditos/.test(podeReservar(w.cid,s.id)));
 if(alvo){alvo.notified=true;alvo.ofertaSlot=s.id;notify('aluno',alvo.cid,'🎉 Vaga liberada!',`${DSEM[dow(s.date)]} ${ddmm(s.date)} ${hfmt(s.h)} · ${SNOME(s.mod)}. Pegar agora com 1 toque.`,'aluno.html?t=agendar&pega='+s.id);notify('cons',alvo.cid,'Fila de espera acionada',C(alvo.cid).nome+' foi avisado(a) da vaga '+dlabel(s.date)+' '+hfmt(s.h),'agenda.html')}
 const W=S.waitlist.filter(w=>!w.slotId&&w.mod==s.mod&&w.weekday==dow(s.date)&&Math.abs(w.h-s.h)<=1);
 W.forEach(w=>{notify('cons',w.cid,'Interesse em horário: vaga aberta',`${C(w.cid).nome} aguarda ${DSEM[w.weekday]} ${hfmt(w.h)} · abriu ${s.res} ${dlabel(s.date)} ${hfmt(s.h)} (${why})`,'whatsapp.html?c='+w.cid);addMsg(w.cid,'bot',`Oi, ${first(C(w.cid).nome)}! Abriu vaga de ${SNOME(s.mod)} em ${dlabel(s.date)} às ${hfmt(s.h)}. Quer garantir?`)});return W.length+(alvo?1:0)}
function mudarCativo(rid,sid){const r=S.recurrings.find(x=>x.id==rid),c=C(r.cid),s=SL(sid);let n=0;
 S.bookings.filter(b=>b.recId==rid&&ATIVO.includes(b.status)&&absH(SL(b.slotId).date,SL(b.slotId).h)>NOW_H).forEach(b=>{b.status='cancelled';if(!b.prealoc&&c.cred)c.cred.saldo+=b.crCost;n++;avisaEspera(SL(b.slotId),'troca de horário fixo')});
 const de=DSEM[r.weekday]+' '+hfmt(r.h);Object.assign(r,{weekday:dow(s.date),h:s.h,mod:s.mod});if(r.modo=='preferencia'&&!tetoPrefOk(r.prefPid,r.mod,r.weekday,r.h,r.cid)){r.modo='horario';r.prefPid=null}const k=alocaCativo(r);c.tl.push(`Hoje · Horário fixo mudou: ${de} → ${DSEM[r.weekday]} ${hfmt(r.h)} (${k} datas)`);audit(c.nome,'cativo_mudou',de+' → '+DSEM[r.weekday]+' '+hfmt(r.h),'');return k}
function debitaCiclo(c){let n=0;S.bookings.filter(b=>b.cid==c.id&&b.prealoc&&ATIVO.includes(b.status)&&SL(b.slotId).date<=vencISO(c)).forEach(b=>{b.prealoc=false;c.cred.saldo-=b.crCost;n+=b.crCost});return n}
function suspenderCativo(c){let n=0;S.recurrings.filter(r=>r.cid==c.id&&r.active&&r.cativo).forEach(r=>{r.active=false;r.suspensa=true;
  S.bookings.filter(b=>b.recId==r.id&&ATIVO.includes(b.status)&&absH(SL(b.slotId).date,SL(b.slotId).h)>NOW_H+24).forEach(b=>{b.status='cancelled';b.suspensaPix=true;n++;avisaEspera(SL(b.slotId),'inadimplência PIX')})});
 c.cativoSuspenso=true;c.tl.push(`Hoje · PIX não regularizado em ${S.politicas.graceHorasPix} h: ${n} reservas cativas liberadas para a lista de espera`);
 notify('aluno',c.id,'Horários fixos suspensos','Seu PIX Automático não foi regularizado. Pague para tentar recuperar seus horários.','aluno.html?t=conta');audit('Sistema','cativo_suspenso',c.nome,n+' reservas liberadas');return n}
function reativarCativo(c){let n=0;S.recurrings.filter(r=>r.cid==c.id&&r.suspensa).forEach(r=>{r.active=true;r.suspensa=false;n+=alocaCativo(r)});c.cativoSuspenso=false;if(n||c.tl)c.tl.push(`Hoje · Cativos reativados (${n} datas recuperadas; as tomadas pela lista de espera ficam com quem reservou)`);return n}
function reservar(cid,sid,type,recId,aloc){const s=SL(sid),c=C(cid),sv=SERV[s.mod];
 const b={id:++S.nid,slotId:sid,cid,recId:recId||null,type:type||'regular',crCost:recId?sv.cr:crDe(s),repasse:repasse(s.mod,s.h,isFds(s.date)),status:'confirmed',checklist:{hidratado:false,alimentado:false,area:null},xpAwarded:0,createdAt:HOJE,origemAloc:aloc?aloc.origem:null,motivoAloc:aloc?aloc.motivo:null};
 S.bookings.push(b);if(recId&&preAloc(c,s))b.prealoc=true;else if(b.crCost&&c.cred)c.cred.saldo-=b.crCost;
 if(c.tl)c.tl.push(`Hoje · Reservou ${SNOME(s.mod)} ${dlabel(s.date)} ${hfmt(s.h)}${b.crCost?' (-'+b.crCost+' cr)':''}`);
 quorumSync(s.date,s.h);return b}
function quorumSync(date,h){if(!isFds(date))return;const q=S.politicas.quorumFdsCreditos,cr=crHora(date,h);
 S.slots.filter(s=>s.date==date&&s.h==h).forEach(s=>bOf(s.id).forEach(b=>{
  if(cr>=q&&b.status=='quorum_wait'){b.status='confirmed';notify('aluno',b.cid,'Quórum atingido ✅',`${dlabel(date)} ${hfmt(h)} confirmado (${cr}/${q} créditos). Biometria liberada 20 min antes.`,'aluno.html?t=agendar')}
  else if(cr<q&&b.status=='confirmed')b.status='quorum_wait'}))}
function cancelarReserva(bid,quem){const b=BK(bid),s=SL(b.slotId),c=C(b.cid),late=absH(s.date,s.h)-NOW_H<S.politicas.lateCancelHoras;
 if(late){b.status='late_cancel';c.faltasSeq=(c.faltasSeq||0)+1;checaBloqueio(c)}else{b.status='cancelled';if(c.cred&&!b.prealoc)c.cred.saldo+=b.crCost}
 c.tl&&c.tl.push(`Hoje · ${late?'Cancelou com menos de '+S.politicas.lateCancelHoras+' h (créditos consumidos)':'Cancelou (créditos devolvidos)'}: ${SNOME(s.mod)} ${dlabel(s.date)} ${hfmt(s.h)}`);
 if(!late&&!b.liberada&&quem!='silencioso')avisaEspera(s,'cancelamento');
 audit(quem||'aluno',late?'late_cancel':'cancel_booking',`${c.nome} · ${SNOME(s.mod)} ${dlabel(s.date)} ${hfmt(s.h)}`,'');quorumSync(s.date,s.h);return late}
function checaBloqueio(c){const P=S.politicas;if((c.faltasSeq||0)>=P.faltasBloqueioAgenda){c.bloqAte=addD(HOJE,P.diasBloqueioAgenda);notify('aluno',c.id,'Agendamento antecipado pausado',`Você teve ${c.faltasSeq} faltas/cancelamentos tardios seguidos. Até ${ddmm(c.bloqAte)} só encaixe presencial.`,'aluno.html?t=agendar');notify('cons',c.id,'Aluno bloqueado por faltas',c.nome+' atingiu '+c.faltasSeq+' faltas seguidas','cliente.html?id='+c.id)}
 if(c.est=='novo'&&(c.faltasSeq||0)>=P.maxFaltasOnboarding&&c.risco!='vermelho'){c.est='risco';c.risco='amarelo';c.kan='amarelo';c.motivo=c.faltasSeq+' faltas no onboarding'}}
function cancelarSlot(sid,mot,ator){const s=SL(sid);s.status='cancelled';s.cancelReason=mot;const todos=bOf(sid),bs=todos.filter(b=>exigeProf(b)||!reatribuir(b.id,{motivo:first(PA(s.pid).nome)+' indisponível: '+mot,ator}));
 bs.forEach(b=>{const outro=livreNaHora(s);b.status='cancelled';const c=C(b.cid);if(c.cred&&!b.prealoc)c.cred.saldo+=b.crCost;c.tl&&c.tl.push(`Hoje · Horário ${dlabel(s.date)} ${hfmt(s.h)} cancelado pelo studio (${mot}) · ${b.crCost} cr estornados`);
  notify('aluno',b.cid,'Horário cancelado pelo studio',`${SNOME(s.mod)} ${dlabel(s.date)} ${hfmt(s.h)}: ${mot}. ${b.crCost} créditos estornados. ${outro?'Nesse mesmo horário há vaga com '+first(PA(outro.pid).nome)+'. Toque para reservar.':'Toque para remarcar.'}`,'aluno.html?t=agendar'+(outro?'&vaga='+outro.id:''))});
 audit(ator||'parceiro','cancel_slot',`${s.res} ${dlabel(s.date)} ${hfmt(s.h)} · ${bs.length} cancelada(s) · ${todos.length-bs.length} repassada(s)`,mot);quorumSync(s.date,s.h);return bs.length}
function checkinB(bid){const b=BK(bid),c=C(b.cid),s=SL(b.slotId);b.status='presente';c.faltasSeq=0;if(c.risco)c.dias=0;
 if(c.id==S.aluno.id&&!b.xpAwarded){b.xpAwarded=10;S.aluno.pontos+=10}
 if(c.est=='agendado'&&s.mod=='Avaliação'){c.est='visitou';c.tl.push('Hoje · Check-in na avaliação')}}
function faltaB(bid){const b=BK(bid),c=C(b.cid),s=SL(b.slotId);b.status='falta';c.faltasSeq=(c.faltasSeq||0)+1;c.tl.push(`Hoje · Falta (no-show) ${SNOME(s.mod)} ${hfmt(s.h)} · créditos consumidos`);
 if(c.est=='agendado'){c.est='lead';c.tl.push('Hoje · Voltou para lead (faltou na avaliação)')}checaBloqueio(c)}
function notify(toRole,cid,title,msg,href){S.notifications.unshift({id:++S.nid,toRole,cid,title,msg,href:href||'',read:false,h:'agora'})}
function audit(actor,action,target,mot){S.auditLogs.unshift({id:++S.nid,actor,action,target,mot:mot||'',date:HOJE+' '+hfmt(NOW_H)})}
function minhasNotif(){return S.notifications.filter(n=>S.role=='aluno'?n.toRole=='aluno'&&n.cid==S.aluno.id:S.role=='pers'?n.toRole=='pers':['dono','cons','gestor'].includes(n.toRole))}
function sino(){const L=minhasNotif();openM(`<h1>🔔 Notificações</h1>${L.map(n=>`<div class="card act ${n.read?'b-gry':'b-blu'}"><div class="grow"><b>${esc(n.title)}</b><div class="mut">${esc(n.msg)}</div><div class="mut" style="font-size:12px">${n.h}</div></div>${n.href?`<a class="btn sm" href="${n.href}">Abrir</a>`:''}</div>`).join('')||'<p class="mut">Nada por aqui.</p>'}<div class="btnrow"><button onclick="closeM();act('Notificações lidas',()=>minhasNotif().forEach(n=>n.read=true))">Marcar todas como lidas</button></div>`)}
function lockTxt(s){const n=bOf(s.id).length;return n?`🔐 Biometria ativa ${hfmt(s.h-1/3)}–${hfmt(s.h+s.durMin/60+1/3)}`:'🔒 Fechadura inativa (sem reserva)'}
function fdsPendentes(){const m={};S.bookings.filter(b=>b.status=='quorum_wait').forEach(b=>{const s=SL(b.slotId);m[s.date+'|'+s.h]=[s.date,s.h]});return Object.values(m)}

let S=JSON.parse(localStorage.getItem(KEY)||'null')||seed();
(function migra(){const d=seed();for(const k in d)if(S[k]===undefined)S[k]=d[k];S.politicas={...d.politicas,...S.politicas};if(!Array.isArray(S.flags))S.flags=d.flags;
 d.clients.forEach(dc=>{const c=S.clients.find(x=>x.id==dc.id);if(!c)S.clients.push(dc);else for(const k in dc)if(c[k]===undefined)c[k]=dc[k]});
 S.clients.forEach(c=>{if(c.sexo===undefined)c.sexo='';if(!c.tl)c.tl=[]});
 d.parceiros.forEach(dp=>{const p=S.parceiros.find(x=>x.id==dp.id);if(p)for(const k in dp)if(p[k]===undefined)p[k]=dp[k]});
 S.recurrings.forEach(r=>{if(!r.modo){r.modo='horario';r.prefPid=null}delete r.pid;delete r.res})})();
// ---------------- UX: toast / desfazer / modal ----------------
let tT;
function toast(msg,undo){const t=$('toast');$('tmsg').textContent=msg;$('tund').style.display=undo?'':'none';$('tund').onclick=()=>{undo();t.style.display='none'};t.style.display='flex';clearTimeout(tT);tT=setTimeout(()=>t.style.display='none',5000)}
function act(msg,fn){const snap=JSON.stringify(S);fn();save();render();toast(msg,()=>{S=JSON.parse(snap);save();render()})}
function openM(h){$('mbox').innerHTML=h;$('ovl').style.display='flex'}
function closeM(){$('ovl').style.display='none'}

// ---------------- Navegação ----------------
const NAV=[
 ['Operação do dia',[['hoje','Hoje','hoje.html','◉',['dono','gestor','cons','pers']],['whatsapp','WhatsApp','whatsapp.html','✆',['dono','gestor','cons']],['agenda','Agenda e check-in','agenda.html','▦',['dono','gestor','cons']],['instrutor','Painel do parceiro','instrutor.html','⚡',['dono','gestor','pers']]]],
 ['Clientes',[['funil','Funil de leads (CRM)','funil.html','⇢',['dono','gestor','cons']],['carteira','Carteira e resgate','carteira.html','☺',['dono','gestor','cons','pers']]]],
 ['Vender',[['novo','Novo cliente (10 s)','novo.html','＋',['dono','gestor','cons']],['avaliacao','Avaliação e proposta','avaliacao.html','✓',['dono','gestor','cons','pers']]]],
 ['Propaganda',[['propaganda','Painel e calendário','propaganda.html','📣',['dono','gestor']],['pecas','Criar peças','pecas.html','🎨',['dono','gestor']],['biblioteca','Biblioteca e Kit da marca','biblioteca.html','🖼',['dono','gestor']],['promocoes','Promoções e resultado','promocoes.html','🏷',['dono','gestor']]]],
 ['Gestão',[['numeros','Números e caixa','numeros.html','▲',['dono','gestor','cons']],['parceiros','Parceiros e repasses','parceiros.html','🤝',['dono','gestor','pers']],['config','Configurações e travas','configuracoes.html','⚙',['dono']]]]];
const BOTTOM={dono:['hoje','funil','agenda','novo','numeros'],gestor:['hoje','funil','agenda','novo','numeros'],cons:['hoje','funil','agenda','novo','numeros'],pers:['hoje','instrutor','parceiros','avaliacao']};
const BOT_LBL={funil:'Clientes',novo:'Vender'};
const SUBP={funil:[['funil','Funil','funil.html'],['carteira','Carteira','carteira.html']],carteira:[['funil','Funil','funil.html'],['carteira','Carteira','carteira.html']],novo:[['novo','Novo cliente','novo.html'],['avaliacao','Avaliação e proposta','avaliacao.html']],avaliacao:[['novo','Novo cliente','novo.html'],['avaliacao','Avaliação e proposta','avaliacao.html']]};
function navItem(id){for(const g of NAV)for(const it of g[1])if(it[0]==id)return it}
function groupOf(id){for(const g of NAV)if(g[1].some(i=>i[0]==id))return g[0];return 'Piloto'}
function badge(id){
 if(id=='whatsapp')return S.conversas.filter(c=>c.modo=='humano'&&c.unread).length;
 if(id=='propaganda')return S.posts.filter(p=>p.st=='Rascunho'||p.st=='Falhou').length;
 if(id=='hoje')return actions().filter(a=>a.who.includes(RK())).length;
 if(id=='carteira')return S.clients.filter(c=>c.risco=='vermelho').length;
 if(id=='funil')return S.clients.filter(c=>c.est=='lead').length;
 return 0}
function setRole(r){S.role=r;save();
 if(r=='aluno'){location.href='aluno.html';return}
 const it=navItem(PAGE.id);if(PAGE.id=='aluno'||(it&&!it[4].includes(r))){location.href=r=='pers'?'instrutor.html':'hoje.html';return}
 render()}
function resetAll(){if(confirm('Restaurar todos os dados de demonstração?')){localStorage.removeItem(KEY);S=seed();save();location.href='index.html'}}
function topbar(){return `<header class="top"><button id="menuBtn" onclick="document.querySelector('aside').classList.toggle('open')">☰</button>
 <a class="logo" href="index.html">Biohacking<i>Studio</i></a><span class="tag-sim hide-m">PILOTO · MÊS ${S.mes.n}</span><span class="sp"></span>
 <span class="hide-m" style="font-size:12px;opacity:.7">Ver como:</span><select onchange="setRole(this.value)">${Object.entries(ROLES).map(([k,v])=>`<option value="${k}" ${S.role==k?'selected':''}>${v}</option>`).join('')}</select>
 <button onclick="sino()" title="Notificações" style="position:relative">🔔${(()=>{const n=minhasNotif().filter(x=>!x.read).length;return n?`<span class="n" style="position:absolute;top:-4px;right:-4px;background:#DC2626;color:#fff;border-radius:9px;font-size:11px;padding:0 5px">${n}</span>`:''})()}</button><button class="hide-m" onclick="resetAll()" title="Restaurar dados">↺</button></header>`}
function shell(inner){
 const side=`<aside><a href="index.html" class="${PAGE.id=='index'?'on':''}">🗺 Mapa do piloto</a>`+NAV.map(([g,items])=>{const vis=items.filter(i=>i[4].includes(S.role));if(!vis.length)return'';return `<div class="grp">${g}</div>`+vis.map(([id,l,href,ic])=>{const n=badge(id);return `<a href="${href}" class="${PAGE.id==id?'on':''}"><span>${ic}</span>${l}${n?`<span class="n">${n}</span>`:''}</a>`}).join('')}).join('')+`<div class="grp">App do aluno</div><a href="#" onclick="setRole('aluno');return false">📱 Abrir app da aluna</a></aside>`;
 const bot=`<nav class="bottom">${(BOTTOM[S.role]||[]).map(id=>{const it=navItem(id);return `<a href="${it[2]}" class="${PAGE.id==id?'on':''}"><b>${it[3]}</b>${BOT_LBL[id]||it[1].split(' ')[0]}</a>`}).join('')}</nav>`;
 const it=navItem(PAGE.id);const warn=it&&!it[4].includes(S.role)?`<div class="help">Esta tela é do perfil <b>${it[4].map(r=>ROLES[r]).join(', ')}</b>. Você está vendo como ${ROLES[S.role]}.</div>`:'';
 return topbar()+`<div class="wrap">${side}<main><div class="crumb">${groupOf(PAGE.id)} › ${PAGE.title}</div>${SUBP[PAGE.id]?`<nav class="subp" aria-label="Subtelas">${SUBP[PAGE.id].map(([k,l,h])=>`<a href="${h}" class="${PAGE.id==k?'on':''}">${l}</a>`).join('')}</nav>`:''}<h1>${PAGE.title}</h1>${PAGE.desc?`<p class="desc">${PAGE.desc}</p>`:''}${warn}${inner}</main></div>${bot}`}
let PAGE={};
function render(){let html;try{html=PAGE.view()}catch(e){console.error(e);html=`<div class="card" style="border-left:4px solid #DC2626"><h3>Esta tela encontrou um erro</h3><p class="mut">${esc(e.message)}</p><div class="btnrow"><button onclick="localStorage.removeItem('bhs_wiz');location.reload()">Recarregar</button><button class="p" onclick="resetAll()">↺ Restaurar dados de demonstração</button></div></div>`}$('root').innerHTML=PAGE.raw?html:shell(html);if(PAGE.after)PAGE.after()}
function adaptaModo(){const tec=(S.modo||'tec')=='tec',p2=MOD_IMG.find(x=>x[0]=='P02');p2[1]=tec?'Pacote Start Biohacking (R$ 59,90)':'Aula experimental grátis';p2[3]=tec?'Captar novos alunos (entrada paga)':'Captar novos alunos';
 MOD_TXT.L05=tec?['Pacote Start','Pacote Start Biohacking: avaliação + 1 EMS + 2 musculação por R$ 59,90 até {fim}. Só {vagas} vagas. Garanta: {link}']:['Experimental','Aula experimental grátis até {fim}. Só {vagas} vagas. Agende: {link}'];
 (S.customModels||[]).forEach(m=>{if(!MOD_IMG.some(x=>x[0]==m[0]))MOD_IMG.push(m)})}
// Regra de feed: nenhum pilar aparece duas vezes seguidas
function pilarConflito(dia,pilar,ignoraId){if(!pilar)return null;const F=S.posts.filter(p=>p.tipo=='Divulgação'&&p.pilar&&p.id!=ignoraId&&!['Descartado','Falhou'].includes(p.st)&&!/D09|D12|P03|P04/.test(p.modelo||'')).sort((a,b)=>a.dia-b.dia);
 const ant=F.filter(p=>p.dia<dia).pop(),pos=F.find(p=>p.dia>dia),mesmo=F.find(p=>p.dia==dia);return [ant,pos,mesmo].find(p=>p&&p.pilar==pilar)||null}
const temPrecoPrazo=t=>/R\$\s?\d|\d+\s?%|até\s+\d{1,2}\/\d{1,2}/i.test(t||'');
// Atribuição de vendas: último toque, janela de 15 dias após o fim
const promoISO=dm=>{const [d,m]=dm.split('/');return (+m>=6?'2026-':'2027-')+m+'-'+d};
function attributeSale(c,saleDate,manualCod,valor){let p=manualCod?S.promos.find(x=>x.cod==manualCod):null,motivo='';
 if(!p){const cod=c.lastPromo||c.promo;p=cod&&S.promos.find(x=>x.cod==cod);
  if(p){const ini=promoISO(p.inicio),fim=promoISO(p.fim),ent=c.promoDataEntrada||ini;if(ent<ini||ent>fim){motivo='lead entrou fora da vigência';p=null}else if(saleDate>addD(fim,15)){motivo='venda '+Math.round((dtU(saleDate)-dtU(fim))/864e5)+' dias após o fim (> 15)';p=null}}else motivo='sem código'}
 if(!p){S.vendasSemOrigem.push({cid:c.id,date:saleDate,valor,motivo});return null}
 p.vendas++;p.receita+=valor||0;
 if(['Encerrada','Analisada'].includes(p.st)){p.snapshot={vendas:p.vendas,receita:p.receita,data:saleDate};(p.snapLog=p.snapLog||[]).push({data:saleDate,txt:`+1 venda (${c.nome}) atribuída após o fim · retrato atualizado`})}
 return p}
function boot(cfg){PAGE=cfg;adaptaModo();document.title=cfg.title+' · Biohacking Studio';
 document.body.insertAdjacentHTML('beforeend','<div id="root"></div><div id="toast" role="status" aria-live="polite"><span id="tmsg"></span><button id="tund">Desfazer (5s)</button></div><div id="ovl" role="dialog" aria-modal="true" onclick="if(event.target===this)closeM()"><div class="m" id="mbox"></div></div>');
 render()}

// ---------------- Ações do dia (compartilhadas) ----------------
function actions(){const L=[];
 S.clients.forEach(c=>{
  if(c.est=='risco'&&c.risco=='vermelho'&&!c.cancelReq)L.push({cls:'b-red',c,v:c.contrato,t:`${c.motivo} · ${c.plano} (${R(c.contrato)} em risco)`,b:'Ligar agora',fn:`ligar(${c.id})`,who:['dono','cons']});
  if(c.cancelReq)L.push({cls:'b-red',c,v:c.contrato||c.valor,t:'Abriu o fluxo de cancelamento no app agora · ligue antes de confirmar',b:'Ligar agora',fn:`ligar(${c.id})`,who:['dono','cons']});
  if(c.est=='risco'&&c.risco=='laranja')L.push({cls:'b-org',c,v:c.valor,t:c.recusado?`PIX Automático não debitado ontem (${R(c.valor)} · ${c.plano}) · 0 créditos`:`${c.motivo}`,b:c.recusado?'Cobrar PIX':'Iniciar atendimento',fn:c.recusado?`cobrar(${c.id})`:`ligar(${c.id})`,who:['dono','cons']});
  if(['lead','conversa'].includes(c.est)&&!c.respondido&&(c.semRespMin||0)>=120)L.push({cls:(c.semRespMin>=2880?'b-red':'b-org'),c,v:c.valor*2,t:`${c.semRespMin>=2880?'48 h sem resposta: ligação obrigatória':'⏱ SLA > 2 h sem resposta'} · ${c.origem||''} · consultora: ${c.consultora||'sem dono'}`,b:c.semRespMin>=2880?'Ligar':'Responder',fn:c.semRespMin>=2880?`ligar(${c.id})`:`location.href='whatsapp.html?c=${c.id}'`,who:['dono','cons']});
  if(['visitou','proposta'].includes(c.est)&&(c.posVisitaH||0)>=48&&!c.followOk)L.push({cls:'b-org',c,v:c.valor,t:'Follow-up 48 h pós-visita sem proposta fechada',b:'Ligar',fn:`ligar(${c.id})`,who:['dono','cons']});
  if(c.est=='lead'&&!c.respondido&&(c.semRespMin||0)<120)L.push({cls:'b-blu',c,v:c.valor,t:`Lead novo · ${c.origem}${c.promo?' '+c.promo:''} · ${c.perfil} · sem resposta há ${fmtMin(c.semRespMin||0)}`,b:'Responder',fn:`location.href='whatsapp.html?c=${c.id}'`,who:['dono','cons']});
  if(c.dor>=7&&!c.dorAvisado)L.push({cls:c.dor>=9?'b-red':'b-yel',c,v:c.contrato||c.valor,t:`${c.est=='novo'?'Onboarding dia '+c.onb+' · ':''}${c.dorTxt}`,b:'Avisar parceiro',fn:`avisarPers(${c.id})`,who:['dono','cons']});
  if(c.persAlert)L.push({cls:'b-red',c,v:(c.contrato||c.valor)+1,t:`Alerta de dor: ${c.dorTxt}`,b:'Ver no painel',fn:`location.href='instrutor.html'`,who:['pers']});
  if(c.est=='novo'&&c.onb<=14&&!c.persAlert)L.push({cls:'b-blu',c,v:c.valor/2,t:`Onboarding dia ${c.onb} · Adaptação EZbody ${Math.min(3,(c.adapt||0)+1)}/3`,b:'Ver ficha',fn:`location.href='cliente.html?id=${c.id}'`,who:['pers']});
  if(c.est=='agendado'&&!c.confirmado)L.push({cls:'b-blu',c,v:c.valor*0.6,t:`Avaliação Biohacking ${c.quando} · ${c.perfil} · triagem PAR-Q enviada`,b:'Confirmar',fn:`confirmarAval(${c.id})`,who:['cons','dono']});
  if(c.cred&&c.est!='congelado'&&c.cred.saldo>=12&&!c.credAvisado&&c.est!='risco')L.push({cls:'b-yel',c,v:c.cred.saldo*CRED*0.5,t:`${c.cred.saldo} créditos parados · vencem em ${c.cred.venc} (${R(c.cred.saldo*CRED)} de valor percebido)`,b:'Reservar horários',fn:`lembrarCred(${c.id})`,who:['dono','cons']});
 });
 const hum=S.conversas.filter(c=>c.modo=='humano'&&c.unread&&C(c.cid).est!='lead');
 if(hum.length)L.push({cls:'b-blu',c:{nome:`${hum.length} conversa(s) esperando humano`},v:900,t:'WhatsApp: '+hum.map(h=>C(h.cid).nome).join(', '),b:'Abrir caixa',fn:`location.href='whatsapp.html'`,who:['dono','cons']});
S.clients.filter(c=>c.recusado&&c.pixFalhaH!=null&&temCativo(c)&&!c.cativoSuspenso).forEach(c=>{const falta=S.politicas.graceHorasPix-c.pixFalhaH;L.push({cls:'b-org',c,v:c.valor*2,t:`Trava de renovação: PIX falhou há ${c.pixFalhaH} h · ${S.recurrings.filter(r=>r.cid==c.id&&r.active&&r.cativo).length} horário(s) cativo(s) liberam em ${falta} h se não pagar`,b:'Simular +'+falta+' h',fn:`simGrace(${c.id})`,who:['dono','cons']})});
 fdsPendentes().forEach(([d,h])=>L.push({cls:'b-yel',c:{nome:`${dlabel(d)} ${hfmt(h)}: ${crHora(d,h)} de ${S.politicas.quorumFdsCreditos} créditos para abrir`},v:200,t:'Fim de semana só abre com quórum (cobre ~R$ 10/h de energia e climatização)',b:'Convidar alunos',fn:`quorum('${d}',${h})`,who:['dono','cons']}));
 if(!S.repassePago)L.push({cls:'b-gry',c:{nome:'Repasse quinzenal de 15/12 aos parceiros'},v:500,t:'Custódia Asaas liberada conforme check-ins · revise antes de liberar',b:'Revisar',fn:`location.href='parceiros.html'`,who:['dono']});
 const rasc=S.posts.filter(p=>p.st=='Rascunho').length;
 if(rasc)L.push({cls:'b-gry',c:{nome:`${rasc} post(s) esperando sua aprovação`},v:300,t:'Propaganda · fila de aprovação do Instagram',b:'Revisar',fn:`location.href='propaganda.html'`,who:['dono']});
 S.promos.filter(p=>p.st=='Encerrada').forEach(p=>L.push({cls:'b-gry',c:{nome:`Promoção ${p.cod} encerrada sem análise`},v:250,t:`${p.vendas}/${p.meta} vendas · escreva a conclusão e dê a nota`,b:'Analisar',fn:`location.href='promocoes.html?id=${p.id}'`,who:['dono']}));
 if(!S.idleSent&&!S.travas.paused)L.push({cls:'b-grn',c:{nome:'Sugestão: horário vale 14h às 16h'},v:1200,t:'Ocupação 28% (< 35%) e meta atrasada · reserva custa meio crédito (0,5x) no vale por 7 dias · ex-alunos com consentimento avisados',b:'Aprovar oferta',fn:'aprovarIdle()',who:['dono']});
 S.clients.forEach(c=>{
  if(c.est=='novo'){const M=c.marcos=c.marcos||{};const d=c.onb||0;
   if(d>=14&&d<=21&&!M.d14)L.push({cls:'b-grn',c,v:c.valor,t:'Dia '+d+' · Primeira vitória: lançar medidas, carga e foto',b:'Lançar',fn:`marcoM(${c.id},14)`,who:['pers']});
   if(d>=30&&d<60&&!M.d30)L.push({cls:'b-blu',c,v:c.valor,t:'Dia 30 · Anamnese curta de ajuste + oferta de adicional da fase Novo',b:'Registrar',fn:`marcoM(${c.id},30)`,who:['pers','cons']});
   if(d>=60&&d<90&&!M.d60)L.push({cls:'b-blu',c,v:c.valor,t:'Dia 60 · Checagem de consistência (≥ 80% das semanas = Hábito Formado)',b:'Checar',fn:`marcoM(${c.id},60)`,who:['dono']});
   if(d>=90&&!M.d90)L.push({cls:'b-grn',c,v:c.valor*2,t:'Dia 90 · Formatura: PDF, depoimento, indicação e proposta de renovação',b:'Formatura',fn:`marcoM(${c.id},90)`,who:['cons']})}
  if(c.pk=='mensal'&&(c.tempoCasaDias||0)>=30&&c.tempoCasaDias<60&&!c.upOk&&!['ex','perdido'].includes(c.est))L.push({cls:'b-grn',c,v:c.valor*3,t:'Janela de upgrade · mês 2 do Mensal Flex: oferecer Trimestral (horário cativo)',b:'Oferecer',fn:`upgradeM(${c.id},'tri')`,who:['dono','cons']});
  if(c.pk=='anual'&&(c.tempoCasaDias||0)>=300&&c.tempoCasaDias<=335&&!c.upOk&&c.est!='ex')L.push({cls:'b-grn',c,v:c.contrato,t:'Janela de renovação · mês 11 do Anual: renovar antes do vencimento',b:'Oferecer',fn:`upgradeM(${c.id},'anual')`,who:['dono','cons']});
  if(c.rtPend)L.push({cls:'b-yel',c,v:c.valor,t:`Retorno em ${c.ultEmsDias} dias (< 30): aprovar pulo das 3 adaptações? (RT CREF)`,b:'Decidir',fn:`rtDecide(${c.id})`,who:['dono','pers']})});
 return L.sort((a,b)=>b.v-a.v)}
function actionCards(L){return L.map(a=>`<div class="card act ${a.cls}"><div class="grow"><b>${a.c.id?`<a href="cliente.html?id=${a.c.id}" style="color:inherit">${a.c.nome}</a>`:a.c.nome}</b><div class="mut">${a.t}</div></div><button class="${a.cls=='b-grn'?'g':'p'} sm" onclick="${a.fn}">${a.b}</button></div>`).join('')}
function ligar(id){const c=C(id);openM(`<h1>Resgate: ${c.nome}</h1><p class="mut">${c.motivo||''} · ${c.plano||''}</p>
<div class="card"><div class="big">📞 ${c.wa}</div>${credTag(c)}<div class="btnrow"><a class="btn sm" href="whatsapp.html?c=${id}">Abrir WhatsApp</a></div></div>
<h3>Roteiro sugerido (editável)</h3><div class="card edit" contenteditable="true">1. "Oi ${first(c.nome)}, aqui é do Biohacking Studio. Sentimos sua falta — está tudo bem?"<br>2. Ouvir o motivo sem interromper.<br>3. Lembrar dos créditos que ainda tem e oferecer: horário no vale (mais vaga), congelar 30 dias ou reavaliação gratuita.<br>4. Reservar a próxima sessão ainda na ligação.</div>
<label>Registrar desfecho</label><div class="btnrow"><button class="g" onclick="desfecho(${id},'salvo')">Aluno salvo</button><button onclick="desfecho(${id},'congelado')">Congelou</button><button onclick="desfecho(${id},'semcontato')">Sem contato</button><button class="r" onclick="desfecho(${id},'cancelou')">Cancelou</button></div>`)}
function desfecho(id,d){closeM();act({salvo:'Aluno salvo registrado',congelado:'Congelamento registrado (créditos pausados)',semcontato:'Tentativa registrada',cancelou:'Cancelamento registrado · régua win-back iniciada'}[d],()=>{const c=C(id);
 if(d=='salvo'){c.est='ativo';c.kan='salvo';c.risco=null;c.cancelReq=false;c.dias=0;c.tl.push('Hoje · Resgatado na ligação');if(S.aluno.id==id)S.aluno.cancel=null}
 if(d=='congelado'){c.est='congelado';c.kan='salvo';c.risco=null;c.cancelReq=false;c.volta='07/01';if(c.cred)c.cred.venc='congelado';c.tl.push('Hoje · Congelou 30 dias')}
 if(d=='semcontato'){c.tl.push('Hoje · Ligação sem contato')}
 if(d=='cancelou')cancelar(c,'Contato do gestor')})}
function cancelar(c,mot){evento(c,c.est,'ex',mot);c.cancelMes=true;c.est='ex';c.kan='cancelados';c.risco=null;c.cancelReq=false;c.motivoSaida=mot;c.wb='D+30 agendado';c.tl.push('Hoje · Cancelou ('+mot+') · entrou na régua D+30/60/90');S.mes.contratado-=c.valor||0}
function cobrar(id){const c=C(id);openM(`<h1>Cobrar ${c.nome}</h1><p class="mut">${R(c.valor)} · ${c.motivo}</p>
<label>Mensagem (editável)</label><textarea>Oi ${first(c.nome)}! O PIX Automático da renovação (${R(c.valor)}) não foi debitado. Para liberar seus 24 créditos do mês, segue o PIX copia e cola abaixo 👇</textarea>
<div class="card"><b>PIX copia e cola (Asaas)</b><div class="mut" style="word-break:break-all">00020126580014BR.GOV.BCB.PIX0136bhs-${c.id}-asaas520400005303986540${Math.round(c.valor)}.00</div><button class="sm" onclick="toast('Código PIX copiado')">Copiar</button></div>
<div class="btnrow"><button class="p" onclick="if(confirm('Enviar cobrança PIX de ${R(c.valor)} para ${c.nome}?')){closeM();act('Cobrança PIX enviada no WhatsApp',()=>{const c=C(${id});c.recusado=false;c.motivo='PIX enviado, aguardando';c.risco='amarelo';c.kan='amarelo';c.tl.push('Hoje · PIX copia e cola enviado');addMsg(${id},'op','Segue o PIX copia e cola para liberar seus créditos 👇')})}">Enviar cobrança</button><button class="g" onclick="closeM();act('Pagamento PIX confirmado · 24 créditos liberados',()=>{const c=C(${id});c.est='ativo';c.kan='salvo';c.risco=null;c.recusado=false;c.cred={saldo:24,venc:'07/01'};c.pixFalhaH=null;S.mes.entrou+=c.valor;c.tl.push('Hoje · Pagou via PIX · 24 créditos');if(c.cativoSuspenso)reativarCativo(c)})">Já pagou</button></div>`)}
function avisarPers(id){act('Parceiro avisado · alerta no topo do painel',()=>{const c=C(id);c.dorAvisado=true;c.persAlert=true;c.tl.push('Hoje · Parceiro avisado sobre dor '+c.dor+'/10')})}
function confirmarAval(id){act('Confirmação enviada com lembrete de 2 h',()=>{const c=C(id);c.confirmado=true;c.tl.push('Hoje · Confirmação enviada');addMsg(id,'bot','Confirmado! Te esperamos '+c.quando+'. 💙')})}
function lembrarCred(id){act('Aviso de créditos enviado no WhatsApp com horários livres',()=>{const c=C(id);c.credAvisado=true;c.tl.push('Hoje · Avisado: '+c.cred.saldo+' créditos vencem em '+c.cred.venc);addMsg(id,'bot',fill(MOD_WA.W09[1],{nome:first(c.nome),saldo:c.cred.saldo,venc:c.cred.venc}))})}
function quorum(d,h){if(!confirm('Enviar convite para 18 alunos que costumam treinar no fim de semana?'))return;act('Convite enviado · 1 aluno reservou · quórum recalculado',()=>{const s=S.slots.find(x=>x.date==d&&x.h==h&&x.mod=='Musculação'&&x.status!='cancelled');if(s){s.ext=(s.ext||0)+1;quorumSync(d,h)}})}
function simGrace(id){const c=C(id);if(!confirm(`Avançar o relógio ${S.politicas.graceHorasPix-c.pixFalhaH} h sem pagamento de ${c.nome}?`))return;act('Prazo de 48 h vencido · cativos liberados para a lista de espera',()=>{c.pixFalhaH=S.politicas.graceHorasPix;suspenderCativo(c)})}
function aprovarIdle(){if(!confirm('Ativar meio crédito (0,5x) nas reservas de 14h às 16h por 7 dias e avisar 12 ex-alunos com consentimento?'))return;act('Oferta de meio crédito ativa no vale',()=>{S.idleSent=true;S.ofertaVale={h0:14,h1:16,ate:addD(HOJE,7)};audit('Dono','oferta_vale','14h-16h','0,5 crédito')})}
const ocupHora=(date,h)=>{const L=S.slots.filter(s=>s.date==date&&s.h==h&&s.status!='cancelled');const cap=L.reduce((a,s)=>a+s.cap,0);return cap?L.reduce((a,s)=>a+ocup(s),0)/cap:0};
const descontoBloqueado=(date,h)=>ocupHora(date,h)>0.9; // > 90%: nenhum desconto
function crDe(s){const sv=SERV[s.mod],o=S.ofertaVale;if(o&&s.date<=o.ate&&s.h>=o.h0&&s.h<o.h1&&!descontoBloqueado(s.date,s.h)&&ocupHora(s.date,s.h)<0.35)return sv.cr/2;return sv.cr}
function marcoM(id,d){const c=C(id);const F={14:`<h1>Primeira vitória · ${c.nome}</h1><div class="grid g2"><div><label>Cintura (cm)</label><input id="mc" type="number" value="${(c.medidas||[]).slice(-1)[0]?.cint||85}"></div><div><label>Peso (kg)</label><input id="mp" type="number" value="${(c.medidas||[]).slice(-1)[0]?.peso||70}"></div></div><label>Foto (tag)</label><input id="mf" value="d14">`,
 30:`<h1>Dia 30 · ${c.nome}</h1><label>Ajuste de protocolo</label><input id="mc" value="Mantém ${PROTS[c.prot||'fibra'].n}"><p class="mut">Oferta da fase Novo: Avaliação corporal extra (R$ 20) e Pacote 4 Bio-Force (R$ 55).</p>`,
 60:`<h1>Dia 60 · ${c.nome}</h1><p>Semanas cumpridas: <b>${c.semanasOk||7}/8</b> (${Math.round((c.semanasOk||7)/8*100)}%)</p><p class="mut">≥ 80% = selo Hábito Formado; abaixo disso, alerta preventivo.</p>`,
 90:`<h1>Formatura · ${c.nome}</h1><p>Gera resumo em PDF, pede depoimento, envia link de indicação e proposta de renovação. O cliente passa de Novo para Ativo.</p>`}[d];
 openM(F+`<div class="btnrow"><button class="p" onclick="marcoOk(${id},${d})">Concluir marco</button></div>`)}
function marcoOk(id,d){const c=C(id),v=k=>$(k)?$(k).value:null;const cint=+v('mc'),peso=+v('mp'),tag=v('mf');closeM();act('Marco do dia '+d+' concluído',()=>{c.marcos=c.marcos||{};c.marcos['d'+d]=true;
 if(d==14){(c.medidas=c.medidas||[]).push({data:HOJE,cint,peso,fotoTag:tag});c.vitoria=true;notify('aluno',c.id,'🏆 Primeira vitória registrada','Veja sua evolução no app.','aluno.html?t=treino')}
 if(d==30){c.tl.push('Dia 30 · Anamnese de ajuste: '+v('mc'));addMsg(c.id,'bot','Parabéns pelo 1º mês! Que tal uma avaliação corporal extra por R$ 20? 💙')}
 if(d==60){const ok=(c.semanasOk||7)/8>=0.8;c.selo=ok?'Hábito Formado':null;c.tl.push('Dia 60 · '+(ok?'Selo Hábito Formado':'Alerta preventivo de consistência'))}
 if(d==90){evento(c,'novo','ativo','formatura dia 90');c.est='ativo';c.tl.push('Dia 90 · Formatura: PDF, depoimento, indicação e renovação enviados');addMsg(c.id,'bot','Formatura! 🎓 Seu relatório de 90 dias está pronto. Conta pra gente como foi? E indique um amigo: bhs.link/i/'+c.id)}})}
function upgradeM(id,pk){const c=C(id),p=PRICE[pk];if(!confirm(`Enviar proposta de ${p[3]} (${R2(p[0])}/mês) para ${c.nome}?`))return;act('Proposta enviada no WhatsApp',()=>{c.upOk=true;addMsg(id,'bot',`${first(c.nome)}, que tal garantir seu horário fixo com o ${p[3]}? Sai por ${R2(p[4]/p[2])}/mês à vista no PIX.`);c.tl.push('Hoje · Proposta de '+p[3]+' (janela de upgrade)')})}
function rtDecide(id){const c=C(id);openM(`<h1>Retorno de ${c.nome}</h1><p>Última sessão EMS há <b>${c.ultEmsDias} dias</b> (< 30). O RT pode liberar o pulo das 3 adaptações.</p><div class="btnrow"><button class="g" onclick="closeM();act('RT aprovou pular a adaptação',()=>{const c=C(${id});c.rtPend=false;c.adapt=3;c.tl.push('Hoje · RT Paulo Sena aprovou pular as 3 adaptações');audit('RT Paulo Sena','pula_adaptacao',c.nome,'retorno < 30 dias')})">Aprovar pulo</button><button onclick="closeM();act('Adaptação mantida',()=>{const c=C(${id});c.rtPend=false;c.adapt=0})">Manter 3 adaptações</button></div>`)}
function reativar(id){const c=C(id);act('Plano reativado',()=>{evento(c,'ex','novo','reativação');c.est='novo';c.kan=null;c.onb=0;c.plano=c.plano||'Mensal Flex';c.pk=c.pk||'mensal';c.valor=c.valor||360;c.cred={saldo:24,venc:ddmm(addD(HOJE,30))};
 if((c.ultEmsDias||99)<30){c.rtPend=true;c.adapt=0;notify('pers',c.id,'RT: aprovar pulo de adaptação',`${c.nome} voltou com ${c.ultEmsDias} dias sem EMS`,'hoje.html');c.tl.push('Hoje · Reativou · retorno < 30 dias: pendência para o RT')}
 else{c.adapt=0;c.tl.push('Hoje · Reativou · adaptação reiniciada (3 sessões)')}})}
function addMsg(cid,de,t){let cv=S.conversas.find(x=>x.cid==cid);if(!cv){cv={id:++S.nid,cid,modo:'humano',dono:null,unread:0,msgs:[]};S.conversas.unshift(cv)}cv.msgs.push({de,t,h:'agora'});if(de=='cli')cv.unread++}
function perder(id){openM(`<h1>Marcar como perdido</h1><p class="mut">Motivo obrigatório — é ele que torna a reativação certeira.</p><div class="opt">${['Preço','Horário','Distância','Sem resposta','Outro'].map(m=>`<button onclick="closeM();act('Lead perdido · entra na base de reativação',()=>{const c=C(${id});c.est='perdido';c.motivoPerda='${m}';c.tl.push('Hoje · Perdido: ${m}')})">${m}</button>`).join('')}</div>`)}
function startWiz(id){localStorage.setItem('bhs_wiz',JSON.stringify({step:1,cid:id,parq:false,pq:{},sexo:(C(id)||{}).sexo||'',bonus:'cashback',cat:[],an:{},adj:null,dur:'anual',desc:0,pay:'avista'}));location.href='avaliacao.html'}
