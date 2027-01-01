"""将动画和测试打成一份可离线使用的 HTML。"""
import argparse
import base64
from pathlib import Path

folder = Path(__file__).resolve().parent
root = folder.parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('output', nargs='?', type=Path, default=root/'dist/play.html')
parser.add_argument('--video', type=Path, default=folder/'action.mp4')
args = parser.parse_args()
quiz = (root/'index.html').read_text(encoding='utf-8')
intro = (folder/'trailer.html').read_text(encoding='utf-8').split('<!-- 开场 -->')[1].split('<!-- 正片结束 -->')[0]
src = base64.b64encode(args.video.read_bytes()).decode()
intro = intro.replace('src="action.mp4"',f'src="data:video/mp4;base64,{src}"')
args.output.parent.mkdir(exist_ok=True, parents=True)
args.output.write_text(quiz.replace('</body>',intro+'\n</body>'), encoding='utf-8')
