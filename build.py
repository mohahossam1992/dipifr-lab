import json
from pathlib import Path
p=Path(__file__).resolve().parent
b=json.loads((p/'bank.json').read_text())
seed=json.dumps(b,ensure_ascii=False).replace('</','<\\/')
html='''<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DipIFR Lab · Mohamed’s Study Desk</title><meta name="description" content="Independent DipIFR practice, timed mock exam and progress tracker for June 2027. Original questions and official resource links."><style>__CSS__</style></head><body><header><div class="brand"><b>D</b>DipIFR Lab</div><div class="header-sub">MOHAMED’S STUDY DESK<br>June 2027 · Independent practice</div></header><div class="top-note">أسئلة أصلية ومسودة تعليمية · لا يتبع ACCA أو Efham · التقييم الكتابي ذاتي أو بواسطة مدرس · النتائج تُحفظ على هذا المتصفح.</div><div class="shell"><nav aria-label="التنقل الرئيسي"><button data-page="dashboard" class="active">◫ لوحة الإنجاز</button><button data-page="practice">▤ بنك التدريب</button><button data-page="mock">◷ محاكاة الامتحان</button><button data-page="resources">↗ المكتبة والمصادر</button><button data-page="history">↺ سجل المحاولات</button><button data-page="settings">⚙ الإعدادات والنسخ</button><small id="version"></small><small id="saved">الحفظ على جهازك فقط</small></nav><main id="page"></main></div><details class="calculator"><summary>آلة حاسبة · Calculator</summary><input id="calc-input" aria-label="الحساب" placeholder="(150000-10000)/7"><button id="calc-button">=</button><output id="calc-result"></output></details><div id="message" role="status"></div><script id="seed-bank" type="application/json">__BANK__</script><script>__ENGINE__</script><script>__UI__</script></body></html>'''
for key,name in [('__CSS__','style.css'),('__ENGINE__','engine.js'),('__UI__','ui.js')]:html=html.replace(key,(p/name).read_text())
html=html.replace('__BANK__',seed)
(p/'index.html').write_text(html)
print(len(b['questions']),len(html))
