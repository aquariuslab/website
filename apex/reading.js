// Keep a shallow swipe independent of the full paper. The first part
// contains the original title, contents and abstract, including all links.
(() => {
  const paper = document.getElementById('paper');
  let front, reading;
  async function asset(path) {
    const response = await fetch(path);
    if (!response.ok) throw Error(path);
    return response;
  }
  async function start() {
    for (const href of ['/paper.css?v=20261216', '/katex/katex.min.css']) {
      if (document.querySelector('link[href="'+href+'"]')) continue;
      const style = document.createElement('link');
      style.rel = 'stylesheet';
      style.href = href;
      document.head.appendChild(style);
    }
    const text = await (await asset('/paper-start.html')).text();
    if (!text.startsWith('<article')) throw Error('paper opening');
    paper.innerHTML = text;
    return paper.firstElementChild;
  }
  const opening = () => front ??= start().catch(error => {front=null;throw error;});
  let jump = 0;
  function target() {
    const id = location.hash.slice(1);
    if (!id) return;
    const node = document.getElementById(id);
    if (!node) return;
    // WebKit can first scroll against an offscreen section's intrinsic
    // size. Resolve once more after layout, yielding to any user input.
    const serial = ++jump;
    let frames = 0;
    function align() {
      if (serial!==jump || location.hash.slice(1)!==id) return;
      const margin = parseFloat(getComputedStyle(node).scrollMarginTop)||0;
      if (Math.abs(node.getBoundingClientRect().top-margin)>2) node.scrollIntoView();
      if (++frames < 5) requestAnimationFrame(align);
    }
    align();
  }
  for (const event of ['pointerdown','wheel','keydown'])
    addEventListener(event,()=>{jump++;},{passive:true});
  async function read() {
    const [article, plan, bytes] = await Promise.all([
      opening(), asset('/paper-parts.json').then(r=>r.json()),
      asset(paper.dataset.paperSrc).then(r=>r.arrayBuffer())
    ]);
    if (bytes.byteLength !== plan.bytes) throw Error('paper edition');
    const decode = new TextDecoder();
    const parents = [article];
    let deadline = performance.now()+4;
    for (const [depth, from, to] of plan.parts) {
      const node = parents[depth];
      node.insertAdjacentHTML('beforeend', decode.decode(new Uint8Array(bytes,from,to-from)));
      parents[depth+1] = node.lastElementChild;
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
    front = reading = null;
    paper.replaceChildren(...links.cloneNode(true).childNodes);
  }
  const links = paper.cloneNode(true);
  function full() {
    if (!reading) reading = read().catch(fallback);
    else if (paper.dataset.complete) target();
  }
  function progress() {
    if (reading || scrollY<=80) return;
    if (paper.getBoundingClientRect().top < .5*innerHeight) full();
    else opening().catch(fallback);
  }
  function navigate() {
    if (location.hash.length>1 && location.hash!=='#pdf') full();
  }
  addEventListener('hashchange',navigate);
  addEventListener('scroll',progress,{passive:true});
  addEventListener('pageshow',progress);
  paper.addEventListener('focusin',()=>{if (!reading) full();});
  addEventListener('keydown',e=>{
    if (['PageDown','End',' '].includes(e.key) || ((e.ctrlKey||e.metaKey)&&e.key==='f')) full();
  });
  navigate();
})();
