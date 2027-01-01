"""Junta o jogo em um HTML só. Uso: python um-arquivo.py <pasta do jogo> <saida.html>
Imagens e código vão dentro do arquivo. A Three.js e as fontes continuam vindo da internet."""
import base64, json, os, posixpath, re, sys
P, SAIDA = sys.argv[1], sys.argv[2]
le = lambda n: open(os.path.join(P, n), encoding='utf-8', newline='').read()
html = le('index.html')
classicos = re.findall(r'<script src="([\w./-]+\.js)"></script>', html)
arqs = [posixpath.relpath(os.path.join(d, f).replace('\\', '/'), P.replace('\\', '/')) for d, _, fs in os.walk(P) for f in fs]
mods = [a for a in arqs if a.endswith('.js') and a not in classicos]

def troca(t, dono):
    """'./x.js' vira 'farol/x.js', resolvido pelo mapa de importação"""
    def f(m):
        a = posixpath.normpath(posixpath.join(posixpath.dirname(dono), m[2]))
        return m[1] + 'farol/' + a + m[1] if a in mods else m[0]
    return re.sub(r"""(['"])(\.\.?/[\w./-]+\.js)\1""", f, t)

seguro = lambda t: re.sub(r'<(?=/script|!--|script)', r'\\u003c', t, flags=re.I)   # só para JSON
def classico(n):
    t = troca(le(n), '')
    if re.search(r'</script|<!--', t, re.I): sys.exit(f'{n}: contém fechamento de script; trate à mão')
    return f'<script>/* {n} */\n{t}\n</script>'

codigo = {a: troca(le(a), a) for a in mods}
sobra = {a: re.findall(r"""(?:from|import)\s*\(?\s*['"]\.[^'"]+""", t) for a, t in codigo.items()}
if any(sobra.values()): sys.exit(f'importação sem destino: {sobra}')
fotos = {a: base64.b64encode(open(os.path.join(P, a), 'rb').read()).decode() for a in arqs if a.endswith(('.jpg', '.webp', '.png'))}

mapa = re.search(r'<script type="importmap">(.*?)</script>', html, re.S)
boot = '''<script type="application/json" id="farolCodigo">%s</script>
<script type="application/json" id="farolFotos">%s</script>
<script>
/* tudo o que o jogo pediria a um servidor sai daqui de dentro */
(() => {
  const pega = id => { const e = document.getElementById(id), v = JSON.parse(e.textContent); e.remove(); return v; };
  const cod = pega('farolCodigo'), fotos = pega('farolFotos'), pronto = {}, mapa = %s;
  for (const n in cod) mapa.imports['farol/' + n] = URL.createObjectURL(new Blob([cod[n]], { type: 'text/javascript' }));
  const s = document.createElement('script'); s.type = 'importmap'; s.textContent = JSON.stringify(mapa); document.head.append(s);
  const foto = n => {
    if (pronto[n]) return pronto[n]; const b = fotos[n]; if (!b) return n;
    const t = atob(b), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i);
    delete fotos[n]; return pronto[n] = URL.createObjectURL(new Blob([u], { type: n.endsWith('.webp') ? 'image/webp' : n.endsWith('.png') ? 'image/png' : 'image/jpeg' }));
  };
  const ajusta = h => typeof h === 'string' && h.includes('img/') ? h.replace(/(^|[^\\w/:.])(?:\\.\\/)?(img\\/[\\w\\/-]+\\.(?:jpg|webp|png))/g, (m, a, n) => a + foto(n)) : h;
  const poe = (C, p) => { const d = Object.getOwnPropertyDescriptor(C, p); Object.defineProperty(C, p, { ...d, set(v) { d.set.call(this, ajusta(v)); } }); };
  poe(HTMLImageElement.prototype, 'src'); poe(Element.prototype, 'innerHTML'); poe(Element.prototype, 'outerHTML');
  const ins = Element.prototype.insertAdjacentHTML; Element.prototype.insertAdjacentHTML = function (o, h) { return ins.call(this, o, ajusta(h)); };
  const at = Element.prototype.setAttribute; Element.prototype.setAttribute = function (n, v) { return at.call(this, n, ajusta(v)); };
  const sp = CSSStyleDeclaration.prototype.setProperty; CSSStyleDeclaration.prototype.setProperty = function (n, v, i) { return sp.call(this, n, ajusta(v), i || ''); };
})();
</script>''' % (seguro(json.dumps(codigo, ensure_ascii=False)), json.dumps(fotos), mapa[1])
html = html.replace(mapa[0], '')
primeiro = f'<script src="{classicos[0]}"></script>'
html = html.replace(primeiro, boot + '\n' + primeiro)
for n in classicos: html = html.replace(f'<script src="{n}"></script>', classico(n))
html = re.sub(r'<link rel="stylesheet" href="([\w-]+\.css)">', lambda m: '<style>\n' + le(m[1]) + '\n</style>', html)
if '<meta charset' not in html[:1500].lower(): html = html.replace('<head>', '<head><meta charset="utf-8">', 1)
open(SAIDA, 'w', encoding='utf-8', newline='').write(html)
print(len(classicos), 'scripts,', len(mods), 'módulos,', len(fotos), 'imagens,', round(os.path.getsize(SAIDA) / 1e6, 1), 'MB')
