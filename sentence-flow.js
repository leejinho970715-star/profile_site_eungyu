(() => {
  const prose = 'p,dd,li,blockquote,figcaption,td,.project-description';
  function format(root) {
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const nodes=[];
    while(walker.nextNode()) {
      const t=walker.currentNode, host=t.parentElement;
      if (host.closest(prose) && !host.closest('a,button,summary,pre,code,nav,script,style,textarea,[contenteditable]') && /다[.!?。]/.test(t.data)) nodes.push(t);
    }
    for(const t of nodes){
      const parts=t.data.split(/(?<=다[.!?。])\s+(?=\S)/u);
      if(parts.length<2)continue;
      const fragment=document.createDocumentFragment();
      parts.forEach((part,i)=>{if(i)fragment.append(document.createElement('br'));fragment.append(part)});
      t.replaceWith(fragment);
    }
  }
  format(document.body);
  new MutationObserver(changes=>{
    for(const change of changes)for(const node of change.addedNodes){
      if(node.nodeType===1)format(node);
      else if(node.nodeType===3&&node.parentElement&&/다[.!?。]\s+\S/u.test(node.data))format(node.parentElement);
    }
  }).observe(document.body,{subtree:true,childList:true});
})();
