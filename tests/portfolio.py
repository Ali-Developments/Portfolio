"""Portfolio regressions. Run through python tests/browser.py --portfolio."""
import re
import time
from playwright.sync_api import expect


def wait_for(page, expr, timeout=10000):
    deadline = time.monotonic() + timeout / 1000
    while time.monotonic() < deadline:
        if page.evaluate(expr):
            return
        page.wait_for_timeout(40)
    raise TimeoutError(f"Condition timed out under CSP: {expr}")

ROUTES = ["/work/petronarm-ai", "/work/devsim-ai", "/work/studentops-ai",
          "/expertise", "/about", "/contact"]
FORBIDDEN = re.compile(r"pw[- ]adapt|drive\.google|tel:|github\.com/Ali-Developments/[\w-]|\.pdf\b|(?:\+?20|0)1[0125]\d{8}", re.I)


def memory(page):
    session = page.context.new_cdp_session(page)
    try:
        session.send("HeapProfiler.collectGarbage")
        return round(session.send("Runtime.getHeapUsage")["usedSize"] / 1e6, 2)
    finally:
        session.detach()


def verify_player(page, base, slug, out, width):
    requests = []
    page.on("request", lambda request: requests.append(request.url) if ".mp4" in request.url else None)
    url = base + "/videos/" + slug + ".mp4"
    page.goto(base + "/work/" + slug)
    button = page.locator(".demo-media-link")
    expect(button).to_be_visible()
    page.wait_for_timeout(400)
    assert requests == []
    expect(page.locator("video")).to_have_count(0)
    for start in (0, 102400):
        r = page.request.get(url, headers={"Range": f"bytes={start}-{start+511}"})
        print(slug, r.status, r.headers.get("content-range"), r.headers.get("cache-control"))
        assert r.status == 206 and len(r.body()) == 512
        assert r.headers["content-range"].startswith(f"bytes {start}-{start+511}/")
        assert r.headers["content-type"] == "video/mp4"
        r.dispose()

    samples = []
    for iteration in range(3):
        if width == 390:
            button.tap()
        else:
            button.click()
        video = page.locator("video")
        close = page.locator("dialog button")
        expect(close).to_be_focused()
        wait_for(page, """()=>{
          const v=document.querySelector('video');
          return v && v.currentTime>0.1 && v.videoWidth && !v.muted &&
            v.playsInline && v.webkitAudioDecodedByteCount>0
        }""")
        assert requests and set(requests) == {url}
        if iteration == 0:
            page.wait_for_timeout(400)
            page.screenshot(path=out / f"{slug}-{width}.png", scale="css")
            assert video.evaluate("""v=>{const r=v.getBoundingClientRect();
                return r.left>=0 && r.right<=innerWidth && r.bottom<=innerHeight}""")
            video.evaluate("v=>v.currentTime=v.duration/2")
            wait_for(page, """()=>{
              const v=document.querySelector('video');
              return !v.seeking && v.currentTime>=v.duration/2 && v.readyState>=2
            }""")
            # Fullscreen must be requested inside a fresh user gesture.
            video.evaluate("""v=>document.addEventListener('keydown', e=>{
                e.preventDefault();
                v.requestFullscreen()
            }, {once:true, capture:true})""")
            page.keyboard.press("f")
            wait_for(page, "document.fullscreenElement===document.querySelector('video')", timeout=5000)
            page.evaluate("document.exitFullscreen()")
            close.focus()
            for key in ["Tab"] * 9 + ["Shift+Tab"] * 9:
                page.keyboard.press(key)
                assert page.evaluate("!document.hasFocus() || document.activeElement.closest('dialog')!==null")
        handle = video.element_handle()
        if iteration == 0:
            page.keyboard.press("Escape")
        elif iteration == 1:
            page.mouse.click(5, 5)
        else:
            close.click()
        expect(button).to_be_focused()
        expect(video).to_have_count(0)
        # Chromium can retain the last currentSrc string even at NETWORK_EMPTY.
        assert handle.evaluate("""v=>!v.isConnected && v.paused && !v.hasAttribute('src')
            && v.networkState===v.NETWORK_EMPTY && v.readyState===v.HAVE_NOTHING""")
        handle.dispose()
        assert page.evaluate("document.body.style.overflow === ''")
        samples.append(memory(page))
    print("Post-close JS heap MB", samples)
    print("Playback, audio decode, seek, fullscreen, focus and teardown", slug, width)


def run_portfolio(browser, base, out):
    errors = []
    for width, height in [(1920, 1080), (1440, 900), (768, 1024), (390, 844)]:
        page = browser.new_page(viewport=dict(width=width, height=height),
                                has_touch=width == 390, is_mobile=width == 390)
        page.set_default_timeout(10000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
        response = page.goto(base + "/")
        assert response.headers["x-content-type-options"] == "nosniff"
        expect(page.locator("canvas")).to_have_count(1)
        page.wait_for_timeout(2300)
        assert page.evaluate("document.documentElement.scrollHeight<=innerHeight")
        page.screenshot(path=out / f"home-{width}.png", scale="css")
        assert page.locator(".orbital-touch-link").evaluate_all("a=>a.map(e=>e.pathname)") == ["/canalix", *ROUTES]
        index = page.get_by_role("button", name="Index", exact=True)
        index.click()
        expect(page.locator(".index-item-core")).to_contain_text("Canalix")
        for row in page.locator(".index-item:not(.index-item-core)").all():
            key = int(row.locator(".index-item-key").inner_text())
            assert row.locator(".index-item-title").inner_text() == [
                "PetroNarm AI", "DevSim AI", "StudentOps AI", "Technical Expertise",
                "About Me", "Contact"][key-1]
        mobile_pause = page.locator(".index-mobile-motion")
        if width == 390:
            expect(mobile_pause).to_be_visible()
            expect(mobile_pause).to_have_attribute("aria-pressed", "false")
            mobile_pause.click()
            expect(mobile_pause).to_have_attribute("aria-pressed", "true")
            expect(page.locator("html")).to_have_attribute("data-motion-paused", "true")
            page.goto(base + "/about")
            page.get_by_role("button", name="Index", exact=True).click()
            expect(mobile_pause).to_have_attribute("aria-pressed", "true")
            mobile_pause.press("Enter")
            expect(page.locator("html")).to_have_attribute("data-motion-paused", "false")
            page.goto(base + "/")
            index = page.get_by_role("button", name="Index", exact=True)
            index.click()
        else:
            expect(mobile_pause).to_be_hidden()
        page.keyboard.press("Escape")
        expect(index).to_be_focused()
        if width in (1440, 390):
            if width == 1440:
                pause = page.get_by_role("button", name="Pause orbital motion")
                pause.focus()
                page.keyboard.press("Enter")
                page.wait_for_timeout(200)
                labels = page.locator(".projected-node-label")
                positions = "els=>els.map(el=>el.style.transform)"
                frozen = labels.evaluate_all(positions)
                page.wait_for_timeout(200)
                assert labels.evaluate_all(positions) == frozen
                page.keyboard.press("Enter")
                page.wait_for_timeout(300)
                expect(labels.first).to_be_visible()
                assert labels.evaluate_all(positions) != frozen
            page.keyboard.press("1")
            page.wait_for_timeout(530)
            page.keyboard.press("Escape")
            page.wait_for_timeout(350)
            expect(page.locator(".orbital-route-veil")).to_have_attribute("data-active", "false")
            page.keyboard.press("1")
            page.keyboard.press("2")
            page.wait_for_url(base + ROUTES[1])
            page.go_back()
            expect(page.locator("canvas")).to_have_count(1)
            expect(page.locator(".orbital-route-veil")).to_have_attribute("data-active", "false")
            page.go_forward()
            page.wait_for_url(base + ROUTES[1])
            page.locator(".back-orbit-btn").click()
            page.wait_for_url(base + "/")
            page.emulate_media(reduced_motion="reduce")
            page.wait_for_timeout(300)
            page.evaluate("""()=>{
                window.ext=document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context');
                ext.loseContext()
            }""")
            expect(page.locator("svg[role=group]")).to_be_visible()
            page.wait_for_timeout(300)
            page.evaluate("ext.restoreContext()")
            expect(page.locator("svg[role=group]")).to_have_count(0)
            samples = []
            for key, route in enumerate(ROUTES, 1):
                expect(page.locator("canvas")).to_have_count(1)
                page.keyboard.press(str(key))
                page.wait_for_url(base + route)
                expect(page.locator("h1")).to_be_visible()
                page.locator(".back-orbit-btn").click()
                page.wait_for_url(base + "/")
                expect(page.locator("canvas")).to_have_count(1)
                page.wait_for_timeout(650)
                samples.append(memory(page))
            print("Post-return JS heap MB", width, samples)
            page.emulate_media(reduced_motion="no-preference")
            for slug in ["devsim-ai", "studentops-ai"]:
                media = browser.new_page(viewport=dict(width=width, height=height),
                                         has_touch=width == 390, is_mobile=width == 390)
                media.on("pageerror", lambda e: errors.append(str(e)))
                media.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
                verify_player(media, base, slug, out, width)
                media.context.close()
        page.context.close()

    page = browser.new_page()
    for route in ["/", *ROUTES, "/resume", "/motion-lab"]:
        html = page.request.get(base + route).text()
        assert not FORBIDDEN.search(html), route
        assert "<title>" in html and 'name="description"' in html
        if route == "/motion-lab":
            assert "noindex" in html
        if route == ROUTES[0]:
            assert "PetroNarm AI" in html and "demo-media-link" not in html
    assert page.request.get(base + "/work/unknown").status == 404
    page.goto(base + ROUTES[1])
    page.route("**/*.mp4", lambda route: route.fulfill(status=404))
    page.locator(".demo-media-link").click()
    expect(page.get_by_role("status").filter(has_text="Video unavailable")).to_be_visible()
    page.keyboard.press("Escape")
    expect(page.locator(".demo-media-link")).to_be_focused()
    assert not errors, errors
    print("Portfolio checks passed")
