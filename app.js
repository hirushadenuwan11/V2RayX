const API="https://script.google.com/macros/s/AKfycbzNMRMUD8oHw5p4QiXVErBMJQopPcxjjyPpxNMP3D8lleartKuCG4xr8siBUMgmx0BEMg/exec";

function esc(x){return String(x??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}
function msg(t,ok=false){const e=document.getElementById("msg");if(e)e.innerHTML=`<div class="msg ${ok?"ok":"bad"}">${esc(t)}</div>`}
async function api(data){
  const r=await fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(data)});
  return await r.json();
}
function saveUser(u){localStorage.setItem("v2_user",JSON.stringify(u))}
function user(){try{return JSON.parse(localStorage.getItem("v2_user"))}catch(e){return null}}
function logout(){localStorage.removeItem("v2_user");location.href="index.html"}
function adminLogout(){localStorage.removeItem("v2_admin");location.href="index.html"}

async function register(e){
 e.preventDefault();
 try{const r=await api({action:"register",name:name.value,email:email.value,password:password.value});
 if(!r.success)return msg(r.message);saveUser(r.user);location.href="dashboard.html"}catch(x){msg("Could not connect to server")}
}
async function login(e){
 e.preventDefault();
 try{const r=await api({action:"login",email:email.value,password:password.value});
 if(!r.success)return msg(r.message);saveUser(r.user);location.href="dashboard.html"}catch(x){msg("Could not connect to server")}
}
async function loadPackages(){
 const box=document.getElementById("packages");
 try{const r=await api({action:"getPackages"});if(!r.success)return box.innerHTML=`<div class="panel">${esc(r.message)}</div>`;
 if(!r.packages.length)return box.innerHTML="<div class='panel'>No packages available.</div>";
 box.innerHTML=r.packages.map(p=>`<article class="card"><div class="tag">${esc(p.duration)}</div><h2>${esc(p.name)}</h2><div class="price">Rs. ${Number(p.price).toLocaleString()}</div><p>${esc(p.description||"V2Ray configuration package")}</p><a class="btn" href="order.html?id=${encodeURIComponent(p.id)}">Order Now</a></article>`).join("")}catch(x){box.innerHTML="<div class='panel'>API connection failed.</div>"}}
async function loadOrder(){
 const u=user();if(!u)return location.href="login.html";
 const id=new URLSearchParams(location.search).get("id");if(!id)return location.href="packages.html";
 const r=await api({action:"getPackages"});const p=(r.packages||[]).find(x=>String(x.id)===String(id));
 if(!p)return document.getElementById("package").innerHTML="<div class='msg bad'>Package not found</div>";
 document.getElementById("package").innerHTML=`<div class="card"><b>${esc(p.name)}</b><div class="price">Rs. ${Number(p.price).toLocaleString()}</div><p>${esc(p.duration)} — ${esc(p.description||"")}</p></div>`;
 document.getElementById("form").onsubmit=async e=>{e.preventDefault();const x=await api({action:"createOrder",userId:u.id,packageId:p.id,paymentMethod:method.value,paymentRef:ref.value,proofUrl:proof.value});if(x.success){msg("Order submitted: "+x.orderId,true);e.target.reset()}else msg(x.message)}
}
async function loadDashboard(){
 const u=user();if(!u)return location.href="login.html";
 const d=document.getElementById("dash");const r=await api({action:"getOrders",userId:u.id});if(!r.success)return d.innerHTML=`<div class="msg bad">${esc(r.message)}</div>`;
 const orders=r.orders||[];d.innerHTML=`<div class="tag">CUSTOMER DASHBOARD</div><h1>Hello, ${esc(u.name)}</h1><p class="muted">${esc(u.email)}</p><div class="stats"><div class="stat">Orders<b>${orders.length}</b></div><div class="stat">Approved<b>${orders.filter(o=>o.status==="Approved").length}</b></div><div class="stat">Pending<b>${orders.filter(o=>o.status==="Pending").length}</b></div></div>${orders.length?orders.map(o=>`<div class="panel order"><div style="display:flex;justify-content:space-between;gap:10px"><h2>${esc(o.packageName)}</h2><span class="status ${esc(o.status)}">${esc(o.status)}</span></div><p>Order ID: ${esc(o.orderId)}<br>Amount: Rs. ${Number(o.amount).toLocaleString()}<br>${new Date(o.createdAt).toLocaleString()}</p>${o.config?`<b>Your V2Ray Config</b><div class="config">${esc(o.config)}</div>`:""}${o.adminNote?`<p><b>Admin note:</b> ${esc(o.adminNote)}</p>`:""}</div>`).join(""):"<div class='panel'>No orders yet. <a href='packages.html'>View packages</a></div>"}`}
async function loadAdmin(){
 if(localStorage.getItem("v2_admin")!=="1")return showAdminLogin();
 const box=document.getElementById("admin");const r=await api({action:"adminOrders"});
 if(!r.success)return showAdminLogin();
 const orders=r.orders||[];box.innerHTML=`<div class="tag">ADMIN PANEL</div><h1>Order Management</h1><div class="stats"><div class="stat">Orders<b>${orders.length}</b></div><div class="stat">Pending<b>${orders.filter(o=>o.status==="Pending").length}</b></div><div class="stat">Approved<b>${orders.filter(o=>o.status==="Approved").length}</b></div></div><div class="panel"><div class="tablewrap"><table class="table"><tr><th>Order</th><th>User</th><th>Package</th><th>Status</th><th>Action</th></tr>${orders.map(o=>`<tr><td>${esc(o.orderId)}</td><td>${esc(o.userId)}</td><td>${esc(o.packageName)}</td><td>${esc(o.status)}</td><td><button class="btn" onclick="manage('${o.orderId}')">Manage</button></td></tr>`).join("")}</table></div></div>`}
function showAdminLogin(){document.getElementById("admin").innerHTML=`<div class="authbox panel"><h1>Admin Login</h1><form id="af"><input id="ae" type="email" placeholder="Admin email" required><input id="ap" type="password" placeholder="Admin password" required><button class="btn">Login</button></form><div id="msg"></div></div>`;document.getElementById("af").onsubmit=async e=>{e.preventDefault();const r=await api({action:"adminLogin",email:ae.value,password:ap.value});if(!r.success)return msg(r.message);localStorage.setItem("v2_admin","1");location.reload()}}
async function manage(id){const status=prompt("Status: Pending / Approved / Rejected","Approved");if(!status)return;let r;if(status.toLowerCase()==="approved")r=await api({action:"approveOrder",orderId:id,adminNote:prompt("Admin note","Payment approved")||""});else if(status.toLowerCase()==="rejected")r=await api({action:"rejectOrder",orderId:id,adminNote:prompt("Reason","Payment rejected")||""});else return alert("Pending status needs no action");if(!r.success)return alert(r.message);const cfg=prompt("Add V2Ray config now? Leave blank to skip.","");if(cfg){const c=await api({action:"addConfig",orderId:id,config:cfg});if(!c.success)alert(c.message)}location.reload()}
