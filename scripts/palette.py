"""Run from project root. Generate a maintainer reference outside dist."""
from pathlib import Path
import colorsys, re, html, sys
from collections import defaultdict
roles = dict(row.split(' ',1) for row in """AD8BD5 选择性示意图 · 排除路径
744497 反应中心、弯箭头、量子化学重点公式、盐酸滴定曲线（虚线）
F7F2FC 量子化学 · 公式背景
9265B4 微孔板 · 紫色溶液
DAC9EC 微孔板 · 浅紫色溶液
286B5E 首页骨架、坐标轴、乙酸滴定曲线（实线）
347266 有机栏目 · 分子骨架
18824C 断裂键 · 绿色虚线
C63536 生成键 · 红色实线
C33838 首页氧原子、能级
DC8B30 八面体中心原子、箱中粒子、质心、滴定当量点
88B3A5 八面体后侧棱线
89B1A5 电子配置 · 轨道边框
19775F s 轨道
A45C19 p 轨道
80539C d 轨道
35638C f 轨道
926CBA 靠近的阴离子 · 图例
8069AA 晶体模型 · 紫色
EDF5EE 首页示意图底色
F3F7F4 页面背景
193E37 正文
195C4E 主按钮
7956A6 离子模型虚线
E9DEFF 新增阴离子亮部
BBA3DD 新增阴离子中间色
8465AC 新增阴离子暗部
8264A9 新增阴离子轮廓
74539A 取代与消除 · 碘
7853A3 取代与消除 · 跟踪标记
5A4381 晶体 C 层文字
EEE6F9 晶体 C 层标记底色
EEE7FF 晶体 C 层亮部
AC9BCE 晶体 C 层中间色
65508C 晶体 C 层暗部
E5BB43 晶体空隙
DEA86A 晶体 B 层中间色
225CAA 质子
596B65 氢
117481 水
99541B 乙基
515D92 碱
215F9B 跟踪的卤离子
A05218 氢负离子
795434 二氧化锰
895321 卤素
A03E43 反应模型 · 氧
245F52 反应模型 · 默认原子
FFFFFF 卡片底色
BFD5C9 卡片边框""".splitlines())
sources=defaultdict(set)
for p in sorted(Path('dist').rglob('*')):
    if p.parts[1]=="vendor": continue  # Third-party library defaults are not site colors.
    if p.suffix not in ('.html','.css','.js','.mjs','.svg','.webmanifest','.json'):continue
    s=p.read_text().replace('%23','#')
    def add(k):
        sources[k].add(str(p.relative_to('dist')))
    for k in re.findall(r'#([a-fA-F0-9]{8}|[a-fA-F0-9]{6}|[a-fA-F0-9]{4}|[a-fA-F0-9]{3})\b',s):
        if k.lower()=='dcc':continue  # fragment /symbols/#dcc
        add((k if len(k)>4 else ''.join(c*2 for c in k)).upper())
    for k in re.findall(r'\b(?:rgb|hsl)a?\([^)]*\)',s):add(k)
    for k in re.findall(r"""(?:[:=,]\s*['"]?)(white|black|transparent)\b""",s):
        add(dict(white='FFFFFF',black='000000',transparent='transparent')[k])
def group(k):
    if len(k)!=6:return '透明色'
    h,s,v=colorsys.rgb_to_hsv(*bytes.fromhex(k))
    if s<.06:return '中性色'
    return next(label for limit,label in [(16,'红色'),(65,'黄橙棕色'),(175,'绿色'),(245,'蓝青色'),(325,'紫色'),(361,'红色')] if h*360<limit)
def code(k):return '#'+k if re.fullmatch('[0-9A-F]+',k) else k
keys=sorted(sources,key=lambda k:(group(k),k))
intro='按源码明确写出的色值归类，含透明色。相同色值合并，列出相对 dist 的来源。用途仅列代表例。未计入位图像素、渐变中间色和运行时混色。'
lines=['# Chem 配色参考','',intro,'','运行 `python3 scripts/palette.py` 更新清单。','','| 色系 | 色值 | 代表用途 | 来源 |','|---|---|---|---|']
cards=[]
for k in keys:
    src=', '.join(sorted(sources[k]))
    label=roles.get(k,'')
    lines.append(f'| {group(k)} | `{code(k)}` | {label} | {src} |')
    cards.append(f'<article><div style="background:{code(k)}"></div><b>{code(k)}</b> · {group(k)}<br>{label}<small>{html.escape(src)}</small></article>')
Path('PALETTE.md').write_text('\n'.join(lines)+'\n')
print(len(keys), 'entries. Unused labels:',set(roles)-set(keys))
if len(sys.argv)>1:
    Path(sys.argv[1]).write_text("""<!doctype html><html lang=zh-CN><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Chem 配色参考</title>
<style>body{max-width:1080px;margin:auto;padding:18px;background:#f3f7f4;color:#193e37;font:16px/1.6 system-ui}header{position:sticky;top:0;background:#f3f7f4;padding:12px 0}input{font:inherit;width:70%;padding:8px;border:1px solid #89b1a5;border-radius:8px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));gap:12px}article{background:white;border:1px solid #bfd5c9;padding:12px;border-radius:14px;overflow-wrap:anywhere}div{height:70px;border-radius:8px;border:1px solid #0001;margin-bottom:6px}small{display:block;color:#496759;max-height:6em;overflow:auto}b{font-family:monospace}</style>
<h2>Chem · 配色参考</h2>"""+intro+"""<header><input type=search aria-label="搜索颜色" placeholder="输入紫色、色值、用途或文件名"> <output></output></header><main>"""+''.join(cards)+"""</main><script>const q=document.querySelector('input');(q.oninput=()=>{let n=0;for(const a of document.querySelectorAll('article')){a.hidden=!a.textContent.toLowerCase().includes(q.value.trim().toLowerCase());if(!a.hidden)n++}document.querySelector('output').value=n+' 项'})()</script></html>""")
