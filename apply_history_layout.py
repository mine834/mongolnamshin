#!/usr/bin/env python3
"""Mongol Namshin: concise home history + full /history, preserving other pages."""
from pathlib import Path
from datetime import datetime
import re, shutil, sys

root = Path.cwd()
home = root / 'app/page.tsx'
history = root / 'app/history/page.tsx'
css = root / 'app/history/history.css'
source = Path(__file__).resolve().parent / 'history-template'

if not (root / 'package.json').is_file() or not home.is_file():
    sys.exit('АЛДАА: mongol-namshin төслийн үндсэн хавтсанд Terminal нээж ажиллуулна уу.')
if 'mongol' not in (root / 'package.json').read_text().lower():
    sys.exit('АЛДАА: Энэ Mongol Namshin төсөл мөн эсэхийг шалгана уу.')

original = home.read_text(encoding='utf-8')
if 'homeHistoryQuick' not in original:
    pat = re.compile(r'<section\s+className="content history"\s+id="history"\s*>[\s\S]*?</section>')
    matches = list(pat.finditer(original))
    if len(matches) != 1:
        sys.exit('АЛДАА: Нүүр хуудсын түүхийн хэсгийг найдвартай таньж чадсангүй. Өөр файл өөрчлөгдөөгүй.')
    if '</style>' not in original:
        sys.exit('АЛДАА: Нүүр хуудсын stylesheet олдсонгүй. Өөр файл өөрчлөгдөөгүй.')
else:
    matches = []

if not (source / 'page.tsx').is_file() or not (source / 'history.css').is_file():
    sys.exit('АЛДАА: ZIP доторх history-template хавтас олдсонгүй.')

backup = root / '.history-update-backup' / datetime.now().strftime('%Y%m%d-%H%M%S')
backup.mkdir(parents=True, exist_ok=True)
for f in (home, history, css):
    if f.exists():
        dest = backup / f.relative_to(root)
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(f, dest)

new_section = '''<section className="content history" id="history"><div className="wrap history-wrap">
        <div className="history-shell homeHistoryQuick">
          <div className="eyebrow">{d.historyOverline}</div>
          <div className="history-head">
            <h2 className="heading">{d.historyTitle}</h2>
            <p>{historyLead}</p>
          </div>
          <div className="history-highlightRow">
            {historyHighlights.map((item) => (
              <div className="history-highlight" key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
          <div className="homeHistoryQuickAction">
            <a href="/history">{lang === "mn" ? "Түүхийг дэлгэрэнгүй үзэх" : lang === "en" ? "Explore our history" : "회사 연혁 자세히 보기"} <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </div></section>'''

styles = '''
        /* HISTORY_HOME_QUICK: compact teaser; detailed timeline lives at /history */
        .mn .homeHistoryQuick{padding:clamp(28px,4.2vw,58px);}
        .mn .homeHistoryQuick .history-head{margin-bottom:32px;}
        .mn .homeHistoryQuick .history-head .heading{font-size:clamp(38px,5vw,76px);}
        .mn .homeHistoryQuick .history-highlightRow{margin-bottom:28px;}
        .mn .homeHistoryQuickAction{text-align:center;}
        .mn .homeHistoryQuickAction a{display:inline-flex;gap:10px;align-items:center;background:#fff;color:#09131b;font-size:15px;font-weight:700;text-decoration:none;border-radius:999px;padding:15px 24px;transition:transform .2s ease,background .2s ease;}
        .mn .homeHistoryQuickAction a:hover{transform:translateY(-2px);background:#e5f0fc;}
        .mn .homeHistoryQuickAction a:focus-visible{outline:3px solid #8fbfff;outline-offset:4px;}
        @media(max-width:720px){.mn .homeHistoryQuick .history-highlightRow{grid-template-columns:1fr 1fr;gap:9px;}.mn .homeHistoryQuick .history-highlight{padding:16px 12px;}.mn .homeHistoryQuick .history-highlight strong{font-size:16px;}}
        @media(max-width:420px){.mn .homeHistoryQuick .history-highlightRow{grid-template-columns:1fr;}}
'''

if matches:
    patched = original[:matches[0].start()] + new_section + original[matches[0].end():]
    patched = patched.replace('</style>', styles + '      </style>', 1)
    home.write_text(patched, encoding='utf-8')
    print('✓ Нүүр хуудасны урт түүх → 4 карттай богино хэсэг + /history холбоос')
else:
    print('✓ Нүүр хуудасны богино түүх өмнө нь нэмэгдсэн — давхардуулаагүй')

# Install the full history template only if it is missing or older.
current = history.read_text(encoding='utf-8') if history.exists() else ''
if 'mnh-milestones' not in current or 'mnh-unit-grid' not in current:
    history.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source / 'page.tsx', history)
    shutil.copy2(source / 'history.css', css)
    print('✓ /history: компани, брэндүүд + он цагийн дэлгэрэнгүй жагсаалт')
else:
    print('✓ /history шинэ бүтцээрээ байгаа тул хэвээр хадгалсан')

print('✓ Нөөц:', backup)
print('Дараа нь: npm run build')
