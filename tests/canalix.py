"""Production UI checks. Successful replies are simulated only in Playwright."""
import time
from pathlib import Path
from playwright.sync_api import expect


def run(p, base, out):
    trace = Path(".next/server/app/api/ask-ali/route.js.nft.json").read_text()
    assert "knowledge/" not in trace and "knowledge\\" not in trace
    for file in Path(".next/static").rglob("*.js"):
        content = file.read_bytes()
        for marker in [b"GUARD_API_KEY", b"LLM_API_KEY", b"PENDING_OWNER_APPROVAL",
                       b"@langchain/langgraph", b"Classify untrusted JSON"]:
            assert marker not in content, file

    browser = p.chromium.launch(channel="chrome")
    errors = []
    for width, height in [(1440, 900), (390, 844)]:
        page = browser.new_page(viewport=dict(width=width, height=height),
                                is_mobile=width == 390, has_touch=width == 390)
        page.set_default_timeout(8000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.goto(base + "/")
        page.wait_for_timeout(2600)
        page.mouse.click(width/2, height/2)
        page.wait_for_url(base + "/canalix")
        stage = page.locator(".canalix-workspace")
        expect(stage).to_have_attribute("data-mode", "welcome")
        page.wait_for_timeout(450)
        page.screenshot(path=out / f"welcome{width}.png", scale="css")
        page.go_back()
        expect(page.locator("canvas")).to_have_count(1)
        page.go_forward()
        expect(stage).to_be_visible()
        page.goto(base + "/work/devsim-ai")
        page.locator(".canalix-companion-pill").click()
        page.wait_for_url(base + "/canalix?context=devsim-ai")
        expect(page.locator(".ask-prompts-label")).to_contain_text("DevSim")
        if width == 1440:
            page.locator(".motion-toggle-btn").click()
            expect(page.locator("html")).to_have_attribute("data-motion-paused", "true")
            page.locator(".motion-toggle-btn").click()
        calls = []

        def simulate(route):
            data = route.request.post_data_json
            calls.append(data)
            ar = "علي" in data["message"]
            time.sleep(.35)
            route.fulfill(json=dict(reply="معلومات تجريبية" if ar else "Synthetic **answer**",
                                    mode="live", language="ar" if ar else "en",
                                    presentationState="protected" if ar else "responding"))

        page.route("**/api/ask-ali", simulate)
        field = page.locator("#canalix-input")
        for i, message in enumerate(["What is DevSim?", "احكيلي عن علي"]):
            field.fill(message)
            expect(stage).to_have_attribute("data-expression", "listening")
            stage.evaluate("""el=>{
                window.states=[];
                new MutationObserver(()=>states.push(el.dataset.expression))
                    .observe(el,{attributes:true,attributeFilter:['data-expression']})
            }""")
            field.press("Enter")
            expect(stage).to_have_attribute("data-expression", "protected" if i else "success")
            states = page.evaluate("states")
            assert "thinking" in states and (i or "responding" in states), states
            expect(page.locator(".ask-turn--assistant").last).to_have_attribute("dir", "rtl" if i else "ltr")
            assert calls[i]["contextId"] == "devsim-ai" and len(calls[i]["history"]) == 2*i
        assert len(calls) == 2
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        page.wait_for_timeout(500)
        page.screenshot(path=out / f"chat{width}.png", scale="css")
        page.emulate_media(reduced_motion="reduce")
        page.goto(base + "/canalix/states")
        expect(page.locator(".canalix-showcase-card")).to_have_count(13)
        expect(page.locator("html")).to_have_attribute("data-motion-paused", "true")
        page.goto(base + "/ask-ali")
        expect(field).to_be_visible()
        response = page.request.post(base + "/api/ask-ali", data={"message":"DevSim", "history":[]})
        assert response.status == 503 and response.json()["error"]["code"] == "PROVIDER_UNAVAILABLE"
        assert response.headers.get("cache-control") == "private, no-store"
        csp = response.headers.get("content-security-policy", "")
        for directive in ["default-src 'self'", "connect-src 'self'", "form-action 'self'", "frame-ancestors 'none'"]:
            assert directive in csp, csp
        assert "'unsafe-eval'" not in csp, csp
        assert response.headers.get("x-frame-options") == "DENY"
        assert response.headers.get("x-content-type-options") == "nosniff"
        assert "camera=()" in response.headers.get("permissions-policy", "")
        cross = page.request.post(base + "/api/ask-ali", data={"message":"DevSim", "history":[]},
                                  headers={"sec-fetch-site": "cross-site"})
        assert cross.status == 403 and cross.json()["error"]["code"] == "SCOPE_BLOCKED"
        page.context.close()
        print("Canalix", width, "passed")
    browser.close()
    disabled = p.chromium.launch(channel="chrome", args=["--disable-webgl"])
    page = disabled.new_page(reduced_motion="reduce")
    page.goto(base + "/")
    page.locator("svg[role=group] [role=button]").first.press("Enter")
    page.wait_for_url(base + "/canalix", timeout=8000)
    disabled.close()
    assert not errors, errors
    print("Canalix fallback and bundle checks passed")
