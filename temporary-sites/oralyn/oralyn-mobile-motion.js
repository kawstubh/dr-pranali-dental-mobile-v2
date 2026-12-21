(function(){
  "use strict";
  var mobile=window.matchMedia("(max-width:760px)");
  function enableMobileStory(){
    if(!mobile.matches) return;
    document.body.classList.add("oralyn-motion-ready");
    document.querySelectorAll(".oralyn-mobile-accordion").forEach(function(d){d.open=true;});
    var selectors=[
      "#platform .ws-card","#platform .pillars > *","#why .why-item",
      "#uie .uie-card","#product-previews .product-preview-card",
      "#features .feature-card","#downloads .download-card",
      "#portals .portal-shell","#security .security-strip > *",
      "#pricing .pricing-tier","#demo .demo-form"
    ];
    var nodes=[];
    selectors.forEach(function(selector){
      document.querySelectorAll(selector).forEach(function(node){
        if(nodes.indexOf(node)===-1){node.classList.add("oralyn-reveal");nodes.push(node);}
      });
    });
    if(!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      nodes.forEach(function(node){node.classList.add("is-visible");});
      return;
    }
    var observer=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}
      });
    },{rootMargin:"0px 0px -8% 0px",threshold:.08});
    nodes.forEach(function(node){observer.observe(node);});
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",enableMobileStory,{once:true});
  else enableMobileStory();
  if(mobile.addEventListener) mobile.addEventListener("change",function(){if(mobile.matches) enableMobileStory();});
})();