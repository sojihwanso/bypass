# 문제지 PDF에서 위첨자·아래첨자·밑줄을 다시 뽑아 bank.json의 문제·보기 글자에 반영한다.
#  - 위/아래첨자: 유니코드(² ₂ 등)로 제자리에 넣고, 줄 끝 등으로 밀려나 있던 같은 숫자는 뺀다.
#  - 밑줄: <u>…</u> 로 감싼다(사이트는 이 표시만 살려서 그린다). 빈칸(공백에만 그은 밑줄)은 건드리지 않는다.
#  - 첨자·밑줄 외의 차이가 있으면 자동 반영하지 않고 검토 목록에 남긴다.
# 사용: python3 fix_supul.py <PDF 폴더(재귀)> <bank.json> <보고서.json> [--write]
import sys, os, re, glob, json, difflib, unicodedata
import pymupdf

SUP = dict(zip('0123456789+-−–=()ni', '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁻⁻⁼⁽⁾ⁿⁱ'))
SUB = dict(zip('0123456789+-−–=()aeoxhklmnpst', '₀₁₂₃₄₅₆₇₈₉₊₋₋₋₌₍₎ₐₑₒₓₕₖₗₘₙₚₛₜ'))
SUPSET = set(SUP.values()) | set(SUB.values())
MARK = '㉮㉯㉴㉵'

def page_rows(p):
    W = p.rect.width
    segs = []
    for d in p.get_drawings():
        for it in d['items']:
            if it[0] != 'l': continue
            a, b = it[1], it[2]
            if abs(a.y - b.y) > 0.6: continue
            L = abs(b.x - a.x)
            if L < 3 or L > W * 0.45: continue
            segs.append((min(a.x, b.x), max(a.x, b.x), (a.y + b.y) / 2))
        r = d['rect']
        if d.get('fill') is not None and r.height < 1.2 and 3 < r.width < W * 0.45:
            segs.append((r.x0, r.x1, (r.y0 + r.y1) / 2))
    chars = []
    for b in p.get_text('rawdict')['blocks']:
        for l in b.get('lines', []):
            for s in l['spans']:
                for c in s['chars']:
                    x0, y0, x1, y1 = c['bbox']
                    chars.append({'c': c['c'], 'x0': x0, 'x1': x1, 'y0': y0, 'y1': y1, 'bl': c['origin'][1], 'sz': s['size']})
    if not chars: return [], 0
    sizes = sorted(c['sz'] for c in chars if c['c'].strip())
    body = sizes[len(sizes) // 2] if sizes else 10
    out = []
    for x0, x1 in ((0, W / 2), (W / 2, W)):
        cc = [c for c in chars if x0 <= (c['x0'] + c['x1']) / 2 < x1]
        big = [c for c in cc if c['sz'] >= body * 0.8 and c['c'].strip()]
        small = [c for c in cc if c['sz'] < body * 0.8 and c['c'].strip()]
        spaces = [c for c in cc if not c['c'].strip()]
        rows = []
        for c in sorted(big, key=lambda c: c['bl']):
            if rows and abs(rows[-1]['bl'] - c['bl']) < 2: rows[-1]['c'].append(c)
            else: rows.append({'bl': c['bl'], 'c': [c], 'sz': c['sz']})
        for c in small:
            best = None
            for r in rows:
                top = r['bl'] - r['sz']
                if top - 2 <= (c['y0'] + c['y1']) / 2 <= r['bl'] + r['sz'] * 0.45:
                    dd = abs((c['y0'] + c['y1']) / 2 - (r['bl'] - r['sz'] * 0.35))
                    if best is None or dd < best[0]: best = (dd, r)
            if best is None:
                rows.append({'bl': c['bl'], 'c': [c], 'sz': c['sz']}); continue
            r = best[1]
            c['k'] = 'sup' if c['bl'] < r['bl'] - r['sz'] * 0.15 else ('sub' if c['bl'] > r['bl'] + 0.5 else 'n')
            r['c'].append(c)
        for c in spaces:
            near = min(rows, key=lambda r: abs(r['bl'] - c['bl']), default=None)
            if near is not None and abs(near['bl'] - c['bl']) < near['sz']:
                c['k'] = 'n'; near['c'].append(c)
        rows.sort(key=lambda r: r['bl'])
        for r in rows:
            cs = sorted(r['c'], key=lambda c: c['x0'])
            toks = []
            for c in cs:
                k = c.get('k', 'n')
                u = any(sx0 - 1 <= (c['x0'] + c['x1']) / 2 <= sx1 + 1 and r['bl'] - 1 <= sy <= r['bl'] + 4 for sx0, sx1, sy in segs)
                ch = c['c']
                if not ch.strip(): ch = ' '
                elif k == 'sup': ch = SUP.get(ch, '\x01' + ch)
                elif k == 'sub': ch = SUB.get(ch, '\x02' + ch)
                toks.append((ch, u, cs[0]['x0']))
            out.append({'x0': cs[0]['x0'], 'col': x0, 'toks': toks})
    return out, body

def questions(pdf):
    doc = pymupdf.open(pdf)
    allrows = []
    for p in doc:
        rows, _ = page_rows(p)
        allrows += rows
    qs = []; cur = None
    for r in allrows:
        txt = ''.join(t[0] for t in r['toks'])
        if '-' in txt and re.fullmatch(r'[\s\-–]*\d{0,3}[\s\-–]*', txt): continue  # 쪽 번호 "- 10 -"
        m = re.match(r'\s*(\d{1,2})\s*\.\s*', txt)
        nxt = cur['n'] + 1 if cur else 1
        if m and (not re.match(r'\s*\d{1,2}\s*\.\s*\d', txt) or (int(m.group(1)) == nxt or (int(m.group(1)) == 1 and (cur is None or cur['n'] >= 20)))):
            cur = {'n': int(m.group(1)), 'parts': [[]]}; qs.append(cur)
            r = dict(r); r['toks'] = r['toks'][m.end():]
        if cur is None: continue
        for t in r['toks']:
            if t[0] in MARK: cur['parts'].append([]); continue
            cur['parts'][-1].append(t[:2])
        cur['parts'][-1].append((' ', False))
    return qs

def key(s):
    s = re.sub(r'</?u>', '', s)
    return re.sub(r'[^0-9A-Za-z가-힣]', '', ''.join(ch for ch in s if ch not in SUPSET)).replace('보기', '')

def keyn(s):
    return re.sub(r'\d', '', key(s))

def has_mark(toks):
    return any(c in SUPSET or c.startswith(('\x01', '\x02')) for c, _ in toks) or \
        any(u for c, u in toks if c.strip())

def align(bank, toks, allow_ul=True, qsup=frozenset()):
    """bank 문자열에 PDF toks(첨자·밑줄 정보)를 입힌다. 첨자 넣기·떠돌이 숫자 빼기 외 차이면 None."""
    raw = re.sub(r'</?u>', '', bank)
    A = [(i, ch) for i, ch in enumerate(raw) if not ch.isspace()]
    B = [(c, u and allow_ul) for c, u in toks if c.strip()]
    a = ''.join(ch for _, ch in A); b = ''.join(c[-1] if c.startswith(('\x01', '\x02')) else c for c, _ in B)
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    ins = {}; dele = set(); ul = {}; notes = []; tail = set()
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == 'equal':
            for k in range(i2 - i1):
                ul[A[i1 + k][0]] = B[j1 + k][1]
            continue
        bseg = B[j1:j2]; aseg = a[i1:i2]
        if op == 'delete' and i2 == len(A) and re.fullmatch(r'[0-9\-–]+', aseg):  # 끝에 붙은 쪽 번호 조각
            tail.update(A[k][0] for k in range(i1, i2)); continue
        if any(c.startswith(('\x01', '\x02')) for c, _ in bseg): return None, 'unmapped-sup'
        if not all(c in SUPSET for c, _ in bseg): return None, f'diff {op} {aseg!r}->{b[j1:j2]!r}'
        if aseg and not re.fullmatch(r'[0-9]+', aseg): return None, f'diff {op} {aseg!r}->{b[j1:j2]!r}'
        pos = A[i1 - 1][0] + 1 if i1 > 0 else (A[0][0] if A else 0)
        if op in ('insert', 'replace'):
            ins.setdefault(pos, []).extend(c for c, _ in bseg)
        if op in ('delete', 'replace'):
            dele.update(A[k][0] for k in range(i1, i2)); notes.append(aseg)
    # 지운 숫자 = 넣은 첨자 숫자여야 함(줄 끝으로 밀려난 것). 아니면 검토로.
    insd = sorted(unicodedata.digit(c, -1) for v in ins.values() for c in v if unicodedata.digit(c, -1) >= 0)
    deld = sorted(int(raw[i]) for i in dele)
    for d in deld:
        if d not in qsup: return None, f'stray-digit-not-sup {deld}'
    out = []; inu = False
    for i, ch in enumerate(raw + '\0'):
        if i in ins:
            if inu: out.append('</u>'); inu = False
            out.extend(ins[i])
        if ch == '\0': break
        if i in dele or i in tail: continue
        u = ul.get(i, inu if ch.isspace() else False)
        if u and not inu: out.append('<u>'); inu = True
        elif not u and inu: out.append('</u>'); inu = False
        out.append(ch)
    if inu: out.append('</u>')
    s = ''.join(out)
    s = re.sub(r'(\s+)</u>', r'</u>\1', s)
    s = re.sub(r'<u>(\s+)', r'\1<u>', s)
    s = re.sub(r'</u>([' + ''.join(SUPSET) + r']+)<u>', r'\1', s)
    s = re.sub(r'<u>(["\'“‘]+)', r'\1<u>', s)
    s = re.sub(r'(["\'”’]+)</u>', r'</u>\1', s)
    s = re.sub(r'<u></u>', '', s)
    if tail: s = s.rstrip()
    if dele: s = re.sub(r'  +', ' ', s).strip() if bank == bank.strip() else s
    return s, None

def main():
    root, bankp, repp = sys.argv[1:4]; write = '--write' in sys.argv
    bank = json.load(open(bankp))
    idx = {}
    for bid, v in bank.items():
        if 'q' in v: idx.setdefault(keyn(v['q']), []).append(bid)
    refs = {}
    exams = json.load(open(os.path.join(os.path.dirname(bankp), 'exams.json')))
    for ex in exams:
        for qq in ex['qs']:
            n, bid = qq[0], qq[1]
            refs.setdefault(bid, {})[(ex['y'], ex['g'], ex['p'], n)] = qq[3] if len(qq) > 3 else [0, 1, 2, 3]
    pdfs = [f for f in glob.glob(root + '/**/*.pdf', recursive=True) if '답안' not in f and 'answer' not in f and '면접' not in f]
    mids = set(); seen = {}; review = []; stats = {'pdf': len(pdfs), 'pq': 0, 'matched': 0}
    for f in sorted(pdfs):
        b = os.path.basename(f); d = os.path.basename(os.path.dirname(f))
        m = re.match(r'(\d{4})_\d{5}(\d)', b if d == 'eng' else d)
        if not m: continue
        meta = (int(m.group(1)), int(m.group(2)), 'e' if d == 'eng' or '기관' in b else ('m' if '상선' in b else 'f'))
        try: qs = questions(f)
        except Exception as e: review.append({'pdf': f, 'err': str(e)}); continue
        for q in qs:
            stats['pq'] += 1
            parts = q['parts']
            if len(parts) != 5: continue
            stem = parts[0]
            k = keyn(''.join(c for c, _ in stem))
            ids = idx.get(k)
            if not ids: continue
            for bid in ids:
                ordr = refs.get(bid, {}).get(meta + (q['n'],))
                if ordr is None: continue
                v = bank[bid]
                if [keyn(v['o'][j]) for j in ordr] != [keyn(''.join(c for c, _ in p)) for p in parts[1:]]: continue
                inv = {j: i for i, j in enumerate(ordr)}
                stats['matched'] += 1; mids.add(bid)
                qsup = {unicodedata.digit(c) for p in parts for c, _ in p if c in SUPSET and unicodedata.digit(c, -1) >= 0}
                for fi, (field, toks) in enumerate([('q', stem)] + [('o%d' % j, parts[1 + inv[j]]) for j in range(4)]):
                    cur = v['q'] if field == 'q' else v['o'][int(field[1])]
                    ulok = field == 'q' and bool(re.search(r'밑줄|underline', v['q'], re.I))
                    if not ulok and not any(c in SUPSET or c.startswith(('\x01', '\x02')) for c, _ in toks) and not re.search(r'\d', cur) and not cur.rstrip().endswith('-'): continue
                    new, why = align(cur, toks, ulok, qsup)
                    rec = {'id': bid, 'f': field, 'old': cur, 'pdf': os.path.relpath(f, root), 'n': q['n']}
                    if new is None:
                        if has_mark(toks) and (ulok or any(c in SUPSET for c, _ in toks)): rec['why'] = why; rec['pdftext'] = ''.join(c for c, _ in toks); review.append(rec)
                        continue
                    if new == cur: continue
                    prev = seen.get((bid, field))
                    if prev and prev['new'] != new:
                        prev.setdefault('conflict', []).append({'pdf': rec['pdf'], 'new': new}); continue
                    if prev: continue
                    rec['new'] = new; seen[(bid, field)] = rec
    changes = list(seen.values())
    stats['bank_text'] = sum(1 for v in bank.values() if 'q' in v); stats['bank_matched'] = len(mids); stats['unmatched'] = sorted(k for k, v in bank.items() if 'q' in v and k not in mids)
    json.dump({'stats': stats, 'changes': changes, 'review': review}, open(repp, 'w'), ensure_ascii=False, indent=1)
    print(stats, 'changes', len(changes), 'conflicts', sum(1 for c in changes if c.get('conflict')), 'review', len(review))
    if write:
        for c in changes:
            if c.get('conflict'): continue
            v = bank[c['id']]
            if c['f'] == 'q': v['q'] = c['new']
            else: v['o'][int(c['f'][1])] = c['new']
        json.dump(bank, open(bankp, 'w'), ensure_ascii=False, separators=(',', ':'))
        print('written', bankp)

if __name__ == '__main__':
    main()
