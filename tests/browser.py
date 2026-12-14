"""Production checks using an existing Python Playwright and Chrome installation."""
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

URL = "http://127.0.0.1:3187/motion-lab"
OUT = Path(tempfile.mkdtemp(prefix="orbit-"))
errors = []


def wait_for(page, expr, arg=None, timeout=10000):
    deadline = time.monotonic() + timeout / 1000
    while time.monotonic() < deadline:
        if page.evaluate(expr, arg) if arg is not None else page.evaluate(expr):
            return
        page.wait_for_timeout(40)
    raise TimeoutError(f"Condition timed out under CSP: {expr}")


def open_lab(browser, width, height, rate=1):
    page = browser.new_page(viewport=dict(width=width, height=height),
                            has_touch=width < 768, is_mobile=width < 768,
                            device_scale_factor=1.5)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error"
            else print(msg.text[:120]) if msg.type == "warning" else None)
    session = page.context.new_cdp_session(page)
    session.send("Emulation.setCPUThrottlingRate", {"rate": rate})
    session.send("Performance.enable")
    page.add_init_script("""window.cls=window.lcp=window.draws=0;
      new PerformanceObserver(l=>l.getEntries().forEach(e=>{
        if(!e.hadRecentInput) cls+=e.value
      })).observe({type:'layout-shift',buffered:true});
      new PerformanceObserver(l=>lcp=l.getEntries().at(-1).startTime)
        .observe({type:'largest-contentful-paint',buffered:true});
      if(window.WebGL2RenderingContext) for(const k of ['drawElements','drawArrays']){
        const p=WebGL2RenderingContext.prototype, original=p[k];
        p[k]=function(...args){draws++;return original.apply(this,args)}
      }""")
    page.goto(URL)
    return page, session


def benchmark(browser, width, height, rate):
    page, session = open_lab(browser, width, height, rate)
    wait_for(page, "draws>0")
    page.wait_for_timeout(2600 if URL.endswith("/") else 1300)

    def metrics():
        return {m["name"]: m["value"] for m in session.send("Performance.getMetrics")["metrics"]}

    start = metrics()
    data = page.evaluate("""async()=>{
      const gl=document.querySelector('canvas').getContext('webgl2');
      const renderer=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
      let t=[], frame=()=>new Promise(requestAnimationFrame);
      let last=await frame(), d=draws;
      do {const now=await frame();t.push(now-last);last=now} while(t.reduce((a,b)=>a+b)<2500);
      const n=t.length, avg=t.reduce((a,b)=>a+b)/n;
      const js=performance.getEntriesByType('resource').filter(e=>e.name.includes('.js')).reduce((a,e)=>a+e.encodedBodySize,0);
      return {renderer,n,avg,p95:t.sort((a,b)=>a-b)[Math.floor(.95*n)],over25:t.filter(x=>x>25).length,
        calls:(draws-d)/n,lcp,cls,js}
    }""")
    end = metrics()
    data["busy"] = (end["TaskDuration"]-start["TaskDuration"])/(end["Timestamp"]-start["Timestamp"])
    data["heapMB"] = end["JSHeapUsedSize"]/1e6
    data["mp4"] = page.evaluate("performance.getEntriesByType('resource').filter(e=>e.name.includes('.mp4')).length")
    if URL.endswith("/motion-lab"):
        data["dialogMs"] = page.evaluate("""async()=>{
          const t=performance.now();
          document.querySelector('nav button').click();
          while(!document.querySelector('[role=dialog]')) await new Promise(requestAnimationFrame);
          return performance.now()-t
        }""")
    print(width, rate, data, flush=True)
    page.close()


def run(p):
    global URL
    if "--canalix" in sys.argv:
        from canalix import run as check_canalix
        print(OUT)
        check_canalix(p, URL.removesuffix("/motion-lab"), OUT)
        return
    browser = p.chromium.launch(channel="chrome")
    print(browser.version, OUT)
    if "--portfolio" in sys.argv:
        from portfolio import run_portfolio
        run_portfolio(browser, URL.removesuffix("/motion-lab"), OUT)
        browser.close()
        return
    if "--home-bench" in sys.argv:
        URL = URL.removesuffix("motion-lab")
    if "--bench" in sys.argv or "--home-bench" in sys.argv:
        for w, h in [(1440, 900), (390, 844)]:
            for rate in [1, 4]:
                benchmark(browser, w, h, rate)
    if "--home-bench" in sys.argv:
        browser.close()
        assert not errors, errors
        return
    smoke(browser)
    browser.close()
    disabled = p.chromium.launch(channel="chrome", args=["--disable-webgl"])
    page, _ = open_lab(disabled, 390, 844)
    expect(page.locator("canvas")).to_have_count(0)
    node = page.get_by_role("button", name="Open DevSim AI")
    node.press("Enter")
    expect(page.locator("h2")).to_have_text("DevSim AI")
    page.keyboard.press("Escape")
    expect(node).to_be_focused()
    page.screenshot(path=OUT / "fallback.png", scale="css")
    disabled.close()
    assert not errors, errors
    print("Smoke checks passed")


def smoke(browser):
    page, _ = open_lab(browser, 1440, 900)
    page.set_default_timeout(10000)
    wait_for(page, "draws>0")
    nav = page.locator("nav button")
    expect(nav).to_have_count(6)
    labels = page.locator(".projected-node-label")

    def positions():
        return labels.evaluate_all("els=>els.map(e=>e.style.transform)")

    before = positions()
    page.wait_for_timeout(300)
    page.keyboard.press("Tab")
    expect(page.locator("a.skip-link")).to_be_focused()
    page.keyboard.press("Tab")
    page.keyboard.press("Space")
    page.keyboard.press("1")
    expect(page.get_by_role("dialog")).to_have_count(0)
    page.keyboard.press("Space")
    assert all(a != b for a, b in zip(before, positions()))
    for w, h in [(1920, 1080), (1440, 900), (768, 1024), (390, 844)]:
        page.set_viewport_size(dict(width=w, height=h))
        page.wait_for_timeout(1300)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.screenshot(path=OUT / f"{w}.png", scale="css")
        print(w, page.locator("button:visible").evaluate_all(
            "els=>Math.min(...els.map(e=>Math.min(e.offsetWidth,e.offsetHeight)))"))
        nav.nth(1).click()
        close = page.locator(".preview-close-btn")
        expect(close).to_be_focused()
        page.wait_for_timeout(550)
        page.screenshot(path=OUT / f"preview{w}.png", scale="css")
        step = page.locator(".preview-step-btn").last
        step.click()
        expect(step).to_be_focused()
        expect(page.locator("h2")).to_have_text("StudentOps AI")
        page.keyboard.press("Escape")
        expect(nav.nth(1)).to_be_focused()
        if w == 390:
            page.keyboard.press("Enter")
            expect(close).to_be_focused()
            page.keyboard.press("Shift+Tab")
            expect(nav.last).to_be_focused()
            expect(page.get_by_role("dialog")).to_have_count(0)

    page.set_viewport_size(dict(width=1440, height=900))
    variations = page.locator(".variation-btn")
    for idx in (1, 2, 0, 2):
        variations.nth(idx).click()
        expect(variations.nth(idx)).to_have_attribute("aria-pressed", "true")
    page.get_by_text("Replay intro").click()
    page.wait_for_timeout(250)
    expect(labels.first).to_be_hidden()
    for i in range(1, 7):
        page.keyboard.press(str(i))
        expect(nav.nth(i-1)).to_have_attribute("aria-current", "page")
    for key in ("r", "0"):
        page.keyboard.press(key)
        expect(page.get_by_role("dialog")).to_have_count(0)
        if key == "r":
            page.keyboard.press("2")

    page.get_by_text("Reduce motion", exact=True).click()
    expect(page.get_by_text("Motion reduced")).to_have_attribute("aria-pressed", "true")
    page.get_by_text("Motion reduced").click()
    page.emulate_media(reduced_motion="reduce")
    expect(page.get_by_text("Motion reduced")).to_be_disabled()
    page.wait_for_timeout(300)
    before = positions()
    page.wait_for_timeout(300)
    assert before == positions()
    # Hit the first node using its projected anchor, allowing for label offset.
    x, y = labels.first.evaluate("""el=>{
      const m=el.style.transform.match(/translate3d\\(([-.0-9]+)px, ([-.0-9]+)px/);
      return [+m[1]+(el.style.transform.includes('-100%')?18:-18),+m[2]]
    }""")
    page.mouse.click(x, y)
    expect(page.locator("h2")).to_have_text("PetroNarm AI")
    page.keyboard.press("Escape")
    page.mouse.move(720, 450)
    wait_for(page, "document.body.style.cursor==='pointer'")
    page.mouse.click(720, 450)
    page.emulate_media(reduced_motion="no-preference")
    page.evaluate("""()=>{
      window.originalCanvas=document.querySelector('canvas');
      window.ext=originalCanvas.getContext('webgl2').getExtension('WEBGL_lose_context');
      ext.loseContext()
    }""")
    fallback = page.locator("svg[role=group]")
    expect(fallback).to_be_visible()
    page.wait_for_timeout(300)
    page.evaluate("ext.restoreContext()")
    expect(fallback).to_have_count(0)
    assert page.evaluate("originalCanvas===document.querySelector('canvas')")
    wait_for(page, "previous=>draws>previous+100", arg=page.evaluate("draws"))
    page.close()


if __name__ == "__main__":
    if "--dev" in sys.argv:
        URL = "http://localhost:3000/motion-lab"
        with sync_playwright() as playwright:
            run(playwright)
    else:
        server = subprocess.Popen(["node", "node_modules/next/dist/bin/next", "start",
                                   "-H", "127.0.0.1", "-p", "3187"])
        try:
            for _ in range(50):
                if server.poll() is not None:
                    raise RuntimeError("Next.js exited during startup")
                try:
                    urllib.request.urlopen(URL, timeout=2).close()
                    break
                except OSError:
                    time.sleep(.2)
            else:
                raise TimeoutError(URL)
            with sync_playwright() as playwright:
                run(playwright)
        finally:
            server.terminate()
            server.wait(timeout=15)
