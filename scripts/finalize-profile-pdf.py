"""Optimize the generated portfolio PDF and make local resource links public.

Usage: python scripts/finalize-profile-pdf.py input.pdf output.pdf
This only changes embedded PDF images; original website artwork is preserved.
"""
import sys
from datetime import datetime, timezone, timedelta
from pathlib import Path
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject, TextStringObject

source, destination = map(Path, sys.argv[1:3])
writer = PdfWriter()
writer.clone_document_from_reader(PdfReader(source))
processed = set()
for page in writer.pages:
    for item in page.images:
        reference = item.indirect_reference
        key = (reference.idnum, reference.generation) if reference else item.name
        if key in processed:
            continue
        processed.add(key)
        bitmap = item.image
        # Keep small transparent process illustrations lossless. Downsample only
        # large embedded images to a readable print resolution, not site assets.
        if bitmap.width > 1600 or bitmap.height > 1600:
            bitmap.thumbnail((1600, 1600))
        if bitmap.mode in ('RGBA', 'LA'):
            continue
        item.replace(bitmap.convert('RGB'), quality=85, optimize=True)
    for reference in page.get('/Annots', []):
        annotation = reference.get_object()
        action = annotation.get('/A')
        if action and action.get('/URI'):
            uri = str(action['/URI'])
            if uri.startswith('http://127.0.0.1:4188/'):
                action[NameObject('/URI')] = TextStringObject(uri.replace(
                    'http://127.0.0.1:4188/', 'https://eight-tau-19.vercel.app/', 1))
generated_at = datetime.now(timezone(timedelta(hours=9))).strftime('%Y.%m.%d')
writer.add_metadata({'/Title': '이은규 - UX/UI 프로필 포트폴리오', '/Author': '이은규', '/Subject': f'프로필 사이트 A4 인쇄용 요약본 / {generated_at}'})
destination.parent.mkdir(parents=True, exist_ok=True)
writer.write(destination)
result = PdfReader(destination)
assert len(result.pages) == 17, 'Unexpected pagination; inspect the rendered PDF.'
uris = [str(a.get_object().get('/A', {}).get('/URI', '')) for page in result.pages for a in page.get('/Annots', [])]
assert not any('127.0.0.1' in uri for uri in uris), 'Local URL left in PDF'
print(f'PASS: {len(result.pages)} A4 pages, {len(uris)} links, {destination.stat().st_size:,} bytes')
