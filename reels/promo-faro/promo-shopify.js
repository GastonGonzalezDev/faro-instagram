// Reel de promoción de marca Faro Ediciones (1080x1920, para anuncio). Uso: node promo.js salida.mp4
const path = require("path"), fs = require("fs"), { spawn } = require("child_process");
const { chromium } = require("playwright");
const OUT = process.argv[2] || "salida/promo/faro-promo.mp4";
const FPS = 30, FONTS = path.join(__dirname, "fonts"), AMB = "#F4B400", INK = "#16222D";
const ff = [["Atkinson Hyperlegible", "atkinson-hyperlegible-latin-400-normal.woff2", 400],
            ["Atkinson Hyperlegible", "atkinson-hyperlegible-latin-700-normal.woff2", 700],
            ["Saira Condensed", "saira-condensed-latin-700-normal.woff2", 700],
            ["Saira Condensed", "saira-condensed-latin-800-normal.woff2", 800]]
  .map(([f, n, w]) => `@font-face{font-family:'${f}';src:url('file://${FONTS}/${n}');font-weight:${w}}`).join("");
const FARO = `<svg viewBox="0 0 120 120" width="W" height="W" style="color:#eef0ec">
<polygon points="58,25 6,12 6,40" fill="#f4b400" opacity=".9"/><polygon points="62,25 114,12 114,40" fill="#f4b400" opacity=".9"/>
<polygon points="45,19 60,7 75,19" fill="currentColor"/><rect x="49" y="19" width="22" height="14" rx="2" fill="#f4b400"/>
<polygon points="49,36 71,36 78,98 42,98" fill="currentColor"/><polygon points="46.2,62 73.8,62 75.2,74 44.8,74" fill="#16222d"/>
<path d="M14 108 Q37 96 60 106 Q83 96 106 108" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>
<path d="M60 98 V106" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>`;
// Escenas: inicio, fin, fondo, html (cada .f entra en orden)
const S = [
  [0, 3.2, INK, `<div class="f g">¿Y si este año aprendés algo que <span style="color:${AMB}">te sirva de verdad?</span></div>`],
  [3.2, 7, INK, `<div class="f" style="margin-bottom:40px">${FARO.replace(/W/g, 260)}</div>
     <div class="f g" style="font-size:170px">Faro Ediciones</div>
     <div class="f k" style="color:#cfd8e0">Libros y cursos prácticos para aprender haciendo, paso a paso y con ejemplos de acá.</div>`],
  [7, 9.8, "#1B3D34", `<div class="f tag">Placa Fría</div><div class="f p">Reparar placas de aire acondicionado</div><div class="f k">Manual de placas · Tomo 1 y Tomo 2</div>`],
  [9.8, 12.6, "#2B5D8A", `<div class="f tag">Economía desde Cero</div><div class="f p">Ordenar tu plata y llegar a fin de mes</div><div class="f k">Tu plata en orden</div>`],
  [12.6, 15.4, "#B4552F", `<div class="f tag">Hecho a Mano</div><div class="f p">Hacer tus primeras piezas de cerámica</div><div class="f k">Cerámica desde cero · sin torno</div>`],
  [15.4, 18.2, "#3D6B5A", `<div class="f tag">Deco desde Cero</div><div class="f p">Decorar tu casa con lo que ya tenés</div><div class="f k">Tu casa linda con lo que tenés</div>`],
  [18.2, 21, "#8E2C48", `<div class="f tag">Dulce Negocio</div><div class="f p">Vender dulces caseros y ganar plata</div><div class="f k">Dulces que se venden</div>`],
  [21, 27, INK, `<div class="f" style="margin-bottom:30px">${FARO.replace(/W/g, 170)}</div>
     <div class="f p" style="font-size:110px">Elegí tu libro y empezá hoy</div>
     <div class="f k" style="color:#cfd8e0">Pagás en pesos con Mercado Pago.</div>
     <div class="f" style="margin-top:40px"><span class="web" style="font-size:64px">faroediciones.myshopify.com</span></div>`],
];
const T = S[S.length - 1][1];
const html = `<html><head><meta charset="utf-8"><style>${ff}
body{margin:0;width:1080px;height:1920px;background:${INK};color:#fff;font-family:'Atkinson Hyperlegible';position:relative;overflow:hidden}
#blob{position:absolute;width:900px;height:900px;border-radius:50%;background:rgba(255,255,255,.06);right:-380px;bottom:-200px}
#blob2{position:absolute;width:520px;height:520px;border-radius:50%;background:rgba(244,180,0,.10);left:-260px;top:420px}
#bar{position:absolute;left:80px;right:80px;top:200px;height:10px;border-radius:5px;background:rgba(255,255,255,.18)}
#fill{height:10px;border-radius:5px;background:${AMB};width:0}
#box{position:absolute;left:80px;right:80px;top:300px;height:1300px;display:flex;flex-direction:column;justify-content:center}
.f{opacity:0;transform:translateY(40px)}
.g{font-family:'Saira Condensed';font-weight:800;font-size:140px;line-height:.98}
.p{font-family:'Saira Condensed';font-weight:800;font-size:124px;line-height:1;margin-bottom:34px}
.k{font-size:54px;line-height:1.25;margin-top:18px;color:rgba(255,255,255,.82)}
.tag{align-self:flex-start;font-family:'Saira Condensed';font-weight:800;font-size:56px;background:${AMB};color:${INK};border-radius:14px;padding:6px 26px 10px;margin-bottom:40px}
.web{display:inline-block;font-family:'Saira Condensed';font-weight:800;background:${AMB};color:${INK};border-radius:22px;font-size:78px;line-height:1;padding:22px 40px 30px;white-space:nowrap}
#pie{position:absolute;left:80px;bottom:150px;font-size:36px;color:#cfd8e0}
</style></head><body><div id="blob"></div><div id="blob2"></div><div id="bar"><div id="fill"></div></div><div id="box"></div>
<div id="pie">@faroediciones.ar</div>
<script>
const S=${JSON.stringify(S)},T=${T};let actual=-1;
const ease=x=>1-Math.pow(1-Math.min(Math.max(x,0),1),3);
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
window.render=t=>{let i=S.findIndex(s=>t<s[1]);if(i<0)i=S.length-1;
 if(i!==actual){document.getElementById('box').innerHTML=S[i][3];actual=i;}
 const [a,b,bg]=S[i],loc=t-a,d=b-a,el=[...document.querySelectorAll('.f')];
 const paso=Math.min(0.45,(d*0.45)/Math.max(el.length,1));
 el.forEach((x,k)=>{const p=ease((loc-0.1-k*paso)/0.4);x.style.opacity=p;x.style.transform='translateY('+(40*(1-p))+'px)';});
 const out=i<S.length-1?ease((loc-(d-0.25))/0.25):0;document.getElementById('box').style.opacity=1-out;
 const prev=i>0?S[i-1][2]:bg,m=ease(loc/0.35),c0=hex(prev),c1=hex(bg);
 document.body.style.background='rgb('+c0.map((v,j)=>Math.round(v+(c1[j]-v)*m)).join(',')+')';
 document.getElementById('fill').style.width=(100*t/T)+'%';
 document.getElementById('blob').style.transform='translate('+(-60*Math.sin(t/3))+'px,'+(-40*t/T*3)+'px)';
 document.getElementById('blob2').style.transform='translate('+(30*Math.cos(t/2.5))+'px,'+(60*Math.sin(t/4))+'px)';};
</script></body></html>`;
(async () => {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const tmp = path.join(__dirname, "_promo.html"); fs.writeFileSync(tmp, html);
  await pg.goto("file://" + tmp); await pg.evaluate(() => document.fonts.ready);
  if (process.env.STILLS) { for (const t of process.env.STILLS.split(",")) { await pg.evaluate((x) => window.render(x), +t);
      await pg.screenshot({ path: `/tmp/promo-${t}.jpg`, type: "jpeg", quality: 70 }); } await b.close(); return; }
  const mus = path.join(__dirname, "musica/faro-a.wav");
  const ffm = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
    "-i", mus, "-map", "0:v", "-map", "1:a", "-af", `afade=t=in:d=0.4,afade=t=out:st=${T - 2}:d=2,volume=0.75`, "-shortest",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", OUT]);
  for (let f = 0; f < T * FPS; f++) {
    await pg.evaluate((t) => window.render(t), f / FPS);
    const buf = await pg.screenshot({ type: "jpeg", quality: 88 });
    if (!ffm.stdin.write(buf)) await new Promise((res) => ffm.stdin.once("drain", res));
  }
  ffm.stdin.end(); await new Promise((res) => ffm.on("close", res)); await b.close(); fs.unlinkSync(tmp); console.log(OUT, T + " s");
})();
