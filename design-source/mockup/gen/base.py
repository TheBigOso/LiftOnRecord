"""Design system + shells for the Gym App Mockups rework."""

A = {  # uploaded asset ids
    'cgpress': '32da1b13ffb2c928379345b01c0fc9b7', 'cgpushup': 'b41b8fe9754c5ae2cfa33466d9cb802b',
    'crunch': '19aea8aaf64963e00e00c6ee0e9733be', 'declinepushup': 'ef367e0b8e030971cd4ce19620d3f3b3',
    'donkeykick': '39362a2bf6f58a8a17379a13a88bf81c', 'floorfly': '97cf6df1e38efab92f84b25899fe2c47',
    'floorpress': '29ea1113385492feae72b0f1993e7c34', 'frenchpress': 'fef32f66e2aee28a5ce9e986a1ab2eb9',
    'frontsquat': '72bb2acc5e97c39dc64360dbefb545c7', 'gorillarow': '105b6348d1a8ae5bfc1c3e2f52842a36',
    'hero': '45d103e0065bd25b9fab7d621911ab7c', 'inclinehammer': '2ac5b135bdcacda1d511c1bae397daae',
    'lateralraise': '1f7915253d28aa6c2b11c909dc799541', 'lyingtwist': '3295aa8cb3768ac39e091285b44cbd1e',
    'ohp': 'c76e53230be954b1272f33eb428d8aa7', 'pendlayrow': '61d316031ad934906f30d978204752b0',
    'plankjack': '42ef90ff6326454c0e13e08df14a75a1', 'plyopushup': 'b6ef29d40a65dd5a289444483e14eed1',
    'seatedcurl': '844697316d77b9fff4433ff975a0bb37', 'singlefly': '9a9c786f8e7bd308a1f1413c3b613d1a',
    'situp': 'be407e7c00ea36ede9b604732fb50486', 'stifflegdl': 'f593556bad1760b418d057785c510fe7',
}


def img(key, alt, cls='thumb', style=''):
    st = f' style="{style}"' if style else ''
    return f'<img src="/_blob/{A[key]}" alt="{alt}" class="{cls}"{st}>'


FONTS = ('<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700'
         '&amp;family=Barlow+Condensed:wght@600;700&amp;display=swap" rel="stylesheet">')

CSS = """
html,body{margin:0;background:#000000}
.hw summary::-webkit-details-marker{display:none}
.hw .hw-ic{transition:transform .15s}
.hw[open] .hw-ic{transform:rotate(90deg)}
.hw[open]{border-color:#6B3A12}
.sv .svb{display:none}
.sv:has(.svsel option[value="t"]:checked) .svb[data-k="t"]{display:flex}
.sv:has(.svsel option[value="e0"]:checked) .svb[data-k="e0"]{display:flex}
.sv:has(.svsel option[value="e1"]:checked) .svb[data-k="e1"]{display:flex}
.sv:has(.svsel option[value="e2"]:checked) .svb[data-k="e2"]{display:flex}
.sv:has(.svsel option[value="e3"]:checked) .svb[data-k="e3"]{display:flex}
.alt .alt-ck{display:none}
.pkr{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:8px;border-radius:10px;border:1px solid #2B2B2B;background:#1C1C1C;color:inherit;font:inherit;cursor:pointer}
.pkr .pk-ck{display:none;width:28px;height:28px;border-radius:50%;align-items:center;justify-content:center;flex:none;background:#FF7A1A;color:#fff}
.pkr .pk-go{display:flex;color:#A6A6A6}.pkr.pkd{border-color:#FF7A1A;background:rgba(255,122,26,.12)}.pkr.pkd .pk-ck{display:flex}.pkr.pkd .pk-go{display:none}
.pk-menu{position:absolute;left:0;right:0;top:100%;margin-top:4px;z-index:5;padding:6px;border-radius:12px;background:#1C1C1C;border:1px solid #3D3D3D;box-shadow:0 16px 40px rgba(0,0,0,.8)}
.pk-area{width:100%;min-height:44px;padding:0 10px;border:0;border-radius:8px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.pk-box{width:24px;height:24px;border-radius:6px;border:2px solid #5A5A5A;display:flex;align-items:center;justify-content:center;flex:none;color:transparent}
.pk-area.on .pk-box{background:#FF7A1A;border-color:#FF7A1A;color:#fff}
.wcr{min-height:56px;padding:4px 4px 4px 10px;border-radius:10px;border:1px solid #2B2B2B;background:#1C1C1C;flex:none}
.wcr.on{border-color:#FF7A1A;background:rgba(255,122,26,.12)}.wcr.on .pk-box{background:#FF7A1A;border-color:#FF7A1A;color:#fff}
.wc-star{color:#8C8C8C}.wc-star svg{fill:none}.wc-star.st{color:#FF7A1A}.wc-star.st svg{fill:currentColor}
.plan{display:flex;align-items:center;gap:12px;min-height:64px;padding:10px 12px;border-radius:12px;border:1.5px solid #2B2B2B;background:#1C1C1C;cursor:pointer}
.plan input{width:22px;height:22px;accent-color:#FF7A1A;flex:none}.plan:has(input:checked){border-color:#FF7A1A;background:rgba(255,122,26,.12)}
.hday .hnext{display:none}.hday:has(input[name="g"]:checked) .hnext{display:flex}
.pk-hide{display:none !important}
.alt.pkd .alt-ck{display:inline-flex}
.alt.pkd .alt-go{display:none !important}
.alt.pkd{border-color:#FF7A1A !important;background:rgba(255,122,26,.1)}
a{color:#FF7A1A}a:hover{color:#FFA35C}
.r{--s1:#121212;--s2:#1C1C1C;--line:#2B2B2B;--mute:#A6A6A6;--dim:#8C8C8C;position:relative;box-sizing:border-box;background:#000000;color:#FFFFFF;font-family:Barlow,'Segoe UI',system-ui,sans-serif;font-size:16px;line-height:1.4;font-variant-numeric:tabular-nums;overflow:clip}
.r *{box-sizing:border-box}
.r a{text-decoration:none;color:inherit}
.r h1,.r h2,.r h3,.r p{margin:0}
:where(.r button){font:inherit;color:inherit;cursor:pointer}
.r input,.r textarea{font:inherit}
.r input::placeholder,.r textarea::placeholder{color:#8C8C8C}
.d{font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-weight:700;letter-spacing:.01em;line-height:1.05}
.t0{font-size:56px}.t1{font-size:34px}.t2{font-size:26px}.t3{font-size:21px;font-weight:600}
.b{font-weight:600}.mute{color:var(--mute)}.sm{font-size:14px}.xs{font-size:13px}
.acc{color:var(--acc,#FF7A1A)}
.col{display:flex;flex-direction:column}.row{display:flex;align-items:center}.wrap{flex-wrap:wrap}
.between{justify-content:space-between}.grow{flex:1;min-width:0}.top{align-items:flex-start}
.g4{gap:4px}.g6{gap:6px}.g8{gap:8px}.g12{gap:12px}.g16{gap:16px}.g20{gap:20px}.g24{gap:24px}.g32{gap:32px}
.grid{display:grid}
.card{background:var(--s1);border:1px solid var(--line);border-radius:12px}
.pad{padding:16px}.pad20{padding:20px}
.hl{background:var(--acc,#FF7A1A);color:var(--onacc,#FFFFFF)}
.btn{height:52px;padding:0 20px;border-radius:10px;border:0;display:flex;align-items:center;justify-content:center;gap:8px;font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-weight:700;font-size:21px;letter-spacing:.02em;white-space:nowrap}
.r a.btn.pri,.btn.pri{background:var(--acc,#FF7A1A);color:var(--onacc,#FFFFFF)}
.btn.sec{background:transparent;border:1.5px solid #5A5A5A;color:#FFFFFF}
.btn.quiet{background:var(--s2);color:#FFFFFF}
.btn.s{height:44px;font-size:18px;padding:0 14px}
.ib{width:44px;height:44px;border-radius:10px;border:0;background:var(--s2);color:#FFFFFF;display:flex;align-items:center;justify-content:center;flex:none}
.ib.clear{background:transparent}
.chip{height:44px;padding:0 16px;border-radius:22px;border:1px solid var(--line);background:var(--s2);color:#FFFFFF;font-size:15px;font-weight:600;display:flex;align-items:center;gap:6px;white-space:nowrap}
.chip.on{background:var(--acc,#FF7A1A);border-color:var(--acc,#FF7A1A);color:var(--onacc,#FFFFFF)}
.seg{display:flex;padding:4px;border-radius:12px;background:var(--s2);gap:4px}
.seg button,.seg a{flex:1;height:44px;border:0;border-radius:9px;background:transparent;color:var(--mute);font-weight:600;font-size:15px;display:flex;align-items:center;justify-content:center;padding:0 12px;white-space:nowrap}
.seg .on{background:var(--acc,#FF7A1A);color:var(--onacc,#FFFFFF)}
.inp{height:52px;width:100%;border-radius:10px;border:1px solid var(--line);background:var(--s2);color:#FFFFFF;padding:0 14px;font-size:16px}
.lbl{font-size:13px;font-weight:600;color:var(--mute)}
.sel{appearance:none;-webkit-appearance:none;padding-right:44px;font-weight:600;cursor:pointer}
.sel option{background:#1C1C1C;color:#FFFFFF}
.fld{display:flex;flex-direction:column;gap:6px}
.thumb{display:block;border-radius:8px;object-fit:cover;background:#1B1F27}
.tag{height:28px;padding:0 10px;border-radius:6px;font-size:13px;font-weight:600;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.tag.hot{background:rgba(255,77,46,.2);color:#FF9C85}
.tag.warm{background:rgba(255,176,32,.18);color:#FFCB6B}
.tag.plain{background:var(--s2);color:#D6D6D6}
.dot{width:8px;height:8px;border-radius:50%}
.kpi{display:flex;flex-direction:column;gap:2px}
.kpi .n{font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-weight:700;font-size:36px;line-height:1}
.kpi .l{font-size:13px;color:var(--mute)}
.line{height:1px;background:var(--line)}
.noshrink>*{flex:none}
.jump{position:sticky;top:0;z-index:4;display:flex;gap:8px;overflow-x:auto;padding:8px 0;background:#000000}
.resume{position:sticky;z-index:5;display:flex;align-items:center;gap:10px;padding:8px 8px 8px 14px;border-radius:16px;background:#1C1C1C;border:1.5px solid var(--acc,#FF7A1A);box-shadow:0 12px 32px rgba(0,0,0,.75)}
.lrow{display:flex;align-items:center;gap:12px;padding:10px;border-radius:12px;background:var(--s1);border:1px solid var(--line)}
.av{width:44px;height:44px;border-radius:50%;background:#2E2E2E;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-weight:700;flex:none}
.sw{width:52px;height:32px;border-radius:16px;border:0;background:#3D3D3D;position:relative;flex:none}
.sw::after{content:'';position:absolute;top:4px;left:4px;width:24px;height:24px;border-radius:50%;background:#FFFFFF}
.sw.on{background:var(--acc,#FF7A1A)}.sw.on::after{left:24px}
.chk{width:44px;height:44px;border-radius:10px;border:1.5px solid #5A5A5A;background:transparent;color:transparent;display:flex;align-items:center;justify-content:center;flex:none}
.chk.on{background:var(--acc,#FF7A1A);border-color:var(--acc,#FF7A1A);color:var(--onacc,#FFFFFF)}
.note{font-size:13px;color:var(--dim)}
.tabs{position:sticky;bottom:12px;z-index:5;margin:0 12px 12px;height:72px;display:flex;align-items:center;gap:4px;padding:0 6px;border-radius:22px;background:rgba(20,20,20,.94);border:1px solid #3D3D3D;box-shadow:0 12px 32px rgba(0,0,0,.75);backdrop-filter:blur(12px)}
.r .tab{flex:1;height:58px;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:12px;font-weight:600;color:var(--mute)}
.r a.tab.on{background:var(--acc,#FF7A1A);color:var(--onacc,#FFFFFF)}
.navcol{flex:none;align-self:stretch;background:#0A0A0A;border-right:1px solid var(--line)}.rail{position:sticky;top:0;height:100vh;max-height:100%;width:95px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 8px}
.r .rail .tab{flex:none;width:80px;height:68px}
.r .tabs .tab{font-size:11px;letter-spacing:-.15px;min-width:0}
.side{position:sticky;top:0;height:100vh;max-height:100%;width:255px;display:flex;flex-direction:column;gap:6px;padding:24px 16px}
.r .nav{height:48px;border-radius:10px;padding:0 14px;display:flex;align-items:center;gap:12px;font-weight:600;color:#E3E3E3}
.r a.nav.on{background:var(--acc,#FF7A1A);color:var(--onacc,#FFFFFF)}
.r .nav.sub{height:44px;font-weight:500;font-size:15px;color:var(--mute)}
.r .side .nav.sub{height:40px}
.tbl{width:100%;border-collapse:collapse}
.tbl th{font-size:13px;font-weight:600;color:var(--mute);text-align:left;padding:8px 10px;border-bottom:1px solid var(--line)}
.tbl td{padding:12px 10px;border-bottom:1px solid var(--line);font-size:15px}
.tbl .num{text-align:right}
.bar{border-radius:4px 4px 0 0;background:#4A4A4A}
.bar.on{background:var(--acc,#FF7A1A)}
.day{counter-reset:pk gk}
.pick{position:relative;display:block;cursor:pointer;border-radius:16px;overflow:hidden;background:var(--s1,#121212);border:2px solid #2B2B2B}
.pick input{position:absolute;opacity:0;width:1px;height:1px}
.pick input[name="x"]:checked{counter-increment:pk}
.pick input[name="g"]:checked{counter-increment:gk}
.pick:has(input:checked){border-color:var(--acc,#FF7A1A)}
.pick:has(input:focus-visible){outline:2px solid #FFFFFF;outline-offset:2px}
.pick .pk{display:none;position:absolute;top:8px;left:8px;width:28px;height:28px;border-radius:14px;align-items:center;justify-content:center;background:var(--acc,#FF7A1A);color:var(--onacc,#FFFFFF)}
.pick:has(input:checked) .pk{display:flex}
.pkn::before{content:counter(pk)}
.gkn::before{content:counter(gk)}
.day .foot{display:none}
.fav{width:44px;height:44px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#B8B8B8;border-radius:22px;background:rgba(0,0,0,.35)}
.fav input{position:absolute;opacity:0;width:1px;height:1px}
.fav:has(input:checked){color:var(--acc,#FF7A1A)}
.fav:has(input:checked) svg{fill:currentColor}
.fav:has(input:focus-visible){outline:2px solid #FFFFFF}
.tile:has(.fav input:checked),.xrow:has(.fav input:checked){order:-1}
.day .st{position:absolute;opacity:0;width:1px;height:1px}
.tg{display:none}
.day:has(input[name="g"][value="Chest"]:checked) .tg[data-g="Chest"]{display:inline-flex}
.day:has(input[name="g"]:checked):not(:has(input[name="g"][value="Chest"]:checked)) .xrow[data-g="chest"]{position:absolute;visibility:hidden;pointer-events:none;height:0;overflow:hidden}
.day:has(input[name="g"][value="Back"]:checked) .tg[data-g="Back"]{display:inline-flex}
.day:has(input[name="g"]:checked):not(:has(input[name="g"][value="Back"]:checked)) .xrow[data-g="back"]{position:absolute;visibility:hidden;pointer-events:none;height:0;overflow:hidden}
.day:has(input[name="g"][value="Shoulders"]:checked) .tg[data-g="Shoulders"]{display:inline-flex}
.day:has(input[name="g"]:checked):not(:has(input[name="g"][value="Shoulders"]:checked)) .xrow[data-g="shoulders"]{position:absolute;visibility:hidden;pointer-events:none;height:0;overflow:hidden}
.day:has(input[name="g"][value="Arms"]:checked) .tg[data-g="Arms"]{display:inline-flex}
.day:has(input[name="g"]:checked):not(:has(input[name="g"][value="Arms"]:checked)) .xrow[data-g="arms"]{position:absolute;visibility:hidden;pointer-events:none;height:0;overflow:hidden}
.day:has(input[name="g"][value="Legs"]:checked) .tg[data-g="Legs"]{display:inline-flex}
.day:has(input[name="g"][value="Glutes"]:checked) .tg[data-g="Glutes"]{display:inline-flex}
.day:has(input[name="g"][value="Core"]:checked) .tg[data-g="Core"]{display:inline-flex}
.day:has(input[name="g"][value="Cardio"]:checked) .tg[data-g="Cardio"]{display:inline-flex}
.day:has(input[name="g"][value="Stretching"]:checked) .tg[data-g="Stretching"]{display:inline-flex}
.day:has(input[name="g"]:checked) .tgall{display:none}
.none2{display:none}
.day:has(input[name="g"]:checked):not(:has(input[name="g"][value="Chest"]:checked)):not(:has(input[name="g"][value="Back"]:checked)):not(:has(input[name="g"][value="Shoulders"]:checked)):not(:has(input[name="g"][value="Arms"]:checked)) .none2{display:block}
.step2,.wk{display:none}
.day:has(#st-2:checked) .step2{display:flex}
.step0,.step1{position:absolute;visibility:hidden;pointer-events:none;height:0;overflow:hidden}
.day:has(#st-0:checked) .step0,.day:has(#st-1:checked) .step1{position:static;visibility:visible;pointer-events:auto;height:auto;overflow:visible}
.day:has(input[value="cgpress"]:checked) .wk[data-x="cgpress"]{display:flex}
.day:has(input[value="floorfly"]:checked) .wk[data-x="floorfly"]{display:flex}
.day:has(input[value="gorillarow"]:checked) .wk[data-x="gorillarow"]{display:flex}
.day:has(input[value="inclinehammer"]:checked) .wk[data-x="inclinehammer"]{display:flex}
.day:has(input[value="floorpress"]:checked) .wk[data-x="floorpress"]{display:flex}
.day:has(input[value="pendlayrow"]:checked) .wk[data-x="pendlayrow"]{display:flex}
.day:has(input[value="ohp"]:checked) .wk[data-x="ohp"]{display:flex}
.day:has(input[value="lateralraise"]:checked) .wk[data-x="lateralraise"]{display:flex}
.day:has(input[value="seatedcurl"]:checked) .wk[data-x="seatedcurl"]{display:flex}
.day:has(input[value="frenchpress"]:checked) .wk[data-x="frenchpress"]{display:flex}
.vt{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px 10px;border-radius:12px;border:1.5px solid var(--line);background:var(--s2);cursor:pointer}
.vt input{position:absolute;opacity:0;width:1px;height:1px}
.vt .v{font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-size:30px;font-weight:700;line-height:1}
.vt:has(input:checked){border-color:var(--acc,#FF7A1A);background:rgba(255,122,26,.14)}
.vt:has(input:focus-visible){outline:2px solid #FFFFFF}
.sb{display:none;align-items:center;gap:10px;padding:10px;border-radius:14px;background:rgba(255,122,26,.10);border:1px solid rgba(255,122,26,.45)}
.sb .v{font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-size:40px;font-weight:700;line-height:1}
.pm{width:72px;height:64px;flex:none;border-radius:14px;border:0;background:var(--acc,#FF7A1A);color:var(--onacc,#FFFFFF);display:flex;align-items:center;justify-content:center;cursor:pointer}
.pm:active{transform:scale(.96)}
.wk:has(input[data-f="sets"]:checked) .sb[data-f="sets"]{display:flex}
.wk:has(input[data-f="reps"]:checked) .sb[data-f="reps"]{display:flex}
.wk:has(input[data-f="weight"]:checked) .sb[data-f="weight"]{display:flex}
.wk:has(.vt input:checked) .tip{display:none}
.num{width:64px;height:48px;border-radius:10px;border:1px solid var(--line);background:var(--s2);color:#FFFFFF;font-size:18px;font-weight:600;text-align:center;padding:0 4px}
label.btn{cursor:pointer}
.chip:has(input:checked){background:var(--acc,#FF7A1A);border-color:var(--acc,#FF7A1A);color:var(--onacc,#FFFFFF)}
.chip input{position:absolute;opacity:0;width:1px;height:1px}
.chip{cursor:pointer}
.day:has(select[name="gf"] option[value="chest"]:checked) .xrow:not([data-g="chest"]){position:absolute;visibility:hidden;pointer-events:none;height:0;overflow:hidden}
.day:has(select[name="gf"] option[value="back"]:checked) .xrow:not([data-g="back"]){position:absolute;visibility:hidden;pointer-events:none;height:0;overflow:hidden}
.day:has(select[name="gf"] option[value="shoulders"]:checked) .xrow:not([data-g="shoulders"]){position:absolute;visibility:hidden;pointer-events:none;height:0;overflow:hidden}
.day:has(select[name="gf"] option[value="arms"]:checked) .xrow:not([data-g="arms"]){position:absolute;visibility:hidden;pointer-events:none;height:0;overflow:hidden}
.day:has(select[name="ef"] option[value="barbell"]:checked) .xrow:not([data-e="barbell"]){position:absolute;visibility:hidden;pointer-events:none;height:0;overflow:hidden}
.day:has(select[name="ef"] option[value="dumbbell"]:checked) .xrow:not([data-e="dumbbell"]){position:absolute;visibility:hidden;pointer-events:none;height:0;overflow:hidden}
.day:has(select[name="ef"] option[value="cable"]:checked) .xrow:not([data-e="cable"]){position:absolute;visibility:hidden;pointer-events:none;height:0;overflow:hidden}
.day:has(select[name="ef"] option[value="machine"]:checked) .xrow:not([data-e="machine"]){position:absolute;visibility:hidden;pointer-events:none;height:0;overflow:hidden}
.day:has(select[name="ef"] option[value="bodyweight"]:checked) .xrow:not([data-e="bodyweight"]){position:absolute;visibility:hidden;pointer-events:none;height:0;overflow:hidden}
.day:has(#po:checked) .xrow:not(:has(.pick input:checked)){position:absolute;visibility:hidden;pointer-events:none;height:0;overflow:hidden}
.none{display:none}
.day:has(select[name="ef"] option[value="cable"]:checked) .none,.day:has(select[name="ef"] option[value="machine"]:checked) .none,.day:has(select[name="ef"] option[value="bodyweight"]:checked) .none,.day:has(select[name="gf"] option[value="chest"]:checked):has(select[name="ef"] option[value="barbell"]:checked) .none,.day:has(select[name="gf"] option[value="shoulders"]:checked):has(select[name="ef"] option[value="barbell"]:checked) .none,.day:has(select[name="gf"] option[value="arms"]:checked):has(select[name="ef"] option[value="barbell"]:checked) .none{display:block}
.sel{height:52px;width:100%;border-radius:10px;border:1px solid var(--line);background:var(--s2) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='%23FFFFFF' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9.5l6 6 6-6'/%3E%3C/svg%3E") no-repeat right 12px center;color:#FFFFFF;padding:0 40px 0 14px;font-size:16px;font-weight:600;font-family:inherit;appearance:none;-webkit-appearance:none;cursor:pointer}
.sel option{background:#1C1C1C;color:#FFFFFF}
.day:has(.pick input[name="g"]:checked) .foot0,.day:has(.pick input[name="x"]:checked) .foot1{display:flex}
.r,.r *{scrollbar-width:none;-ms-overflow-style:none}
.r::-webkit-scrollbar,.r *::-webkit-scrollbar{display:none;width:0;height:0}
.pick .band{display:none;height:30px;padding:0 12px;align-items:center;gap:6px;background:rgba(255,122,26,.16);color:#FFA35C;font-size:13px;font-weight:600}
.pick:has(input:checked) .band{display:flex}
.pick .hint{color:#A6A6A6}
.pick:has(input:checked) .hint{display:none}
.scrim{position:absolute;inset:0;z-index:10;background:rgba(0,0,0,.72)}.r [role=dialog],.r [role=menu]{z-index:11}
.ph{background:var(--s2);border:1px dashed #5A5A5A;border-radius:10px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:13px;color:var(--mute);padding:8px}
"""

_P = {
    'menu': '<path d="M4 7h16M4 12h16M4 17h16"></path>',
    'mic': '<rect x="9" y="3.5" width="6" height="11" rx="3"></rect><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"></path>',
    'video': '<rect x="3.5" y="6.5" width="12" height="11" rx="2"></rect><path d="M15.5 10.5l5-3v9l-5-3z"></path>',
    'search': '<circle cx="11" cy="11" r="6.5"></circle><path d="M16 16l4.5 4.5"></path>',
    'home': '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"></path>',
    'social': '<circle cx="9" cy="8" r="3.5"></circle><path d="M2.5 20c.8-3.6 3.3-5.5 6.5-5.5s5.7 1.9 6.5 5.5"></path><circle cx="17" cy="9" r="2.5"></circle><path d="M16 14.6c2.8.2 4.7 2 5.5 5.4"></path>',
    'workout': '<path d="M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5M6.5 12h11"></path>',
    'list': '<rect x="3.5" y="4.5" width="7" height="6" rx="1.5"></rect><path d="M14 6h6.5M14 9h4.5"></path><rect x="3.5" y="13.5" width="7" height="6" rx="1.5"></rect><path d="M14 15h6.5M14 18h4.5"></path>',
    'star': '<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"></path>',
    'back': '<path d="M14.5 5l-7 7 7 7"></path>',
    'next': '<path d="M9.5 5l7 7-7 7"></path>',
    'up': '<path d="M6 14.5l6-6 6 6"></path>',
    'chev': '<path d="M6 9.5l6 6 6-6"></path>',
    'down': '<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"></path>',
    'play': '<path d="M8 5.5v13l11-6.5z"></path>',
    'plus': '<path d="M12 5v14M5 12h14"></path>',
    'minus': '<path d="M5 12h14"></path>',
    'close': '<path d="M6 6l12 12M18 6L6 18"></path>',
    'check': '<path d="M5 12.5l4.5 4.5L19 7.5"></path>',
    'send': '<path d="M4 12l16-7-6 16-3-6.5z"></path>',
    'user': '<circle cx="12" cy="8" r="4"></circle><path d="M4 20.5c1-4 4-6 8-6s7 2 8 6"></path>',
    'gear': '<circle cx="12" cy="12" r="3"></circle><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"></path>',
    'lock': '<rect x="5" y="10.5" width="14" height="10" rx="2"></rect><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"></path>',
    'save': '<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"></path>',
    'coach': '<path d="M4 6.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-4.5 4v-4H6a2 2 0 0 1-2-2z"></path><path d="M9 10.5h.01M12 10.5h.01M15 10.5h.01"></path>',
    'trophy': '<path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0zM7.5 6H4.5c0 2.5 1.2 4 3.2 4.3M16.5 6h3c0 2.5-1.2 4-3.2 4.3M12 13.5V17M8.5 20h7M9.5 17h5"></path>',
    'camera': '<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"></path><circle cx="12" cy="13" r="3.2"></circle>',
    'flag': '<path d="M5.5 21V4M5.5 5h11l-2 3.5 2 3.5h-11"></path>',
    'thumb': '<path d="M8 10.5l3.5-6.5c1.5 0 2.5 1 2.5 2.5V9h4a2 2 0 0 1 2 2.4l-1.2 6A2 2 0 0 1 16.800 19H8zM8 10.500H4.500V19H8"></path>',
    'link': '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"></path>',
    'book': '<path d="M5 4.5h11a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3zM5 16.500a3 3 0 0 1 3-3h11"></path>',
    'chart': '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"></path>',
    'clock': '<circle cx="12" cy="12" r="8.500"></circle><path d="M12 7.500V12l3 2"></path>',
    'rotate': '<path d="M4.500 12a7.500 7.500 0 0 1 13-5.100L20 9.500M20 4.500v5h-5M19.500 12a7.500 7.500 0 0 1-13 5.100L4 14.500M4 19.500v-5h5"></path>',
    'shield': '<path d="M12 3.500l7 2.500v5.500c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6z"></path><path d="M9 12l2.200 2.200L15 10.500"></path>',
    'out': '<path d="M10 4.500H5.500v15H10M14.500 8l4 4-4 4M18.500 12H9.500"></path>',
}


def ic(name, size=22, sw=1.9, fill='none'):
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="{fill}" stroke="currentColor" '
            f'stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{_P[name]}</svg>')


UX_JS = r"""uxAuto: (e) => {
        const b = e.currentTarget, al = b.getAttribute('aria-label') || '', t = (b.textContent || '').trim();
        const say = (msg, host) => { const h = host || b.parentElement; let o = h.nextElementSibling; if (!o || !o.classList || !o.classList.contains('ux-out')) { o = document.createElement('span'); o.className = 'ux-out sm b'; o.setAttribute('role', 'status'); o.style.cssText = 'display:block;color:#FFA35C;padding:2px 0'; h.parentNode.insertBefore(o, h.nextSibling); } o.textContent = msg; };
        const pickFile = (accept, done) => { const f = document.createElement('input'); f.type = 'file'; f.accept = accept; f.onchange = () => { if (f.files && f.files[0]) done(f.files[0]); }; f.click(); };
        if (/^(Star|Unstar) /.test(al)) {
          const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', (on ? 'Unstar ' : 'Star ') + al.replace(/^(Star|Unstar) /, ''));
          b.style.color = on ? 'var(--acc,#FF7A1A)' : '#8C8C8C'; const p = b.querySelector('svg'); if (p) { p.setAttribute('fill', on ? 'currentColor' : 'none'); p.querySelectorAll('path,polygon').forEach((x) => x.setAttribute('fill', on ? 'currentColor' : 'none')); } return;
        }
        if (b.getAttribute('role') === 'radio') {
          Array.prototype.slice.call(b.parentElement.querySelectorAll(':scope > [role="radio"]')).forEach((x) => {
            const on = x === b; x.setAttribute('aria-checked', on ? 'true' : 'false');
            if (x.classList.contains('chip')) { x.classList.toggle('on', on); return; }
            x.style.background = on ? 'rgba(255,122,26,.12)' : '#121212'; x.style.border = on ? '2px solid #FF7A1A' : '1px solid #2B2B2B';
            const dot = x.firstElementChild; if (dot) { dot.style.borderColor = on ? '#FF7A1A' : '#5A5A5A'; while (dot.firstChild) dot.removeChild(dot.firstChild); if (on) { const i = document.createElement('span'); i.style.cssText = 'width:10px;height:10px;border-radius:50%;background:#FF7A1A'; dot.appendChild(i); } }
          });
          const p = b.parentElement.nextElementSibling; if (p && p.tagName === 'P' && b.classList.contains('chip')) { p.textContent = ''; const s = document.createElement('span'); s.className = 'b'; s.style.color = '#FFFFFF'; s.textContent = t + ':'; p.appendChild(s); p.appendChild(document.createTextNode(' selected. Your workouts are set up this way from now on.')); }
          return;
        }
        const km = t.match(/^(\d+) kudos$/);
        if (km) { const on = !b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); const lab = Array.prototype.slice.call(b.childNodes).filter((n) => n.nodeType === 3).pop(); const n = Number(km[1]) + (on ? 1 : -1); if (lab) lab.textContent = n + ' kudos'; return; }
        if (b.hasAttribute('aria-pressed')) {
          Array.prototype.slice.call(b.parentElement.querySelectorAll(':scope > button[aria-pressed]')).forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
          if (b.parentElement.classList.contains('seg') && /Newest|Most liked/.test(t)) say('Sorted by ' + t.toLowerCase() + '.');
          return;
        }
        if (/^\d+:\d\d$/.test(t)) { say('The 3D model jumps to ' + t + ' and plays from there.'); return; }
        if (t === 'Add') { const inp = b.parentElement.querySelector('input'); const v = inp ? inp.value.trim() : ''; if (!v) { say('Paste a YouTube link first.'); if (inp) inp.focus(); return; } say(/youtu\.?be/i.test(v) ? 'Link added. It shows here after a quick review.' : 'That does not look like a YouTube link.'); if (/youtu\.?be/i.test(v)) inp.value = ''; return; }
        if (/^Mark the moment/.test(t)) { const on = !b.classList.contains('on'); b.classList.toggle('on', on); say(on ? 'Moment marked at 0:02. It is sent with your suggestion.' : 'Moment removed.'); return; }
        if (t === 'Send suggestion') { const sec = b.closest('section'), ta = sec && sec.querySelector('textarea'); if (ta && !ta.value.trim()) { say('Tell us what should change first.'); ta.focus(); return; } const k = sec && sec.querySelector('button[aria-pressed="true"]'); say('Sent' + (k ? ' as "' + k.textContent.trim() + '"' : '') + '. We reply in Profile, under My suggestions.'); if (ta) ta.value = ''; return; }
        if (t === 'Reply') { const sec = b.closest('.cmx') || b.closest('section'), inp = sec && sec.querySelector('.cm-in'), art = b.closest('article'), who = art && art.querySelector('.b'); if (inp) { inp.value = '@' + (who ? who.textContent.trim() : '') + ' '; inp.scrollIntoView({ block: 'center' }); inp.focus(); } return; }
        if (t === 'Report') { b.disabled = true; b.style.opacity = '.5'; say('Reported. Thank you, the app team will take a look.'); return; }
        if (t === 'Create a challenge') { say('Challenge created: most weight moved this week. Invite friends to join it.'); return; }
        if (t === 'Copy an invite link') { say('Invite link copied. Paste it to a friend.'); return; }
        if (t === 'From Facebook') { say('Facebook asks for your permission first. Then friends who use the app show up here.'); return; }
        if (t === 'Change photo') { pickFile('image/*', (f) => say('Profile photo changed to ' + f.name + '.')); return; }
        if (/^Take today/.test(t)) { pickFile('image/*', (f) => say('Today\'s photo saved: ' + f.name + '. Only you can see it.')); return; }
        if (/^Delete today/.test(t)) { say('Today\'s photo deleted.'); return; }
        if (t === 'See all my photos') { say('All your photos open here, newest first. Only you can see them.'); return; }
        say('Done.');
      },"""


def ux_wire(html):
    """Give every button that has no handler the shared one, so nothing in the mockup is a dead tap."""
    import re
    def fix(m):
        tag = m.group(0)
        return tag if ('onClick=' in tag or 'data-act=' in tag) else tag[:-1] + ' onClick="{{ uxAuto }}">'
    return re.sub(r'<button type="button"[^>]*>', fix, html)


def link_wire(html):
    """The canvas takes over clicks on links before our handlers see them, so a link's handler runs on pointer-up, just before the click."""
    import re
    return re.sub(r'<a\b[^>]*>', lambda m: m.group(0).replace('onClick="{{', 'onPointerUp="{{'), html)


def ux_script(scr):
    import re
    if 'uxAuto' in scr: return scr
    i = scr.index('renderVals()'); m = re.search(r'\n    return \{', scr[i:])
    assert m, 'no main return in script'
    k = i + m.end()
    boot = ("\n    if (typeof window !== 'undefined' && !window.__gbResume) { window.__gbResume = true; const rb = () => { let on = true; try { on = window.localStorage.getItem('gymbro.active') !== '0'; } catch (e) { on = true; } "
            "document.querySelectorAll('.resume').forEach((x) => { x.style.display = on ? '' : 'none'; }); }; setTimeout(rb, 350); window.addEventListener('storage', rb); }")
    j = i + m.start()
    return scr[:j] + boot + scr[j:k] + '\n      ' + UX_JS + scr[k:]



def star(on, label):
    col = 'var(--acc,#FF7A1A)' if on else '#8C8C8C'
    return (f'<button type="button" class="ib clear" aria-pressed="{"true" if on else "false"}" '
            f'aria-label="{"Unstar" if on else "Star"} {label}" style="color: {col}">'
            f'{ic("star", 22, 1.9, "currentColor" if on else "none")}</button>')


def favstar(on, label):
    return (f'<label class="fav"><input type="checkbox" form="favs"{" checked" if on else ""} aria-label="Favorite {label}">'
            f'{ic("star", 22, 1.9)}</label>')


FORCE_SCROLL = False
SUF = {'phone': '', 'tablet': '.tablet', 'desktop': '.desktop'}
SIZE = {'phone': 390, 'tablet': 1024, 'desktop': 1440}
TABS = [('Home', 'home', 'Home'), ('Social', 'social', 'Social'), ('Workout', 'workout', 'Workout'), ('Board', 'trophy', 'Leaderboard'), ('Coach', 'coach', 'AI coach')]
ACT = {'Group': 'Workout', 'Exercises': 'Workout', 'Player': 'Workout', 'Picker': 'Workout', 'WeightClass': 'Board'}
SUBNAV = [('Exercises', 'list', 'Exercises'), ('Profile', 'user', 'Profile'), ('Routine', 'gear', 'Workout settings'), ('Workout', 'save', 'Saved workouts'),
          ('Social', 'trophy', 'Friends'), ('Stats', 'chart', 'Stats'), ('Profile', 'gear', 'Settings'),
          ('Profile', 'lock', 'Privacy'), ('Dev', 'gear', 'Developer panel')]


GONE = {'Workout': 'Group', 'Exercises': 'Group', 'Repeat': 'Group'}  # boards removed 2026-12-02: everything lands on Pick exercises


def href(name, size):
    return f'{GONE.get(name, name)}{SUF[size]}.dc.html'


def wordmark(px=30):
    return f'<span class="d" style="font-size: {px}px; white-space: nowrap">Lift On Record</span>'


def tabbar(size, active):
    out = ['<nav class="tabs" aria-label="Main">']
    for f, i, l in TABS:
        on = ' on" aria-current="page' if f == ACT.get(active, active) else ''
        out.append(f'<a href="{href(f, size)}" class="tab{on}">{ic(i, 24)}{l}</a>')
    out.append('</nav>')
    return ''.join(out)


def rail(size, active):
    out = ['<nav class="rail" aria-label="Main">',
           f'<a href="{href("Menu", size)}" class="ib" aria-label="Open menu" style="margin-bottom: 12px">{ic("menu")}</a>']
    for f, i, l in TABS:
        on = ' on" aria-current="page' if f == ACT.get(active, active) else ''
        out.append(f'<a href="{href(f, size)}" class="tab{on}">{ic(i, 24)}{l}</a>')
    out.append('<div style="flex: 1"></div>')
    out.append(f'<a href="{href("Profile", size)}" class="av" aria-label="Your profile">R</a>')
    out.append('</nav>')
    return ''.join(out)


def sidebar(size, active, sub=None):
    out = ['<nav class="side" aria-label="Main">', f'<a href="{href("Home", size)}" style="padding: 0 14px 18px">{wordmark(30)}</a>']
    out.append(f'<a href="{href("Paywall", size)}" class="nav" style="margin-bottom: 8px; border: 1.5px solid #FF7A1A; background: rgba(255,122,26,.12); color: #FFFFFF">'
               f'<span style="display: flex; color: #FF7A1A">{ic("star", 22)}</span><span class="grow">Go Pro</span><span style="display: flex; color: #FF7A1A">{ic("next", 18, 2.2)}</span></a>')
    for f, i, l in TABS:
        on = ' on" aria-current="page' if f == ACT.get(active, active) else ''
        out.append(f'<a href="{href(f, size)}" class="nav{on}">{ic(i, 22)}{l}</a>')
    out.append('<div class="line" style="margin: 12px 6px"></div>')
    for f, i, l in SUBNAV:
        on = ' on" aria-current="page' if sub == l else ''
        cnt = '<span class="tag plain" style="margin-left: auto; height: 22px; padding: 0 8px; font-size: 13px">3</span>' if l == 'Saved workouts' else ''
        out.append(f'<a href="{href(f, size)}" class="nav sub{on}">{ic(i, 20, 1.8)}{l}{cnt}</a>')
    out.append('<div style="flex: 1"></div>')
    out.append(f'<a href="{href("Menu", size)}" class="row g12" style="padding: 10px; border-radius: 12px; background: #121212; border: 1px solid #2B2B2B">'
               '<span class="av">R</span><span class="col grow"><span class="b">TheBigOso#7777</span>'
               '<span class="xs mute">Focus: muscle size</span></span></a>')
    out.append('</nav>')
    return ''.join(out)


def searchbox(ph='Search muscle groups and exercises', w=''):
    st = f' style="{w}"' if w else ''
    return (f'<label class="row g8 inp"{st}><span style="color: #A6A6A6; display: flex">{ic("search", 20)}</span>'
            f'<span style="position: absolute; left: -9999px">{ph}</span>'
            f'<input type="search" placeholder="{ph}" style="flex: 1; min-width: 0; background: transparent; border: 0; outline: 0; color: #FFFFFF; height: 100%"></label>')


BACK_LABEL = {'Home': 'Home', 'Group': 'Exercises', 'Profile': 'Profile', 'Social': 'Social', 'Workout': 'Workout', 'Player': 'Exercise', 'Exercises': 'Exercises', 'Board': 'Leaderboard'}


def backchip(size, back):
    lab = BACK_LABEL.get(back, back)
    return (f'<a href="{href(back, size)}" class="chip" aria-label="Back to {lab}" style="padding: 0 14px 0 8px; gap: 2px; flex: none">{ic("back", 20)}{lab}</a>')


def resume_bar(size):
    return (f'<span class="col grow" style="min-width: 0"><span class="b sm" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Close-grip press, set 3 of 5</span>'
            f'<span class="xs mute">Workout in progress</span></span><a href="{href("Player", size)}" class="btn pri s" style="flex: none">Resume</a>')


def topbar(size, title, back=None, right=''):
    """Top bar for each size. back = file to go back to (shows a back button)."""
    if size == 'phone':
        left = (backchip(size, back) if back
                else f'<a href="{href("Menu", size)}" class="ib" aria-label="Open menu">{ic("menu")}</a>')
        r = right or ('' if back else f'<a href="{href("Profile", size)}" class="av" aria-label="Your profile">R</a>')
        return (f'<header class="row g12" style="padding: 12px 16px 0">{left}'
                f'<h1 class="d t1 grow">{title}</h1>{r}</header>')
    b = backchip(size, back) if back else ''
    srch = searchbox(w='width: 360px; flex: none') if size == 'desktop' else searchbox(w='width: 300px; flex: none')
    return (f'<header class="row g16" style="height: 52px">{b}<h1 class="d grow" style="font-size: 40px">{title}</h1>'
            f'{right}{srch}</header>')


def page(size, name, title, body, active=None, sub=None, nav=True, overlay='', script='', min_h=None, scroll=False, resume=True):
    """Wrap body in the shell for the size and return the full .dc.html source."""
    scroll = scroll or FORCE_SCROLL
    resume = resume and not overlay
    w = SIZE[size]
    mh = min_h or {'phone': 844, 'tablet': 768, 'desktop': 900}[size]
    rbw = f'<div class="resume" style="bottom: 16px; align-self: flex-end; width: 460px; max-width: 100%; margin-top: auto" role="status" aria-label="Workout in progress">{resume_bar(size)}</div>' if resume else ''
    if not nav:
        inner = body
    elif size == 'phone':
        rb = f'<div class="resume" style="bottom: 96px; margin: 0 12px 12px" role="status" aria-label="Workout in progress">{resume_bar(size)}</div>' if resume else ''
        inner = f'<div class="col g20" style="padding-bottom: 28px">{body}</div>{rb}{tabbar(size, active)}'
    elif size == 'tablet':
        inner = f'<div class="row" style="align-items: stretch; min-height: {mh}px"><div class="navcol">{rail(size, active)}</div><div class="col g24 grow" style="padding: 24px 32px 24px">{body}{rbw}</div></div>'
    else:
        inner = f'<div class="row" style="align-items: stretch; min-height: {mh}px"><div class="navcol">{sidebar(size, active, sub)}</div><div class="col g24 grow" style="padding: 28px 40px 28px">{body}{rbw}</div></div>'
    if scroll:
        inner = f'<div style="height: {mh}px; overflow-y: auto; overflow-x: hidden">{inner}</div>'
    scr = script or "class Component extends DCLogic {\n  renderVals() {\n    return { accent: this.props.accent ?? '#FF7A1A', onAccent: this.props.onAccent ?? '#FFFFFF' };\n  }\n}"
    scr = ux_script(scr); inner = ux_wire(inner); overlay = ux_wire(overlay); inner = link_wire(inner); overlay = link_wire(overlay)
    props = ('{"accent":{"editor":"color","default":"#FF7A1A","options":["#FF7A1A","#F26A00","#FF8F3D"],"section":"Brand"},'
             '"onAccent":{"editor":"color","default":"#FFFFFF","options":["#FFFFFF","#000000"],"section":"Brand"},'
             '"$preview":{"width":%d,"height":__H__}}' % w)
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{FONTS}
<style>{CSS}</style>
</helmet>
<div class="r" style="{'width: 100%; min-width: 390px' if size == 'phone' else f'width: {w}px'}; height: __H__px; min-height: {mh}px; --acc: {{{{accent}}}}; --onacc: {{{{onAccent}}}}">
{inner}{overlay}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{props}'>
{scr}
</script>
</body>
</html>
"""
