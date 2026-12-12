"""Run with Python Playwright and Chromium against the local production build."""
from shutil import which
from playwright.sync_api import sync_playwright


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=which("chromium"),
        args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
    )
    page = browser.new_page(
        viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True
    )
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.goto("http://127.0.0.1:3000/", wait_until="networkidle")
    assert page.locator("#rotate").is_visible()
    page.set_viewport_size({"width": 844, "height": 390})
    line = page.locator("#line")
    page.wait_for_selector("#line.show")
    assert not page.locator("#rotate").is_visible()
    assert "Halkaların" in line.inner_text()
    glass = page.locator(".glass").evaluate_all(
        """nodes => nodes.map(node => {
          const style = getComputedStyle(node)
          return [style.backdropFilter, style.borderTopWidth, style.boxShadow]
        })"""
    )
    assert glass and all(
        "blur(24px)" in blur and width == "1px" and "inset" in shadow
        for blur, width, shadow in glass
    )
    page.evaluate("""() => {
        window.ripplePlayed = false
        document.addEventListener('animationstart', event => {
            if (event.animationName === 'ripple') window.ripplePlayed = true
        })
    }""")
    print("Portrait, landscape and glass styles OK", flush=True)
    for x, y, word in [(422, 225, "Astro"), (504, 156, "Merhaba"), (505, 287, "Mırrr")]:
        page.touchscreen.tap(x, y)
        assert word in line.inner_text(), line.inner_text()
    print("Crew OK", flush=True)
    for button in ["score", "explore", "collection"]:
        page.locator("#" + button).tap()
        assert "Yakında" in line.inner_text()
    assert page.evaluate("window.ripplePlayed")
    page.locator("#focus").tap()
    assert page.locator("#focus").get_attribute("aria-pressed") == "true"
    page.locator("#camera").tap()
    assert page.locator("#focus").get_attribute("aria-pressed") == "false"
    page.locator("#full").tap()
    page.wait_for_function("!!document.fullscreenElement")
    assert not errors, errors
    print("HUD and fullscreen OK")
    browser.close()
