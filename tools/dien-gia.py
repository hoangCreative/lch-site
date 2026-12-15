#!/usr/bin/env python3
"""Điền giá từ data/san-pham.json vào mọi trang, rồi kiểm.
Chỗ đánh dấu trong trang:  <!--g:bat-nhip.so-->15<!--/g-->
Chạy:  python3 tools/dien-gia.py          (điền rồi kiểm)
       python3 tools/dien-gia.py --kiem   (chỉ kiểm, không ghi)"""
import json, re, sys, glob, os
goc = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(goc)
DATA = json.load(open('data/san-pham.json'))
goi = DATA['goi']

def bang_gia():
    dong = []
    for k in DATA.get('bang_gia_dieu_khoan', []):
        g = goi[k]
        ten = f"<b>{g['ten']}</b>" + (', đang nhận đăng ký' if k == 'bat-nhip' else '')
        dong.append(f"          <tr><td>{ten}</td><td>{g['hinh_thuc']}</td><td>{g['gia_chu']}</td></tr>")
    return '<!--bang-gia-->\n' + '\n'.join(dong) + '\n          <!--/bang-gia-->'
BANG = re.compile(r'<!--bang-gia-->.*?<!--/bang-gia-->', re.S)
chi_kiem = '--kiem' in sys.argv
loi = 0
MAU = re.compile(r'<!--g:([a-z0-9-]+)\.([a-z_]+)-->(.*?)<!--/g-->', re.S)
for f in sorted(glob.glob('*.html') + glob.glob('*/*.html')):
    t = open(f).read()
    def thay(m):
        global loi
        id_, truong = m.group(1), m.group(2)
        if id_ not in goi or truong not in goi[id_]:
            print(f'LỖI {f}: không có {id_}.{truong} trong san-pham.json'); loi += 1
            return m.group(0)
        return f'<!--g:{id_}.{truong}-->{goi[id_][truong]}<!--/g-->'
    moi = MAU.sub(thay, t)
    moi = BANG.sub(lambda m: bang_gia(), moi)
    if moi != t:
        if chi_kiem: print(f'LỆCH {f}: giá trong trang khác san-pham.json'); loi += 1
        else: open(f, 'w').write(moi); print(f'điền {f}')
    if '—' in moi: print(f'LỖI {f}: có gạch dài'); loi += 1
    if 'nhap' in json.dumps([g['trang_thai'] for g in goi.values()]):
        pass
print('Xong, không lỗi.' if not loi else f'{loi} lỗi.'); sys.exit(1 if loi else 0)
