const cfg=window.BRIGITT_CONFIG||{};
const ready=cfg.SUPABASE_URL?.startsWith("https://")&&cfg.SUPABASE_ANON_KEY&&!cfg.SUPABASE_ANON_KEY.startsWith("COLLE_");
const client=ready?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY):null;
let allProducts=[],cart=[],chosenCategory="Toutes";
const money=n=>Number(n||0).toLocaleString("fr-FR",{style:"currency",currency:"EUR"});
document.getElementById("year").textContent=new Date().getFullYear();
function render(){
 const cats=["Toutes",...new Set(allProducts.map(p=>p.category).filter(Boolean))];
 document.getElementById("category-list").innerHTML=cats.map(c=>`<button class="chip ${c===chosenCategory?"selected":""}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("");
 document.querySelectorAll("[data-cat]").forEach(b=>b.onclick=()=>{chosenCategory=b.dataset.cat;render()});
 const shown=allProducts.filter(p=>p.active&&(chosenCategory==="Toutes"||p.category===chosenCategory));
 document.getElementById("products").innerHTML=shown.length?shown.map(p=>`<article class="product"><img src="${escapeAttr(p.image_url||"")}" alt="${escapeAttr(p.name)}"><div class="productinfo"><span class="productcat">${escapeHtml(p.category||"Création artisanale")}</span><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description||"Une création faite avec soin.")}</p><div class="productfoot"><b>${money(p.price)}</b><button class="button smallbtn" data-add="${p.id}">Ajouter au panier</button></div></div></article>`).join(""):'<p class="muted">Les nouvelles créations arrivent bientôt. N’hésitez pas à me contacter !</p>';
 document.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{const p=shown.find(x=>x.id===b.dataset.add);if(p){cart.push(p);updateCart()}});
}
function updateCart(){document.getElementById("cart-count").textContent=cart.length;document.getElementById("cart-total").textContent=money(cart.reduce((s,p)=>s+Number(p.price),0))}
document.getElementById("order-button").onclick=()=>{if(!cart.length){alert("Ton panier est vide.");return}const lines=cart.map(p=>`- ${p.name} : ${money(p.price)}`).join("\n");const total=money(cart.reduce((s,p)=>s+Number(p.price),0));const body=encodeURIComponent(`Bonjour Brigitt'Créations,\n\nJe souhaite commander :\n${lines}\n\nTotal indicatif : ${total}\n\nMerci de me confirmer la disponibilité et les modalités de livraison.`);location.href=`mailto:${cfg.CONTACT_EMAIL||"bri220904@gmail.com"}?subject=Demande%20de%20commande%20Brigitt%27Cr%C3%A9ations&body=${body}`};
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function escapeAttr(s){return escapeHtml(s)}
async function load(){if(!client){document.getElementById("products").innerHTML='<div class="setupnotice"><b>La boutique attend sa connexion.</b><br>Le catalogue sera affiché dès que la configuration Supabase aura été renseignée.</div>';return}
 const {data,error}=await client.from("products").select("*").eq("active",true).order("created_at",{ascending:false});
 if(error){document.getElementById("products").textContent="Impossible de charger les créations pour le moment.";return}
 allProducts=data||[];render()}
load();