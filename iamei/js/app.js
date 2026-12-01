// IAMEI: controle de estoque para microempreendedor (MEI). roda todo no navegador, sem servidor.

// dados: o db guarda usuário, produtos e vendas e o save() grava no navegador (localStorage).
// quando tiver servidor, é aqui que entra o banco de dados na nuvem
const K='iamei:v1';
const vazio=()=>({user:null,on:false,products:[],sales:[]});
function load(){try{return JSON.parse(localStorage.getItem(K))||vazio()}catch(e){return vazio()}}
let db=load();
function save(){try{localStorage.setItem(K,JSON.stringify(db))}catch(e){}}

// funções pequenas que uso em vários lugares
const $=s=>document.querySelector(s);
const val=id=>$('#'+id).value.trim();
const R=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); // escapa caracteres especiais pro texto digitado não quebrar a tela
function msg(t){const d=$('#t');d.textContent=t;d.classList.add('on');clearTimeout(msg.i);msg.i=setTimeout(()=>d.classList.remove('on'),2200)}
let armed;const sure=k=>armed===k||(armed=k,msg('Toque de novo para confirmar'),setTimeout(()=>armed=0,3000),false);

// navegação: view é a tela aberta, go() troca de tela e render() desenha de novo
let view=db.user&&db.on?'home':'splash',editId=null;
function go(v,id){view=v;editId=id||null;render()}
function render(){
  const telas={splash,register,login,home,products,form,sale,photo:photoV,reports,profile};
  $('#app').innerHTML=telas[view]()+(['home','products','reports','profile'].includes(view)?navBar():'');
  window.scrollTo(0,0);
}

// telas: cada uma é uma função que devolve o HTML dela
const art='<svg class="art" viewBox="0 0 120 120" aria-hidden="true"><rect x="38" y="8" width="52" height="100" rx="9" fill="none" stroke="currentColor" stroke-width="4"/><rect x="46" y="26" width="36" height="16" rx="4" fill="#4FC398"/><rect x="46" y="48" width="36" height="16" rx="4" fill="#4FC398" opacity=".6"/><circle cx="24" cy="48" r="9" fill="#4FC398"/><rect x="14" y="60" width="20" height="40" rx="6" fill="currentColor"/></svg>';
const head=()=>'<div class="top"><b class="logo">IAMEI</b></div>';
const hd=t=>'<div class="top flat"><b class="logo">IAMEI</b><span>'+t+'</span></div>';
const navBar=()=>'<nav>'+[['home','🏠','Início'],['products','📦','Produtos'],['reports','📊','Relatórios'],['profile','👤','Perfil']].map(([v,i,t])=>`<button class="${view===v?'on':''}" onclick="go('${v}')"><i>${i}</i>${t}</button>`).join('')+'</nav>';

const splash=()=>`${head()}<div class="body c">${art}<h2>Seu estoque organizado, sem complicação.</h2><p class="mut">Cadastre produtos com uma foto, controle suas vendas e nunca mais perca o controle do seu negócio.</p><button class="btn" onclick="go('${db.user?'login':'register'}')">Organizar<br>meu estoque</button></div>`;

const register=()=>`${head()}<div class="body c"><h2>Que bom ter você aqui! 👋</h2><p class="mut sm">Preencha seus dados para começar a organizar seu negócio.</p>
<input id="n" placeholder="Seu nome completo"><input id="e" type="email" placeholder="Seu melhor e-mail"><input id="p" type="password" placeholder="Crie uma senha"><input id="p2" type="password" placeholder="Confirme sua senha">
<button class="btn" onclick="doRegister()">Criar minha conta</button><p class="sm">Já tem uma conta? <button class="lnk red" onclick="go('login')">Faça login</button></p></div>`;

const login=()=>`${head()}<div class="body c"><h2>Bem-vindo(a) de volta!</h2>${art}<input id="e" type="email" placeholder="Seu e-mail"><input id="p" type="password" placeholder="Sua senha"><button class="lnk red sm" onclick="msg('Com servidor, enviaremos um e-mail de recuperação.')">Esqueci minha senha</button><button class="btn" onclick="doLogin()">Login</button><p class="sm">Ainda não tem uma conta? <button class="lnk red" onclick="go('register')">Cadastre-se</button></p></div>`;

function home(){
  const low=db.products.filter(p=>p.qty<=p.min),total=db.products.reduce((s,p)=>s+p.qty*p.price,0),best=ranking()[0];
  return `${hd('')}<div class="body"><h3>Bem-vindo, ${esc(db.user.name.split(' ')[0])}.</h3>
  <p class="red sm">${low.length?`Você tem ${low.length} produto${low.length>1?'s':''} com estoque baixo!`:'Estoque em dia ✔'}</p>
  <button class="btn pill" onclick="go('photo')">📷 Adicionar com foto</button><button class="btn pill" onclick="go('sale')">🛒 Registrar venda</button>
  <div class="card"><b>Atenção: Estoque baixo</b>${low.slice(0,3).map(p=>`<div class="row mut">${esc(p.name)} (Restam ${p.qty})</div>`).join('')||'<div class="row mut">Nada por aqui 🎉</div>'}<button class="lnk g" onclick="go('products')">Ver todos…</button></div>
  <div class="two"><div class="card"><small>Valor Total do Estoque</small><b>${R(total)}</b></div><div class="card"><small>Itens Cadastrados</small><b>${db.products.length}</b></div></div>
  <div class="card"><small>Produto Mais Vendido (Mês)</small><b>${best?esc(best.name):'—'}</b></div></div>`;
}

const products=()=>`${hd('Produtos')}<div class="body"><button class="btn pill" onclick="go('form')">+ Novo produto</button>${db.products.map(p=>`<div class="card row2" onclick="go('form',${p.id})"><span><b>${esc(p.name)}</b><br><small>${R(p.price)}</small></span><span class="${p.qty<=p.min?'red':''}"><b>${p.qty}</b> un.</span></div>`).join('')||'<p class="mut">Nenhum produto ainda. Toque em “Novo produto”.</p>'}</div>`;

function form(){
  const p=db.products.find(x=>x.id===editId)||{name:'',qty:'',min:5,price:''};
  return `${hd(editId?'Editar produto':'Novo produto')}<div class="body"><input id="a" placeholder="Nome do produto" value="${esc(p.name)}"><input id="b" type="number" inputmode="numeric" placeholder="Quantidade em estoque" value="${p.qty}"><input id="c" type="number" inputmode="numeric" placeholder="Avisar quando restar até…" value="${p.min}"><input id="d" type="number" inputmode="decimal" step="0.01" placeholder="Preço de venda (R$)" value="${p.price}">
  <button class="btn" onclick="saveProd()">Salvar produto</button>${editId?'<button class="lnk red" onclick="delProd()">Excluir produto</button>':''}<button class="lnk" onclick="go('products')">Voltar</button></div>`;
}

const sale=()=>`${hd('Registrar venda')}<div class="body"><select id="s">${db.products.map(p=>`<option value="${p.id}">${esc(p.name)} (${p.qty} un.)</option>`).join('')}</select><input id="q" type="number" inputmode="numeric" min="1" value="1"><button class="btn" onclick="doSale()">Confirmar venda</button><button class="lnk" onclick="go('home')">Voltar</button></div>`;

const photoV=()=>`${hd('Adicionar com foto')}<div class="body"><label class="drop">📷 Tirar foto da lista<input type="file" accept="image/*" capture="environment" hidden onchange="pick(this)"></label><img id="pv" class="prev" hidden alt="Foto da lista">
<p class="mut sm">Protótipo: aqui a IA/OCR vai ler a foto. Por enquanto, digite a lista, um produto por linha: <b>nome; quantidade; preço</b></p><textarea id="l" rows="6" placeholder="Arroz 5kg; 10; 28,90&#10;Feijão 1kg; 8; 7,50"></textarea><button class="btn" onclick="addList()">Adicionar ao estoque</button></div>`;

function reports(){
  const ms=monthSales(),r=ranking().slice(0,5);
  return `${hd('Relatórios')}<div class="body"><div class="two"><div class="card"><small>Vendas no mês</small><b>${R(ms.reduce((s,x)=>s+x.total,0))}</b></div><div class="card"><small>Itens vendidos</small><b>${ms.reduce((s,x)=>s+x.qty,0)}</b></div></div>
  <div class="card"><b>Mais vendidos</b>${r.map((x,i)=>`<div class="row row2"><span>${i+1}. ${esc(x.name)}</span><b>${x.qty} un.</b></div>`).join('')||'<p class="mut sm">Registre vendas para ver o ranking.</p>'}</div></div>`;
}

const profile=()=>`${hd('Perfil')}<div class="body"><div class="card"><b>${esc(db.user.name)}</b><small>${esc(db.user.email)}</small></div><button class="btn" onclick="db.on=false;save();go('login')">Sair</button><button class="lnk red" onclick="wipe()">Apagar todos os dados</button></div>`;

// ações: validam, mudam o db, chamam save() e voltam pra uma tela
function doRegister(){
  const [n,e,p,p2]=['n','e','p','p2'].map(val);
  if(!n||!e.includes('@')||p.length<4)return msg('Preencha nome, e-mail válido e senha com 4+ caracteres.');
  if(p!==p2)return msg('As senhas não conferem.');
  db.user={name:n,email:e,pass:p};db.on=true; // atenção: senha em texto puro só serve de demonstração (com servidor, usar Supabase/Firebase Auth)
  if(!db.products.length)db.products=[{id:1,name:'Coca-Cola 350ml',qty:2,min:5,price:4.5},{id:2,name:'Sabonete X',qty:5,min:5,price:3.9},{id:3,name:'Água Mineral 500ml',qty:40,min:10,price:2.5}]; // produtos de exemplo pra tela não começar vazia
  save();go('home');
}
function doLogin(){const u=db.user;if(u&&u.email===val('e')&&u.pass===val('p')){db.on=true;save();go('home')}else msg('E-mail ou senha incorretos.')}
function saveProd(){
  const p={name:val('a'),qty:+val('b')||0,min:+val('c')||0,price:+val('d')||0};
  if(!p.name)return msg('Dê um nome ao produto.');
  if(editId)Object.assign(db.products.find(x=>x.id===editId),p);else db.products.push({id:Date.now(),...p});
  save();msg('Produto salvo ✔');go('products');
}
function delProd(){if(!sure('del'))return;db.products=db.products.filter(x=>x.id!==editId);save();go('products')}
function doSale(){
  const p=db.products.find(x=>x.id==val('s')),q=+val('q'); // uso == de propósito: o select devolve texto e o id é número
  if(!p)return msg('Cadastre um produto primeiro.');
  if(!(q>=1&&q<=p.qty))return msg('Quantidade inválida: restam '+p.qty+'.');
  p.qty-=q;db.sales.push({name:p.name,qty:q,total:q*p.price,date:new Date().toISOString()});
  save();msg('Venda registrada ✔');go('home');
}
function pick(i){const f=i.files[0];if(!f)return;$('#pv').src=URL.createObjectURL(f);$('#pv').hidden=false} // futuro: aqui a foto vai pra uma API de IA/OCR que devolve a lista de produtos
function addList(){
  let n=0;
  val('l').split('\n').forEach(linha=>{
    const [name,qty,price]=linha.split(';').map(x=>x.trim());
    if(name)db.products.push({id:Date.now()+n++,name,qty:parseInt(qty)||0,min:5,price:parseFloat((price||'0').replace(',','.'))||0});
  });
  if(!n)return msg('Escreva ao menos um produto.');
  save();msg(n+' produto(s) adicionado(s) ✔');go('products');
}
function monthSales(){const m=new Date().toISOString().slice(0,7);return db.sales.filter(s=>s.date.startsWith(m))}
function ranking(){const m={};monthSales().forEach(s=>m[s.name]=(m[s.name]||0)+s.qty);return Object.entries(m).map(([name,qty])=>({name,qty})).sort((a,b)=>b.qty-a.qty)}
function wipe(){if(!sure('wipe'))return;db=vazio();save();go('splash')}

render(); // primeira tela
