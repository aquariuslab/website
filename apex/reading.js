// Keep a shallow swipe independent of the full paper. The first part
// contains the original title, contents and abstract, including all links.
export function openPaper(site) {
  const paper = document.getElementById('paper');
  if (!paper) return;
  let front, reading, resume, demand, nearTop = scrollY<=80;
  // Pending responses share the same exposure. The article's parent
  // stack stays at the exact part and byte already held by the site.
  const covered=()=>!paper.isConnected || document.hidden;
  let waiting,release;
  const park=()=>waiting??=new Promise(done=>{release=done;});
  function expose(){
    if(covered() || !release)return;
    nearTop=scrollY<=80;
    const wake=release;
    waiting=release=null;
    wake();
  }
  document.addEventListener('visibilitychange',expose);
  addEventListener('pageshow',expose);
  const transfer = new AbortController();
  const {signal} = transfer;
  async function asset(path) {
    const member=(await site.ready)?.parts.get(path);
    if(site.ready&&!member)throw Error('Unknown article part '+path);
    const response = member ? new Response(await member()) : await fetch(path,{signal});
    if (!response.ok) throw Error(path);
    while(covered())await park();
    return response;
  }
  async function start() {
    const faces=document.getElementById('aq-paper-type');
    if(site.ready){
      const {parts}=await site.ready;
      const facesByPath=new Map();
      // The browser receives in-memory font URLs only when the paper is
      // actually opened. No additional remote font or stylesheet reads.
      await Promise.all([...parts].map(async([path,bytes])=>{
        if(!path.endsWith('.woff2'))return;
        facesByPath.set(path,URL.createObjectURL(new Blob([await bytes()],{type:'font/woff2'})));
      }));
      const css=document.createElement('style');
      const article=await (await asset('/paper.css')).text();
      const math=await (await asset('/katex/katex.min.css')).text();
      const text=(faces?.content.textContent??'')+article+math.replaceAll('url(fonts/','url(/katex/fonts/');
      css.textContent=text.replace(/url\(["']?(\/[^)"']+\.woff2)["']?\)/g,(_,path)=>{
        if(!facesByPath.has(path))throw Error('Unknown book face '+path);
        return 'url('+facesByPath.get(path)+')';
      });
      while(covered())await park();
      document.head.append(css);
      faces?.remove();
    } else {
    if(faces)faces.replaceWith(faces.content);
    for (const href of ['/paper.css?v=20261216', '/katex/katex.min.css']) {
      if (document.querySelector('link[href="'+href+'"]')) continue;
      const style = document.createElement('link');
      style.rel = 'stylesheet';
      style.href = href;
      document.head.appendChild(style);
    }
    }
    const text = await (await asset('/paper-start.html')).text();
    if (signal.aborted) return;
    while(covered())await park();
    if (!text.startsWith('<article')) throw Error('paper opening');
    paper.innerHTML = text;
    return paper.firstElementChild;
  }
  const opening = () => front ??= start();
  // Keep the requested anchor only while the reader still wants it.
  let destination;
  function target() {
    const serial=destination, id=location.hash.slice(1);
    if (!id || !site.owns(serial,1)) return;
    const node = document.getElementById(id);
    if (!node) return;
    // WebKit can first scroll against an offscreen section's intrinsic
    // size. Resolve once more after layout, yielding to any user input.
    let frames = 0;
    function align() {
      if (!site.owns(serial,1) || location.hash.slice(1)!==id) return;
      const margin = parseFloat(getComputedStyle(node).scrollMarginTop)||0;
      if (Math.abs(node.getBoundingClientRect().top-margin)>2) node.scrollIntoView();
      if (++frames < 5) requestAnimationFrame(align);
    }
    align();
  }
  for (const event of ['pointerdown','wheel','keydown'])
    addEventListener(event,()=>{if(paper.isConnected)site.navigate(0);},{passive:true});
  async function read() {
    const [article, plan, bytes] = await Promise.all([
      opening(), asset('/paper-parts.json').then(r=>r.json()),
      asset(paper.dataset.paperSrc).then(r=>r.arrayBuffer())
    ]);
    if (signal.aborted) return;
    if (bytes.byteLength !== plan.bytes) throw Error('paper edition');
    const decode = new TextDecoder();
    const parents = [article];
    let deadline = performance.now()+4;
    while (site.position()<plan.parts.length) {
      if(covered()){
        await park();
        deadline=performance.now()+4;
        continue;
      }
      if (nearTop && !demand()) {
        await new Promise(resolve=>{resume=resolve;});
        deadline=performance.now()+4;
        continue;
      }
      const i=site.position();
      const [depth,from,to]=plan.parts[i];
      const node = parents[depth];
      node.insertAdjacentHTML('beforeend', decode.decode(new Uint8Array(bytes,from,to-from)));
      parents[depth+1] = node.lastElementChild;
      site.seek(i+1,to);
      if (performance.now()>=deadline) {
        await new Promise(resolve=>requestAnimationFrame(resolve));
        deadline = performance.now()+4;
      }
    }
    paper.dataset.complete = 'true';
    target();
  }
  function fallback() {
    // An interrupted transfer or mixed edition can still use the direct paper.
    if (signal.aborted) return;
    transfer.abort();
    paper.replaceChildren(...links.cloneNode(true).childNodes);
  }
  const links = paper.cloneNode(true);
  function full(serial=site.navigate(2), kind=2) {
    if (signal.aborted) return;
    demand=()=>site.owns(serial,kind);
    if (resume) {const next=resume;resume=null;next();}
    if (!reading) reading = read().catch(fallback);
    else if (paper.dataset.complete) target();
  }
  function progress() {
    if(!paper.isConnected)return;
    nearTop=scrollY<=80;
    if (signal.aborted || (reading && !resume) || nearTop) return;
    if (paper.getBoundingClientRect().top < .5*innerHeight) full();
    else opening().catch(fallback);
  }
  function navigate() {
    if(!paper.isConnected)return;
    const linked=location.hash.length>1 && location.hash!=='#pdf';
    destination=site.navigate(+linked);
    if (linked) full(destination,1);
  }
  addEventListener('hashchange',navigate);
  addEventListener('scroll',progress,{passive:true});
  addEventListener('pageshow',progress);
  paper.addEventListener('focusin',()=>{if (!reading || resume) full();});
  addEventListener('keydown',e=>{
    if(!paper.isConnected)return;
    if (['PageDown','End',' '].includes(e.key) || ((e.ctrlKey||e.metaKey)&&e.key==='f')) full();
  });
  navigate();
  return expose;
}
