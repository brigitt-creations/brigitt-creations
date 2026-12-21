const cfg=window.BRIGITT_CONFIG||{};
const ready=cfg.SUPABASE_URL?.startsWith("https://")&&cfg.SUPABASE_ANON_KEY&&!cfg.SUPABASE_ANON_KEY.startsWith("COLLE_");
const db=ready?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY):null;
const $=id=>document.getElementById(id);let editingImage=null;
function msg(id,text,bad=false){$(id).textContent=text;$(id).className="status "+(bad?"error":"")}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
const eur=n=>Number(n||0).toLocaleString("fr-FR",{style:"currency",currency:"EUR"});
function showUser(user){$("login-panel").hidden=!!user;$("dashboard").hidden=!user;if(user)loadProducts()}
async function init(){if(!db){msg("login-message","La configuration Supabase n’est pas encore renseignée dans config.js.",true);return}
 const {data:{session}}=await db.auth.getSession();showUser(session?.user||null);
 db.auth.onAuthStateChange((_event,session)=>showUser(session?.user||null))}
$("login-form").onsubmit=async e=>{e.preventDefault();msg("login-message","Connexion…");const {error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});msg("login-message",error?error.message:"Connexion réussie.",!!error)};
$("logout").onclick=async()=>{await db.auth.signOut();showUser(null)};
$("product-form").onsubmit=async e=>{e.preventDefault();const button=$("save-button");button.disabled=true;msg("form-message","Enregistrement…");try{
 const id=$("product-id").value||null;let image_url=editingImage;
 const file=$("photo").files[0];
 if(file){if(!file.type.startsWith("image/"))throw Error("Choisis un fichier image.");if(file.size>8*1024*1024)throw Error("La photo doit faire moins de 8 Mo.");const ext=(file.name.split(".").pop()||"jpg").replace(/[^a-z0-9]/gi,"").toLowerCase();const path=`${crypto.randomUUID()}.${ext}`;const {error:upErr}=await db.storage.from("product-images").upload(path,file,{upsert:false,contentType:file.type});if(upErr)throw upErr;const {data}=db.storage.from("product-images").getPublicUrl(path);image_url=data.publicUrl}
 const payload={name:$("name").value.trim(),description:$("description").value.trim(),price:Number($("price").value),category:$("category").value.trim(),active:$("active").checked,image_url};
 if(id){const {error}=await db.from("products").update(payload).eq("id",id);if(error)throw error}else{const {error}=await db.from("products").insert(payload);if(error)throw error}
 resetForm();msg("form-message","Création enregistrée !");await loadProducts()
 }catch(err){msg("form-message",err.message||"Une erreur est survenue.",true)}finally{button.disabled=false}};
function resetForm(){$("product-form").reset();$("product-id").value="";$("price").value="12";$("active").checked=true;$("form-title").textContent="Ajouter une création";$("save-button").textContent="Enregistrer la création";$("cancel-edit").hidden=true;editingImage=null}
$("cancel-edit").onclick=resetForm;
async function loadProducts(){const {data,error}=await db.from("products").select("*").order("created_at",{ascending:false});if(error){$("admin-products").textContent=error.message;return}const list=data||[];$("product-count").textContent=`${list.length} article(s)`;$("admin-products").innerHTML=list.length?list.map(p=>`<div class="adminitem"><img src="${esc(p.image_url||"")}" alt=""><div class="adminitemtext"><b>${esc(p.name)}</b><span>${esc(p.category)} · ${eur(p.price)} · ${p.active?"En ligne":"Masqué"}</span></div><button class="button secondary tiny" data-edit="${p.id}">Modifier</button><button class="button danger tiny" data-delete="${p.id}">Supprimer</button></div>`).join(""):'<p class="muted">Aucune création pour le moment. Ajoute ton premier article ci-dessus !</p>';
 list.forEach(p=>{const edit=document.querySelector(`[data-edit="${p.id}"]`);if(edit)edit.onclick=()=>{ $("product-id").value=p.id;$("name").value=p.name;$("description").value=p.description||"";$("price").value=p.price;$("category").value=p.category||"";$("active").checked=!!p.active;editingImage=p.image_url||null;$("form-title").textContent="Modifier la création";$("save-button").textContent="Enregistrer les modifications";$("cancel-edit").hidden=false;window.scrollTo({top:0,behavior:"smooth"})};
 const del=document.querySelector(`[data-delete="${p.id}"]`);if(del)del.onclick=async()=>{if(!confirm(`Supprimer « ${p.name} » ?`))return;const {error}=await db.from("products").delete().eq("id",p.id);if(error)alert(error.message);else loadProducts()}})}
init();