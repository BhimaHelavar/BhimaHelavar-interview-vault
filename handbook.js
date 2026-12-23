// Fills handbook prices and the buy link from config.js (SHOP.handbook).
(function(){const H=(window.SHOP||{}).handbook;if(!H)return;
const f=v=>'\u20B9'+Number(v).toLocaleString('en-IN'),sale=H.regularPrice>H.price;
const v={price:f(H.price),old:sale?f(H.regularPrice):'',off:sale?Math.round((1-H.price/H.regularPrice)*100)+'% off':''};
document.querySelectorAll('[data-h]').forEach(n=>{n.textContent=v[n.dataset.h]||''});
document.querySelectorAll('[data-hbuy]').forEach(a=>{a.href=H.buyUrl});
})();
