"""为分享海报生成二维码点阵。只在配置了测试地址时使用。"""
import json
import sys
import qrcode

qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=4)
qr.add_data(sys.argv[1])
qr.make(fit=True)
rows = [''.join('1' if cell else '0' for cell in row) for row in qr.get_matrix()]
if len(rows) > 57:
    sys.exit('请使用更短的测试网址，以免海报缩小后难以扫码。')
print(json.dumps(rows))
