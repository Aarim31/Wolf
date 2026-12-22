/* Wolf storefront: hash router (#/products, #/product/3, #/cart…) + localStorage state */
const $=(s,e=document)=>e.querySelector(s),app=$('#app');
const LS={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set:(k,v)=>localStorage.setItem(k,JSON.stringify(v))};
let cart=LS.get('wolf_cart',{}),wish=LS.get('wolf_wish',[]),timer,F={};
const money=n=>'Rs '+n.toLocaleString('en-PK'),P_=id=>PRODUCTS.find(p=>p.id==id);
const stars=r=>'★'.repeat(Math.round(r))+'☆'.repeat(5-Math.round(r)),disc=p=>Math.round(100-p.price/p.old*100);
const user=()=>LS.get('wolf_user',null);
const subtotal=()=>Object.entries(cart).reduce((a,[i,q])=>a+P_(i).price*q,0),ship=s=>!s||s>5000?0:250;
const toast=m=>{const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),1800)};
/* persist cart/wishlist and refresh header badges + account menu */
function save(){LS.set('wolf_cart',cart);LS.set('wolf_wish',wish);
 $('#cartN').textContent=Object.values(cart).reduce((a,b)=>a+b,0);$('#wishN').textContent=wish.length;
 $('#acct').innerHTML=user()?'<a href="#/account">My Account</a><a href="#/sell">Add Product</a><button data-act="out">Sign out</button>':'<a href="#/sell">Add Product</a><a href="#/login">Login</a><a href="#/signup">Sign up</a>';syncCards()}
/* card button: "Add to Cart" first, then a − / + stepper once the item is in the cart */
function cbtn(p){const q=cart[p.id];return !p.stock?'<button class="btn w" disabled>Out of stock</button>':q?`<div class="qs"><button data-act="cc" data-id="${p.id}" data-d="-1">−</button><span>${q} in cart</span><button data-act="cc" data-id="${p.id}" data-d="1">+</button></div>`:`<button class="btn w" data-act="add" data-id="${p.id}">Add to Cart</button>`}
function syncCards(){document.querySelectorAll('.cb').forEach(e=>e.innerHTML=cbtn(P_(e.dataset.id)))}
/* product card used on every grid/carousel */
const card=p=>`<div class="card"><a href="#/product/${p.id}"><img loading="lazy" src="${p.img}" alt="${p.name}">${p.old>p.price?`<span class="disc">-${disc(p)}%</span>`:''}<h4 class="t">${p.name}</h4></a>
<button class="heart" data-act="wish" data-id="${p.id}">${wish.includes(p.id)?'❤️':'🤍'}</button>
<div><span class="stars">${stars(p.rating)}</span> <small>(${p.reviews})</small></div><div><b>${money(p.price)}</b> ${p.old>p.price?`<span class="old">${money(p.old)}</span>`:''}</div>
<div class="cb" data-id="${p.id}">${cbtn(p)}</div></div>`;

/* ---------- HOME ---------- */
const slides=[['Mega Electronics Sale','Up to 40% off headphones, watches & more','Electronics','linear-gradient(120deg,#111827,#9a3412)'],['Fashion Week','Fresh styles from Rs 1,999','Fashion','linear-gradient(120deg,#1f2937,#F97316)'],['Home & Kitchen Fest','Upgrade your kitchen today','Home and Kitchen','linear-gradient(120deg,#7c2d12,#111827)']];
const row=(t,l)=>`<section class="sec"><h2>${t}</h2><div class="grid">${l.map(card).join('')}</div></section>`;
function home(){let i=0;
 app.innerHTML=`<div class="wrap"><div class="hero">${slides.map((s,n)=>`<div class="slide ${n?'':'on'}" style="background:${s[3]}"><h1>${s[0]}</h1><p>${s[1]}</p><a class="btn" style="width:max-content;margin-top:12px" href="#/products?cat=${encodeURIComponent(s[2])}">Shop now</a></div>`).join('')}</div>`+
 row("Today's Deals",[...PRODUCTS].sort((a,b)=>disc(b)-disc(a)).slice(0,8))+row('Best Sellers',[...PRODUCTS].sort((a,b)=>b.reviews-a.reviews).slice(0,8))+
 row('Recommended for You',PRODUCTS.filter(p=>p.rating>=4.6).slice(0,8))+
 `<section class="sec"><h2>Shop by Category</h2><div class="grid">${CATS.map(c=>`<a class="catt" href="#/products?cat=${encodeURIComponent(c)}">${c}</a>`).join('')}</div></section></div>`;
 timer=setInterval(()=>{const s=document.querySelectorAll('.slide');if(!s.length)return;s[i].classList.remove('on');i=(i+1)%s.length;s[i].classList.add('on')},4000)}

/* ---------- LISTING (filters, sort, pagination) ---------- */
function listing(P){
 F={cat:P.get('cat')||'',q:(P.get('q')||'').toLowerCase(),max:60000,rating:0,brand:'',stock:false,sort:'',page:1};
 const brands=[...new Set(PRODUCTS.map(p=>p.brand))].sort();
 app.innerHTML=`<div class="wrap lay"><aside class="sec" style="margin:18px 0"><h3>Filters</h3>
 <h4>Category</h4>${['',...CATS].map(c=>`<label><input type="radio" name="cat" data-f="cat" value="${c}" ${c==F.cat?'checked':''}> ${c||'All'}</label><br>`).join('')}
 <h4>Max price: <span id="pv">${money(F.max)}</span></h4><input type="range" data-f="max" min="500" max="60000" step="500" value="60000" style="width:100%">
 <h4>Rating</h4>${[0,4,3].map(r=>`<label><input type="radio" name="rt" data-f="rating" value="${r}" ${r?'':'checked'}> ${r?r+'★ & up':'Any'}</label><br>`).join('')}
 <h4>Brand</h4><select data-f="brand"><option value="">All</option>${brands.map(b=>`<option>${b}</option>`).join('')}</select>
 <h4>Availability</h4><label><input type="checkbox" data-f="stock"> In stock only</label></aside>
 <div><div class="sec" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><b id="cnt"></b>
 <select data-f="sort"><option value="">Featured</option><option value="pa">Price: low to high</option><option value="pd">Price: high to low</option><option value="new">Newest</option><option value="top">Top rated</option></select></div>
 <div class="grid" id="grid"></div><div class="pager" id="pager"></div></div></div>`;drawGrid()}
function drawGrid(){
 const l=PRODUCTS.filter(p=>(!F.cat||p.cat==F.cat)&&(!F.q||(p.name+p.brand+p.cat).toLowerCase().includes(F.q))&&p.price<=F.max&&p.rating>=F.rating&&(!F.brand||p.brand==F.brand)&&(!F.stock||p.stock));
 const s={pa:(a,b)=>a.price-b.price,pd:(a,b)=>b.price-a.price,new:(a,b)=>b.added-a.added,top:(a,b)=>b.rating-a.rating}[F.sort];if(s)l.sort(s);
 const pages=Math.ceil(l.length/8)||1;$('#cnt').textContent=l.length+' products';
 $('#grid').innerHTML=l.slice((F.page-1)*8,F.page*8).map(card).join('')||'<p>No products match your filters.</p>';
 $('#pager').innerHTML=Array.from({length:pages},(_,i)=>`<button class="pg ${i+1==F.page?'on':''}" data-act="pg" data-id="${i+1}">${i+1}</button>`).join('')}

/* ---------- PRODUCT DETAIL ---------- */
function detail(P,seg){const p=P_(seg[1]);if(!p)return app.innerHTML='<div class="wrap sec">Product not found.</div>';
 const im=p.imgs||['','a','b','c'].map(s=>`https://picsum.photos/seed/wolf${p.id}${s}/600/600`);
 const rel=[...PRODUCTS.filter(x=>x.cat==p.cat&&x.id!=p.id),...PRODUCTS.filter(x=>x.cat!=p.cat)].slice(0,8);
 app.innerHTML=`<div class="wrap"><div class="sec det"><div><div class="zoom"><img id="big" src="${im[0]}"></div><div class="thumbs">${im.map((s,n)=>`<img class="${n?'':'on'}" src="${s}" data-act="th">`).join('')}</div></div>
 <div><h1>${p.name}</h1><p class="stars">${stars(p.rating)} <small>${p.reviews?p.rating+' ('+p.reviews+' reviews)':'No reviews yet'}</small></p><p>Brand: ${p.brand}</p>
 <h2>${money(p.price)} ${p.old>p.price?`<span class="old">${money(p.old)}</span>`:''} ${p.old>p.price?`<span class="disc" style="position:static">-${disc(p)}%</span>`:''}</h2>
 <p style="color:${p.stock?'#16a34a':'#dc2626'}">${p.stock?'In stock ('+p.stock+' left)':'Out of stock'}</p><br>
 <p>Qty: <button data-act="dq" data-id="-1">−</button> <b id="q">1</b> <button data-act="dq" data-id="1">+</button></p><br>
 <button class="btn" data-act="add" data-q="1" data-id="${p.id}" ${p.stock?'':'disabled'}>Add to Cart</button> <button class="btn dk" data-act="buy" data-id="${p.id}" ${p.stock?'':'disabled'}>Buy Now</button></div></div>
 <div class="sec"><h2>Description</h2><p>${p.desc||`${p.name} by ${p.brand}: premium quality built to last, with a 1-year Wolf warranty and 7-day easy returns.`}</p><br><h3>Specifications</h3>
 <table class="spec"><tr><td>Brand</td><td>${p.brand}</td></tr><tr><td>Category</td><td>${p.cat}</td></tr><tr><td>Warranty</td><td>1 year</td></tr><tr><td>Delivery</td><td>2–5 working days</td></tr></table></div>
 <div class="sec"><h2>Customer Reviews</h2>${[['Ayesha K.',5,'Excellent quality, arrived in 2 days!'],['Hamza R.',4,'Good value for the price.'],['Sara M.',4,'Matches the description. Would buy again.']].map(r=>`<p><b>${r[0]}</b> <span class="stars">${stars(r[1])}</span><br>${r[2]}</p><hr style="margin:8px 0;border:0;border-top:1px solid #eee">`).join('')}</div>
 <div class="sec"><h2>Related products</h2><div class="car">${rel.map(card).join('')}</div></div></div>`}

/* ---------- CART ---------- */
function cartPage(){const it=Object.entries(cart).map(([id,q])=>({p:P_(id),q})),sub=subtotal();
 app.innerHTML=`<div class="wrap lay2"><div class="sec"><h2>Shopping Cart</h2>${it.map(x=>`<div class="line"><img src="${x.p.img}"><div style="flex:1"><a href="#/product/${x.p.id}"><b>${x.p.name}</b></a><br>${money(x.p.price)}</div>
 <div><button data-act="cq" data-id="${x.p.id}" data-d="-1">−</button> ${x.q} <button data-act="cq" data-id="${x.p.id}" data-d="1">+</button> <button data-act="rm" data-id="${x.p.id}">🗑</button></div></div>`).join('')||'<p>Your cart is empty.</p>'}</div>
 <div class="sec" style="align-self:start"><h3>Order Summary</h3><br><p>Subtotal: ${money(sub)}</p><p>Shipping: ${ship(sub)?money(ship(sub)):'Free'}</p><br><h3>Total: ${money(sub+ship(sub))}</h3><br>
 <a class="btn w" style="text-align:center" href="#/checkout">Proceed to Checkout</a></div></div>`}

/* ---------- CHECKOUT ---------- */
function checkout(){const sub=subtotal();
 if(!sub)return app.innerHTML='<div class="wrap sec"><h2>Your cart is empty</h2><br><a class="btn" href="#/">Shop now</a></div>';
 const a=LS.get('wolf_addr',[])[0]||{};
 app.innerHTML=`<div class="wrap lay2"><form class="sec f" id="co" novalidate><h2>Shipping address</h2>
 <input name="name" placeholder="Full name" value="${a.name||''}"><input name="phone" placeholder="Phone (03XXXXXXXXX)" value="${a.phone||''}"><input name="address" placeholder="Street address" value="${a.address||''}"><input name="city" placeholder="City" value="${a.city||''}">
 <h2>Payment method</h2>${[['cod','Cash on Delivery'],['card','Credit / Debit Card'],['wallet','Easypaisa / JazzCash']].map((m,n)=>`<label><input type="radio" name="pay" value="${m[0]}" ${n?'':'checked'}> ${m[1]}</label><br>`).join('')}<br>
 <input name="extra" id="extra" hidden><p class="err"></p><button class="btn">Place Order</button></form>
 <div class="sec" style="align-self:start"><h3>Order total</h3><br><p>Subtotal ${money(sub)}</p><p>Shipping ${ship(sub)?money(ship(sub)):'Free'}</p><br><h3>${money(sub+ship(sub))}</h3></div></div>`}

/* ---------- LOGIN / SIGNUP (demo only: users live in localStorage, passwords unhashed) ---------- */
function auth(m){const L=m=='login',S=m=='signup',R=m=='forgot';
 app.innerHTML=`<div class="wrap"><form class="sec f" id="${m}" style="max-width:420px;margin:30px auto" novalidate><h2>${L?'Login':S?'Create account':'Reset password'}</h2><br>
 ${R?'':'<button type="button" class="btn dk w soc" data-act="social" data-p="Google">G &nbsp;Continue with Google</button><button type="button" class="btn dk w soc" data-act="social" data-p="Facebook">f &nbsp;Continue with Facebook</button><p style="text-align:center;margin:10px 0;color:var(--g)">— or use email —</p>'}
 ${S?'<input name="name" placeholder="Full name">':''}<input name="email" placeholder="Email"><input name="password" type="password" placeholder="${R?'New password':'Password'} (min 6 chars)">
 ${L?'':'<input name="confirm" type="password" placeholder="Confirm password">'}<label><input type="checkbox" data-act="pw"> Show password</label>
 <p class="err"></p><button class="btn w">${L?'Login':S?'Sign up':'Update password'}</button>
 <p><br>${L?'<a href="#/forgot"><u>Forgot password?</u></a><br>New to Wolf? <a href="#/signup"><u>Sign up</u></a>':'Back to <a href="#/login"><u>Login</u></a>'}</p></form></div>`}

/* ---------- ACCOUNT: orders, wishlist, addresses ---------- */
function account(){const u=user();if(!u)return location.hash='#/login';
 const orders=LS.get('wolf_orders',[]),ad=LS.get('wolf_addr',[]);
 app.innerHTML=`<div class="wrap"><div class="sec"><h2>Hello, ${u.name}</h2><p>${u.email}</p></div>
 <div class="sec"><h2>Order history</h2>${orders.map(o=>`<p><b>${o.id}</b> · ${o.date} · ${money(o.total)} · ${o.status}<br><small>${o.items.map(i=>P_(i.id).name+' ×'+i.q).join(', ')}</small></p><hr style="margin:8px 0;border:0;border-top:1px solid #eee">`).join('')||'<p>No orders yet.</p>'}</div>
 <div class="sec"><h2>Wishlist</h2><div class="grid">${wish.map(id=>card(P_(id))).join('')||'<p>Your wishlist is empty.</p>'}</div></div>
 <div class="sec"><h2>Saved addresses</h2>${ad.map((a,i)=>`<p>${a.name}, ${a.address}, ${a.city} (${a.phone}) <button data-act="deladdr" data-id="${i}">🗑</button></p>`).join('')}
 <form class="f" id="addr" style="max-width:420px" novalidate><br><input name="name" placeholder="Full name"><input name="phone" placeholder="Phone"><input name="address" placeholder="Street address"><input name="city" placeholder="City"><p class="err"></p><button class="btn">Save address</button></form></div></div>`}

/* ---------- SELL: add / delete your own products (saved in THIS browser's localStorage) ---------- */
let imgs=[];const E=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function sellPage(P){const eid=+(P&&P.get('edit'))||0,mine=LS.get('wolf_custom',[]),e=mine.find(p=>p.id==eid)||{};imgs=e.imgs?[...e.imgs]:[];
 app.innerHTML=`<div class="wrap lay2"><form class="sec f" id="sell" novalidate><h2>${e.id?'Edit product':'Add a product'}</h2><br><input type="hidden" name="eid" value="${e.id||''}">
 <input name="name" placeholder="Product name" value="${e.name||''}"><select name="cat">${CATS.map(c=>`<option ${c==e.cat?'selected':''}>${c}</option>`).join('')}</select><input name="brand" placeholder="Brand" value="${e.brand||''}">
 <input name="price" type="number" min="1" placeholder="Price (Rs)" value="${e.price||''}"><input name="old" type="number" min="1" placeholder="Old price (optional, shows a discount badge)" value="${e.old>e.price?e.old:''}"><input name="stock" type="number" min="0" placeholder="Stock quantity" value="${e.stock??''}">
 <textarea name="desc" rows="3" placeholder="Description">${e.desc||''}</textarea><label><b>Pictures</b> (up to 4, first one is the main photo${e.id?'; choose new files to replace the current ones':''})</label><input type="file" id="pics" accept="image/*" multiple><div class="thumbs" id="prev">${imgs.map(s=>`<img src="${s}">`).join('')}</div>
 <p class="err"></p><button class="btn">${e.id?'Save changes':'Add product'}</button>${e.id?' <a class="btn dk" href="#/sell">Cancel</a>':''}</form>
 <div class="sec" style="align-self:start"><h3>My products (${mine.length})</h3><br>${mine.map(p=>`<div class="line"><img src="${p.img}"><div style="flex:1"><a href="#/product/${p.id}">${p.name}</a><br>${money(p.price)}</div><a href="#/sell?edit=${p.id}" style="margin-right:8px" title="Edit">✏️</a><button data-act="delp" data-id="${p.id}" title="Delete">🗑</button></div>`).join('')||'<p>Nothing added yet.</p>'}</div></div>`}
document.addEventListener('change',e=>{if(e.target.id!='pics')return;imgs=[];$('#prev').innerHTML='';
 [...e.target.files].slice(0,4).forEach(f=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{
  const k=Math.min(1,700/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  imgs.push(c.toDataURL('image/jpeg',.8));$('#prev').innerHTML=imgs.map(s=>`<img src="${s}">`).join('')};im.src=r.result};r.readAsDataURL(f)})});

/* ---------- ROUTER (shows skeleton briefly, then renders) ---------- */
const routes={home,products:listing,product:detail,cart:cartPage,checkout,login:()=>auth('login'),signup:()=>auth('signup'),forgot:()=>auth('forgot'),sell:sellPage,account};
function render(){const[path,qs]=(location.hash.slice(1)||'/').split('?'),seg=path.split('/').filter(Boolean);clearInterval(timer);scrollTo(0,0);
 app.innerHTML=`<div class="wrap sec"><div class="grid">${'<div class="sk"></div>'.repeat(8)}</div></div>`;
 setTimeout(()=>(routes[seg[0]||'home']||home)(new URLSearchParams(qs||''),seg),300)}

/* ---------- EVENTS (delegated) ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,id=+b.dataset.id;
 if(a=='add'){cart[id]=(cart[id]||0)+(b.dataset.q?+$('#q').textContent:1);save();toast('Added to cart')}
 if(a=='buy'){cart[id]=(cart[id]||0)+ +$('#q').textContent;save();location.hash='#/checkout'}
 if(a=='wish'){wish=wish.includes(id)?wish.filter(x=>x!=id):[...wish,id];save();b.textContent=wish.includes(id)?'❤️':'🤍'}
 if(a=='dq'){const q=$('#q');q.textContent=Math.max(1,+q.textContent+id)}
 if(a=='cq'){cart[id]=Math.max(1,cart[id]+ +b.dataset.d);save();cartPage()}
 if(a=='rm'){delete cart[id];save();cartPage()}
 if(a=='pg'){F.page=id;drawGrid();scrollTo(0,0)}
 if(a=='th'){$('#big').src=b.src;document.querySelectorAll('.thumbs img').forEach(i=>i.classList.toggle('on',i==b))}
 if(a=='out'){localStorage.removeItem('wolf_user');save();location.hash='#/'}
 if(a=='cc'){cart[id]=(cart[id]||0)+ +b.dataset.d;if(cart[id]<=0)delete cart[id];save()}
 if(a=='pw')b.closest('form').querySelectorAll('[name=password],[name=confirm]').forEach(i=>i.type=b.checked?'text':'password');
 if(a=='social'){/* DEMO: real Google/Facebook login needs OAuth client IDs + a backend */
  const em=(prompt(`Demo ${b.dataset.p} sign-in: enter your email`)||'').trim();if(!/^\S+@\S+\.\S+$/.test(em))return toast('Enter a valid email');
  const us=LS.get('wolf_users',[]);let u=us.find(x=>x.email==em);if(!u){u={name:em.split('@')[0],email:em,password:'',via:b.dataset.p};us.push(u);LS.set('wolf_users',us)}
  LS.set('wolf_user',{name:u.name,email:u.email});save();location.hash='#/account'}
 if(a=='delp'){LS.set('wolf_custom',LS.get('wolf_custom',[]).filter(p=>p.id!=id));const i=PRODUCTS.findIndex(p=>p.id==id);if(i>-1)PRODUCTS.splice(i,1);delete cart[id];wish=wish.filter(x=>x!=id);save();sellPage()}
 if(a=='deladdr'){const l=LS.get('wolf_addr',[]);l.splice(id,1);LS.set('wolf_addr',l);account()}});
/* filter controls + payment method toggle */
document.addEventListener('input',e=>{const t=e.target;
 if(t.name=='pay'){const x=$('#extra');x.hidden=t.value=='cod';x.placeholder=t.value=='card'?'Card number (16 digits)':'Wallet mobile number (03XXXXXXXXX)'}
 const f=t.dataset.f;if(!f)return;let v=t.type=='checkbox'?t.checked:t.value;if(f=='max'||f=='rating')v=+v;F[f]=v;F.page=1;if(f=='max')$('#pv').textContent=money(v);drawGrid()});
/* image zoom follows the cursor */
document.addEventListener('mousemove',e=>{const z=e.target.closest('.zoom');if(z){const r=z.getBoundingClientRect();z.firstElementChild.style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`}});
/* all forms: search, newsletter, checkout, login, signup, address */
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f)),id=f.id,
 bad=m=>{$('.err',f).textContent=m},mail=/^\S+@\S+\.\S+$/,phone=/^03\d{9}$/;
 if(id=='search')location.hash=`#/products?cat=${encodeURIComponent(d.cat)}&q=${encodeURIComponent(d.q)}`;
 else if(id=='news')mail.test(d.email)?(toast('Subscribed!'),f.reset()):toast('Enter a valid email');
 else if(id=='co'){
  if(!d.name.trim()||!d.address.trim()||!d.city.trim())return bad('Please fill in all address fields.');
  if(!phone.test(d.phone))return bad('Enter a valid phone number (03XXXXXXXXX).');
  if(d.pay=='card'&&!/^\d{16}$/.test(d.extra.replace(/\s/g,'')))return bad('Enter a valid 16-digit card number.');
  if(d.pay=='wallet'&&!phone.test(d.extra))return bad('Enter your Easypaisa/JazzCash number.');
  const s=subtotal(),o={id:'WLF'+Date.now().toString().slice(-6),date:new Date().toLocaleDateString(),items:Object.entries(cart).map(([i,q])=>({id:+i,q})),total:s+ship(s),pay:d.pay,status:'Processing'};
  LS.set('wolf_orders',[o,...LS.get('wolf_orders',[])]);cart={};save();
  app.innerHTML=`<div class="wrap sec" style="text-align:center"><h1>✅ Order confirmed!</h1><br><p>Order <b>${o.id}</b> · ${money(o.total)}</p><p>Delivering to ${d.address}, ${d.city}.</p><br><a class="btn" href="#/">Continue shopping</a></div>`}
 else if(id=='signup'){const us=LS.get('wolf_users',[]);
  if(d.name.trim().length<2)return bad('Enter your name.');if(!mail.test(d.email))return bad('Enter a valid email.');
  if(d.password.length<6)return bad('Password must be at least 6 characters.');if(d.password!=d.confirm)return bad('Passwords do not match.');
  if(us.some(u=>u.email==d.email))return bad('Email already registered.');
  us.push({name:d.name,email:d.email,password:d.password});LS.set('wolf_users',us);LS.set('wolf_user',{name:d.name,email:d.email});save();location.hash='#/account'}
 else if(id=='login'){const u=LS.get('wolf_users',[]).find(u=>u.email==d.email&&u.password==d.password);
  if(!mail.test(d.email)||!d.password)return bad('Enter your email and password.');if(!u)return bad('Incorrect email or password.');
  LS.set('wolf_user',{name:u.name,email:u.email});save();location.hash='#/account'}
 else if(id=='forgot'){const us=LS.get('wolf_users',[]),u=us.find(x=>x.email==d.email);
  if(!mail.test(d.email))return bad('Enter a valid email.');if(!u)return bad('No account found with that email.');
  if(d.password.length<6)return bad('Password must be at least 6 characters.');if(d.password!=d.confirm)return bad('Passwords do not match.');
  u.password=d.password;LS.set('wolf_users',us);toast('Password updated. Please log in.');location.hash='#/login'}
 else if(id=='sell'){const price=+d.price,old=+d.old||price,stock=+d.stock;
  if(d.name.trim().length<3)return bad('Enter a product name.');if(!d.brand.trim())return bad('Enter a brand.');
  if(!(price>0))return bad('Enter a valid price.');if(old<price)return bad('Old price must be higher than the price.');if(d.stock===''||stock<0)return bad('Enter the stock quantity.');
  const eid=+d.eid||0,nid=eid||Math.max(1000,...PRODUCTS.map(p=>p.id))+1,o=PRODUCTS.find(x=>x.id==nid)||{},pics=imgs.length?imgs:[`https://picsum.photos/seed/wolf${nid}/600/600`];
  const p={id:nid,name:E(d.name.trim()),cat:d.cat,brand:E(d.brand.trim()),price,old,rating:o.rating||0,reviews:o.reviews||0,stock,added:nid,img:pics[0],imgs:pics,desc:E(d.desc.trim())};
  try{const L=LS.get('wolf_custom',[]),j=L.findIndex(x=>x.id==nid);j>-1?L[j]=p:L.push(p);LS.set('wolf_custom',L)}catch{return bad('Browser storage is full. Use fewer or smaller pictures.')}
  const i=PRODUCTS.findIndex(x=>x.id==nid);i>-1?PRODUCTS[i]=p:PRODUCTS.push(p);save();toast(eid?'Product updated!':'Product added!');location.hash='#/product/'+nid}
 else if(id=='addr'){if(!d.name.trim()||!d.address.trim()||!d.city.trim()||!phone.test(d.phone))return bad('Fill all fields (phone: 03XXXXXXXXX).');
  LS.set('wolf_addr',[...LS.get('wolf_addr',[]),d]);account()}});

/* ---------- INIT ---------- */
$('#cats').innerHTML='<a href="#/sell" style="order:9;margin-left:auto;color:var(--o);font-weight:600">+ Add Product</a>'+CATS.map(c=>`<a href="#/products?cat=${encodeURIComponent(c)}">${c}</a>`).join('');
$('#catSel').innerHTML='<option value="">All</option>'+CATS.map(c=>`<option>${c}</option>`).join('');
LS.get('wolf_custom',[]).forEach(p=>PRODUCTS.push(p));/* your own products */
addEventListener('hashchange',render);save();render();
