"""Update local topic metadata from the National Library of Medicine's public feed."""
from io import BytesIO
import json
from pathlib import Path
import re
from urllib.parse import urlsplit
from urllib.request import urlopen
import xml.etree.ElementTree as ET
from zipfile import ZipFile

INDEX = 'https://medlineplus.gov/xml.html'
ORIGIN = 'https://medlineplus.gov'
OUTPUT = Path(__file__).resolve().parents[1] / 'site' / 'international-topics.mjs'
PORTUGUESE = {
    'asthma.html': 'asma',
    'autismspectrumdisorder.html': 'autismo tea transtorno do espectro autista',
    'cerebralpalsy.html': 'paralisia cerebral',
    'cysticfibrosis.html': 'fibrose cística mucoviscidose',
    'depression.html': 'depressão saúde mental',
    'crohnsdisease.html': 'doença de crohn',
    'endometriosis.html': 'endometriose',
    'diabetestype2.html': 'diabetes tipo 2 dm2',
    'epilepsy.html': 'epilepsia',
    'hearingdisordersanddeafness.html': 'surdez deficiência auditiva perda auditiva',
    'highbloodpressure.html': 'hipertensão pressão alta',
    'lupus.html': 'lúpus les lúpus eritematoso sistêmico',
    'visionimpairmentandblindness.html': 'baixa visão deficiência visual',
    'ostomy.html': 'ileostomia colostomia estomia ostomia',
    'immunesystemanddisorders.html': 'imunidade imunodeficiência sistema imunológico',
    'strokerehabilitation.html': 'reabilitação depois de um avc acidente vascular cerebral derrame',
}


def read(url, limit):
    with urlopen(url, timeout=45) as response:
        if urlsplit(response.url).netloc != 'medlineplus.gov':
            raise ValueError('O catálogo redirecionou para outro domínio.')
        payload = response.read(limit + 1)
    if len(payload) > limit:
        raise ValueError('Catálogo maior que o esperado.')
    return payload


def topic_url(value):
    url = urlsplit(value)
    if url.scheme != 'https' or url.netloc != 'medlineplus.gov' or not url.path.endswith('.html'):
        raise ValueError('Endereço inesperado no catálogo.')
    return url.path


def main():
    page = read(INDEX, 1024 * 1024).decode()
    dates = re.findall(r'/xml/mplus_topics_compressed_(\d{4}-\d{2}-\d{2})\.zip', page)
    snapshot = max(dates)
    payload = read(f'{ORIGIN}/xml/mplus_topics_compressed_{snapshot}.zip', 12 * 1024 * 1024)
    with ZipFile(BytesIO(payload)) as archive:
        file, = (part for part in archive.infolist() if part.filename.endswith('.xml'))
        if file.file_size > 64 * 1024 * 1024:
            raise ValueError('XML descompactado maior que o esperado.')
        root = ET.fromstring(archive.read(file))

    topics = list(root.findall('health-topic'))
    if len(topics) < 1900 or len(topics) != int(root.get('total', len(topics))):
        raise ValueError('Catálogo incompleto.')
    by_id = {row.attrib['id']: row for row in topics}
    seen = set()
    rows = []
    for row in sorted(topics, key=lambda topic: topic.get('language') != 'English'):
        topic_id = row.attrib['id']
        if topic_id in seen:
            continue
        pair = row.find('language-mapped-topic')
        other = by_id.get(pair.attrib['id']) if pair is not None else None
        path = topic_url(row.attrib['url'])
        lang = {'English': 'en', 'Spanish': 'es'}[row.attrib['language']]
        alternatives = []
        if other is not None:
            other_lang = {'English': 'en', 'Spanish': 'es'}[other.attrib['language']]
            alternatives = [other.attrib['title'], topic_url(other.attrib['url']), other_lang]
            seen.add(other.attrib['id'])
        aliases = [child.text.strip() for topic in (row, other) if topic is not None
                   for child in topic.findall('also-called') if child.text and child.text.strip()]
        localized = PORTUGUESE.get(path.rsplit('/', 1)[-1], '')
        rows.append([row.attrib['title'], path, lang, *(
            alternatives or [None, None, None]
        ), ' '.join(filter(None, [localized, *dict.fromkeys(aliases)]))])
        seen.add(topic_id)
    if len(seen) != len(by_id):
        raise ValueError('O catálogo contém registros sem correspondência.')
    rows.sort(key=lambda row: row[0].casefold())
    output = f'// Fonte: MedlinePlus.gov (Biblioteca Nacional de Medicina dos EUA). Gerado por {Path(__file__).name}.\n'
    output += 'export const internationalCatalog = { date: ' + json.dumps(snapshot) + ', topics: [\n'
    output += ''.join('  ' + json.dumps(row, ensure_ascii=False, separators=(', ', ': ')) + ',\n' for row in rows)
    output += '] };\n'
    OUTPUT.write_text(output, encoding='utf-8')
    print(f'{len(rows)} temas, {len(seen)} registros por idioma, atualização {snapshot}.')


if __name__ == '__main__':
    main()
