"""Refresh public resource metadata only; do not copy exam questions or solutions."""
import hashlib
import json
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
PAGES = [
    'https://www.accaglobal.com/gb/en/student/exam-support-resources/dipifr-study-resources/past-examinations.html',
    'https://www.accaglobal.com/gb/en/student/exam-support-resources/dipifr-study-resources/dipifr-syllabus-study-guide.html',
    'https://www.accaglobal.com/gb/en/student/exam-support-resources/dipifr-study-resources/examiners-reports.html',
    'https://www.samehzidan.com/',
]
ALLOWED = {'www.accaglobal.com','accaglobal.com','www.samehzidan.com','samehzidan.com','cbe.samehzidan.com','exams.samehzidan.com'}

class Links(HTMLParser):
    def __init__(self):
        super().__init__(); self.href=None; self.text=[]; self.links=[]
    def handle_starttag(self, tag, attrs):
        if tag=='a': self.href=dict(attrs).get('href'); self.text=[]
    def handle_data(self, data):
        if self.href:self.text.append(data)
    def handle_endtag(self, tag):
        if tag=='a' and self.href:
            self.links.append((self.href,' '.join(' '.join(self.text).split())[:180])); self.href=None; self.text=[]

def relevant(url):
    part=urlsplit(url)
    if part.scheme!='https' or part.hostname not in ALLOWED:return False
    low=part.path.lower()
    return ('dipifr' in low and any(s in low for s in ['.pdf','past-exam','examiner','syllabus','specimen'])) or part.hostname in {'cbe.samehzidan.com','exams.samehzidan.com'}

def fetch(url):
    request=Request(url,headers={'User-Agent':'DipIFR-Lab-resource-monitor/1.0'})
    with urlopen(request,timeout=25) as response:
        if urlsplit(response.url).hostname not in ALLOWED:raise ValueError('Unexpected redirect host')
        content=response.read(3_000_001)
        if len(content)>3_000_000:raise ValueError('Page too large')
        return content.decode('utf-8',errors='replace')

def refresh(fetcher=fetch, root=ROOT):
    path=root/'sources.json'
    previous=json.loads(path.read_text()) if path.exists() else {}
    entries={r['url']:r for r in previous.get('resources',[])}
    oldchecks={c['url']:c for c in previous.get('checks',[])}
    checks=[]; now=datetime.now(timezone.utc).isoformat()
    for url in PAGES:
        try:
            parser=Links(); parser.feed(fetcher(url))
            links=sorted({(urljoin(url,href),title) for href,title in parser.links if relevant(urljoin(url,href))})
            digest=hashlib.sha256(json.dumps(links,ensure_ascii=False).encode()).hexdigest()
            old=oldchecks.get(url,{})
            checks.append(dict(url=url,status='ok',last_successful_check=now,link_index_hash=digest,link_index_changed=bool(old.get('link_index_hash') and old['link_index_hash']!=digest)))
            for target,title in links:
                entries[target]=dict(title=title or urlsplit(target).path.rsplit('/',1)[-1],url=target,category='Discovered resource link',license='External link only; no republication permission inferred.',note='Automatically indexed from a publisher page; applicability to June 2027 requires review.',status='Listed on publisher page; target not separately checked',discovered_from=url,last_seen=now)
        except Exception as exc:
            old=oldchecks.get(url,{})
            checks.append(dict(url=url,status='error',error=type(exc).__name__,last_successful_check=old.get('last_successful_check'),link_index_hash=old.get('link_index_hash')))
    result=dict(checked_at=now,resources=list(entries.values()),checks=checks,note='Metadata-only monitor. Scheduled checks may fail; inspect per-source status. No automatic technical validation or full question ingestion.')
    tmp=path.with_suffix('.tmp');tmp.write_text(json.dumps(result,ensure_ascii=False,indent=2));tmp.replace(path)
    return result

if __name__=='__main__':
    result=refresh()
    print(json.dumps({'resources':len(result['resources']),'checks':[{k:c.get(k) for k in ['url','status']} for c in result['checks']]},indent=2))
