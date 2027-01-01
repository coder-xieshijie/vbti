"""用浏览器渲染 18 秒竖屏动画。默认输出到 dist/，保留随附样片。"""
import argparse
import base64
import json
import os
from pathlib import Path
import subprocess
import tempfile

from playwright.sync_api import sync_playwright
from chatter import soundtrack

folder = Path(__file__).resolve().parent
root = folder.parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('output', nargs='?', type=Path, default=root/'dist/action.mp4')
parser.add_argument('--proof', action='store_true', help='仅导出五张关键帧，output 填目录')
args = parser.parse_args()
fps, seconds = 30, 18
with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME_PATH') or None)
    page = browser.new_page(viewport={'width':390,'height':844})
    page.goto((root/'index.html').as_uri())
    for script in ('trailer.js','action.js'):
        page.add_script_tag(path=str(folder/script))
    page.evaluate('lines=>window.voices=lines', json.loads((folder/'lines.json').read_text()))
    page.evaluate('prepareTrailer()')
    def frame(t):
        return base64.b64decode(page.evaluate('t=>drawFilm(t)',t))
    if args.proof:
        args.output.mkdir(parents=True,exist_ok=True)
        for i,t in enumerate((1.26,5.5,8.24,14.23,16.5)):
            (args.output/f'still{i}.jpg').write_bytes(frame(t))
    else:
        args.output.parent.mkdir(parents=True,exist_ok=True)
        wav=Path(tmp)/'mix.wav'
        soundtrack(wav)
        cmd=['ffmpeg','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg',
             '-r',str(fps),'-i','-','-i',str(wav),'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
             '-c:v','libx264','-preset','veryfast','-crf','16','-colorspace','bt709','-color_trc','bt709',
             '-color_primaries','bt709','-c:a','aac','-b:a','160k','-movflags','+faststart',str(args.output)]
        with subprocess.Popen(cmd,stdin=subprocess.PIPE) as enc:
            for i in range(fps*seconds):
                enc.stdin.write(frame(i/fps))
            enc.stdin.close()
            if enc.wait():
                raise RuntimeError('FFmpeg 编码失败')
    browser.close()
