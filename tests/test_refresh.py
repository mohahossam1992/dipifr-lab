import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
spec=importlib.util.spec_from_file_location('refresh',Path(__file__).parents[1]/'refresh_sources.py')
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class RefreshTests(unittest.TestCase):
 def test_metadata_allowlist(self):
  with tempfile.TemporaryDirectory() as tmp:
   r=m.refresh(lambda url:'<a href="https://www.accaglobal.com/content/dam/dipifr-test.pdf">Test resource</a><a href="https://evil.example/dipifr.pdf">Bad</a>',Path(tmp))
   self.assertEqual(len(r['resources']),1)
   self.assertEqual(r['resources'][0]['title'],'Test resource')
 def test_error_retains_previous(self):
  with tempfile.TemporaryDirectory() as tmp:
   p=Path(tmp);(p/'sources.json').write_text(json.dumps({'resources':[{'url':'https://www.accaglobal.com/old.pdf','title':'Old'}]}))
   def fail(url):raise OSError('offline')
   r=m.refresh(fail,p)
   self.assertEqual(len(r['resources']),1)
   self.assertTrue(all(c['status']=='error' for c in r['checks']))
if __name__=='__main__':unittest.main()
