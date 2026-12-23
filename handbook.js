// Handbook prices and direct checkout. Settings: config.js (SHOP.handbook).
(function(){const S=window.SHOP||{},H=S.handbook;if(!H)return;
const $=id=>document.getElementById(id),API=(H.api||'').replace(/\/$/,''),mail=(S.business||{}).email||'';
const f=v=>'\u20B9'+Number(v).toLocaleString('en-IN');
function prices(p,m){const sale=m>p,v={price:f(p),old:sale?f(m):'',off:sale?Math.round((1-p/m)*100)+'% off':''};
  document.querySelectorAll('[data-h]').forEach(n=>{n.textContent=v[n.dataset.h]||''})}
prices(H.price,H.regularPrice);
// Wakes the server early and shows the price set in Crack Your Interview > Admin > Hot Notes, which is what buyers pay.
fetch(API+'/api/shop/item/'+H.productId).then(r=>{if(r.status===404&&$('hform')){$('hpay').disabled=true;$('herr').textContent='This PDF is not on sale right now. If you already paid, use "Already paid?" below.'}return r.ok?r.json():null}).then(j=>{if(j)prices(j.price,j.mrp)}).catch(()=>{});
if(!$('hform'))return;
async function post(path,body){let r;
  try{r=await fetch(API+'/api/shop/'+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)})}
  catch(e){throw new Error('Could not reach the payment server. Wait a few seconds and try again.')}
  let j={};try{j=await r.json()}catch(e){}
  if(!r.ok)throw new Error(j.error||(r.status===429?'Too many tries. Please wait a while and try again.':'Something went wrong. Please try again.'));
  return j}
const loadRzp=()=>window.Razorpay?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=ok;s.onerror=()=>no(new Error('Could not load Razorpay. Check your connection or ad blocker.'));document.head.appendChild(s)});
function done(url,payId){$('hform').hidden=true;$('hdone').hidden=false;$('hdl').href=API+url;$('herr').textContent='';
  $('hid').textContent=(payId?'Your payment ID is '+payId+'. Please save it. ':'')+'This link works for 24 hours. After that, use "Already paid?" below.'}
const btn=$('hpay'),label=btn.innerHTML;
const busy=b=>{btn.disabled=b;if(b)btn.textContent='Please wait...';else btn.innerHTML=label};
$('hform').addEventListener('submit',async e=>{e.preventDefault();$('herr').textContent='';busy(true);
  try{
    const o=await post('checkout',{productId:H.productId,email:$('hemail').value});
    await loadRzp();let paid=false;
    const rz=new Razorpay({key:o.keyId,amount:o.amount,currency:'INR',name:'Interview Vault',description:o.name,order_id:o.rzpOrderId,prefill:{email:o.email},theme:{color:'#2557d6'},
      handler:async r=>{paid=true;
        try{done((await post('verify',r)).url,r.razorpay_payment_id)}
        catch(x){busy(false);$('herr').textContent='You have paid, but the download did not start. Do not pay again. Use "Already paid?" below'+(mail?', or write to '+mail:'')+' with payment ID '+r.razorpay_payment_id+'.';
          $('hagain').open=true;$('hrid').value=r.razorpay_payment_id;$('hrem').value=o.email}},
      modal:{ondismiss:()=>{if(paid)return;busy(false);$('herr').textContent='Payment window closed. If money was debited, use "Already paid?" below and do not pay again.'}}});
    rz.open();
  }catch(x){busy(false);$('herr').textContent=x.message}});
$('hrec').addEventListener('submit',async e=>{e.preventDefault();$('hrerr').textContent='';$('hrbtn').disabled=true;
  try{done((await post('recover',{paymentId:$('hrid').value,email:$('hrem').value})).url);$('buy').scrollIntoView()}
  catch(x){$('hrerr').textContent=x.message}
  $('hrbtn').disabled=false});
})();
