#!/usr/bin/env python3
"""用独立 Chrome 进程验收正式单文件。传入 HTML 路径可检查导出的副本。"""
import base64
import os
import concurrent.futures
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
URL = (Path(sys.argv[1]).resolve() if len(sys.argv)>1 else ROOT/'index.html').as_uri()
CHROME = Path('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
DIRECT = 'GOOD CLAW KING BOSS DOC PELI BOSS CTRL STAR CTRL'
TIE = 'GOOD CLAW KING BOSS DOC KNOW BOSS CTRL STAR CTRL'
THIN = 'KING CLAW WALL BOSS DOC HHHH ART SEW STAR FISH'

def check(width):
    mobile=width<900
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROME_PATH') or (str(CHROME) if CHROME.exists() else None))
        p=b.new_page(viewport={'width':width,'height':844 if mobile else (768 if width==1366 else 720)},is_mobile=mobile,has_touch=mobile)
        p.set_default_timeout(4200)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('request',lambda r:errors.append('unexpected network') if r.url.startswith('http') else None)
        click=p.click
        def slim():
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
            assert not errors, errors
        def phase(name):
            p.wait_for_selector(f'#view-quiz.active[data-phase="{name}"]')
            slim()
        def select(k):
            click(f'[data-val="{k}"]')
        def group(n):
            click(f'[data-group="{n}"]')
            assert 1<=p.locator('.opt-btn').count()<=4
            slim()
        def result(k):
            p.wait_for_selector('#view-result.active')
            assert p.inner_text('#res-code')==k
            wide=p.viewport_size["width"]>=900
            if wide:
                assert p.is_visible('#result-maker')==brand
                p.wait_for_function('document.documentElement.scrollHeight<=innerHeight')
            assert p.is_visible('#code-qr')==bool(k and wide and brand)
            slim()
        def answer(seq,start=0):
            for i,k in enumerate(seq.split()[start:],start):
                phase('base')
                expect(p.locator('#quiz-step-num')).to_have_text(f'{i+1:02} / 10')
                select(k)
        p.goto(URL+('' if width==390 else '?fast=1'))
        brand=p.evaluate("showMiniMax")
        slim()
        assert p.is_visible('#home-maker')==brand
        assert p.get_attribute('#home-maker','href').endswith('utm_medium=home')
        click('#btn-start')
        expect(p.locator('#quiz-question-text')).to_contain_text('先别辞职')
        select('GOOD')
        p.wait_for_function('state.qIndex===1')
        click('#btn-quit-quiz')
        p.reload()
        click('#btn-resume')
        expect(p.locator('#quiz-question-text')).to_contain_text('40 分钟后恢复')
        click('#btn-prev-q')
        expect(p.locator('[data-val=GOOD]')).to_have_attribute('aria-pressed','true')
        answer(DIRECT)
        phase('pick')
        assert p.locator('#quiz-groups button').count()==4
        assert p.locator('.opt-btn').count()==0
        group(0)
        select('ATMR')
        click('#btn-quit-quiz')
        p.reload()
        click('#btn-resume')
        phase('pick')
        assert p.locator('.opt-btn.selected').count()==1
        click('#btn-next')
        result('CTRL')
        assert '大冤种' in p.inner_text('#res-extra')
        assert p.locator('#why-list .proof').count()==4
        assert p.get_attribute('#code-link','href')=='https://agent.minimax.cn/?utm_source=vbti&utm_medium=result'
        assert p.is_visible('#code-link')==brand
        click('#btn-copy')
        p.wait_for_function("document.querySelector('#copy-status').textContent.length>0")
        click('#answers summary')
        assert p.locator('#answers .proof').count()==5
        if not mobile:
            assert p.locator('#reading-content .proof').count()==5
            p.keyboard.press('Escape')
        click('#story summary')
        assert p.is_visible('#res-belike' if mobile else '#reading-content .belike-list')
        if not mobile:click('[data-close-modal=modal-reading]')
        click('[data-extra=""]')
        assert not p.is_visible('#res-extra')
        click('[data-extra=ATMR]')
        click('#btn-make-poster')
        p.wait_for_selector('#btn-download-poster:enabled')
        assert p.get_attribute('.ratio-tab.active','data-poster-ratio')==('9:16' if mobile else '16:9')
        for ratio in ['9:16','16:9']:
            click(f'[data-poster-ratio="{ratio}"]')
            p.wait_for_selector('#btn-download-poster:enabled')
            img=p.locator('#poster-preview-img')
            assert img.evaluate('i=>[i.naturalWidth,i.naturalHeight]')==([1080,1920] if ratio=='9:16' else [1920,1080])
            with p.expect_download() as transfer:
                click('#btn-download-poster')
            assert transfer.value.path().read_bytes()==base64.b64decode(img.get_attribute('src').split(',')[1])
        click('[data-close-modal=modal-poster]')
        if width==1366:
            for n,ratio in [(390,'9:16'),(1366,'16:9')]:
                p.set_viewport_size({'width':n,'height':844})
                result('CTRL')
                click('#btn-make-poster')
                p.wait_for_selector('#btn-download-poster:enabled')
                assert p.get_attribute('.ratio-tab.active','data-poster-ratio')==ratio
                click('[data-close-modal=modal-poster]')
        click('#quick-dex')
        assert p.locator('.dex-card').count()==27
        click('#btn-filter-collected')
        assert p.locator('.dex-card').count()==2
        click('#btn-filter-collected')
        click('[data-code=HHHH]')
        click('#btn-load-this-report')
        result('HHHH')
        click('#btn-restore')
        result('CTRL')
        assert p.evaluate('state.unlocked.size')==2
        p.evaluate('window.__FAST_TEST=true')
        click('#btn-retry')
        answer(TIE)
        phase('confirm')
        assert p.locator('.opt-btn').count()==2
        select('BOSS')
        phase('pick')
        for i,k in enumerate(['MALO','SKILL','RMRF'],1):
            group(i)
            select(k)
        assert '3 条' in p.inner_text('#btn-next')
        click('#btn-next')
        result('BOSS')
        assert '莽夫' in p.inner_text('#res-extra') and p.is_visible('#res-psa')
        if not mobile:
            click('#res-psa button')
            assert 'git commit' in p.inner_text('#reading-content')
            p.keyboard.press('Escape')
            click('#all-events')
            assert p.locator('#reading-content .proof').count()==3
            p.keyboard.press('Escape')
        click('[data-extra=MALO]')
        assert p.inner_text('.quip strong')=='老板给我加活。'
        click('#btn-edit')
        phase('confirm')
        click('#btn-prev-q')
        select('CTRL')
        phase('confirm')
        select('CTRL')
        phase('pick')
        for i,k in enumerate(['MALO','SKILL','RMRF'],1):
            group(i)
            assert p.locator('.opt-btn.selected').count()==1
            select(k)
        click('#btn-next')
        result('CTRL')
        assert not p.is_visible('#res-extra')
        click('#btn-retry')
        answer(THIN)
        phase('confirm')
        candidates=[]
        for idx in range(p.locator('#quiz-groups button').count()):
            group(idx)
            candidates.extend(p.locator('.opt-btn').evaluate_all('els=>els.map(e=>e.dataset.val)'))
        assert sorted(candidates)==sorted(THIN.split())
        group(1)
        select('HHHH')
        phase('pick')
        group(3)
        select('RMRF')
        select('RMRF')
        click('#btn-next')
        result('HHHH')
        assert not p.is_visible('#res-extra')
        click('#btn-retry')
        for _ in range(10):click('#btn-skip')
        phase('pick')
        click('#btn-next')
        result('')
        assert not p.is_visible('#btn-make-poster')
        click('#btn-edit')
        phase('base')
        p.keyboard.press('a')
        p.wait_for_function('state.qIndex===1')
        slim()
        b.close()
        print(width,'OK',flush=True)

if __name__=='__main__':
    with concurrent.futures.ThreadPoolExecutor(3) as ex:
        list(ex.map(check,[320,390,1366,430,768,1024]))
