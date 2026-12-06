"""Browser tests (Playwright + local Chrome).

Usage:
    npm run serve                       # in another terminal
    python tests/e2e.py [base_url]      # default http://127.0.0.1:8080

Saves screenshots to docs/evidence/screenshots/ and prints one line per test (T-xx ids match docs/testing.md).
"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8080").rstrip("/")
SHOTS = Path(__file__).resolve().parent.parent / "docs" / "evidence" / "screenshots"
SHOTS.mkdir(parents=True, exist_ok=True)
PAGES = ["index", "education", "projects", "life", "plans", "contact"]

results = []


def record(test_id, name, ok, detail=""):
    results.append(ok)
    print(f"{'PASS' if ok else 'FAIL'}  {test_id}  {name}{'  — ' + detail if detail and not ok else ''}")


def no_overflow(page):
    return page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")


def settle(page):
    page.wait_for_function("!document.documentElement.classList.contains('i18n-loading')")
    page.evaluate("document.querySelectorAll('.reveal').forEach(e => e.classList.add('is-visible'))")
    page.wait_for_timeout(1200)
    page.evaluate("window.scrollTo(0, 0)")  # sticky header stays on top in full-page screenshots


with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome")
    # The live server sends a strict CSP (no 'unsafe-eval'); Playwright's wait_for_function
    # evaluates strings, so the test browser alone bypasses CSP. Visitors still get it.
    CSP = {"bypass_csp": True}

    # ---------- Desktop ----------
    ctx = browser.new_context(viewport={"width": 1280, "height": 800}, locale="en-US", **CSP)
    page = ctx.new_page()
    errors = []
    # T-10 requests a missing page on purpose; Python's plain error page then makes the browser ask for
    # /favicon.ico. Neither is an error of the site (on Apache our 404.html is served with its icon).
    page.on("console", lambda m: errors.append(m.text)
            if m.type == "error" and not any(x in m.location.get("url", "") for x in ("no-such-page", "favicon.ico")) else None)
    page.on("pageerror", lambda e: errors.append(str(e)))

    # T-01 navigation: every menu link opens its page
    page.goto(f"{BASE}/index.html")
    settle(page)
    ok = True
    for name in PAGES[1:]:
        page.click(f"#site-nav a[href*='{name}.html']")
        page.wait_for_url(f"**/{name}.html*")
        settle(page)
        ok &= page.locator(f"#site-nav a[aria-current='page'][href*='{name}.html']").count() == 1
    record("T-01", "menu links open every main page and mark the current one", ok)

    # T-02 language switch on the current page (AC-02)
    page.goto(f"{BASE}/education.html")
    settle(page)
    page.click("[data-lang='kk']")
    page.wait_for_function("document.documentElement.lang === 'kk'")
    title = page.title()
    h1 = page.inner_text("h1")
    desc = page.get_attribute("meta[name=description]", "content")
    record("T-02", "ҚАЗ switches text, title, meta, lang and URL",
           "Білім" in title and h1.strip() and "ҚБТУ" in desc and "lang=kk" in page.url,
           f"{title} | {h1} | {page.url}")
    page.screenshot(path=SHOTS / "desktop-education-kk.png", full_page=True)

    # T-03 language kept across navigation and reload (AC-03)
    page.click("[data-lang='ru']")
    page.wait_for_function("document.documentElement.lang === 'ru'")
    page.click("#site-nav a[href*='projects.html']")
    page.wait_for_url("**/projects.html*")
    settle(page)
    kept_nav = page.evaluate("document.documentElement.lang") == "ru"
    page.goto(f"{BASE}/life.html")  # no ?lang → must come from localStorage
    settle(page)
    kept_reload = page.evaluate("document.documentElement.lang") == "ru"
    record("T-03", "Russian is kept after navigation and on a fresh visit", kept_nav and kept_reload)

    # T-04 all three languages render on every page; screenshots
    ok = True
    for lang in ["en", "ru", "kk"]:
        for name in PAGES:
            page.goto(f"{BASE}/{name}.html?lang={lang}")
            settle(page)
            ok &= page.evaluate("document.documentElement.lang") == lang
            if lang == "en" or name == "index":
                page.screenshot(path=SHOTS / f"desktop-{name}-{lang}.png", full_page=True)
    record("T-04", "all 6 pages load in kk, ru and en", ok)

    # T-05 Kazakh letters are rendered with the Inter font (no fallback)
    page.goto(f"{BASE}/index.html?lang=kk")
    settle(page)
    font_ok = page.evaluate("document.fonts.check('16px Inter', 'әғқңөұүһі')")
    record("T-05", "Kazakh letters ә ғ қ ң ө ұ ү һ і use the Inter font", font_ok)

    # T-06 external project link is safe (AC-05)
    page.goto(f"{BASE}/projects.html?lang=en")
    link = page.locator("a[href='https://github.com/ainiddin/WMS']")
    record("T-06", "WMS link opens in new tab with rel=noopener noreferrer",
           link.get_attribute("target") == "_blank" and link.get_attribute("rel") == "noopener noreferrer")

    # T-07 form validation in current language (AC-08)
    page.goto(f"{BASE}/contact.html?lang=ru")
    settle(page)
    page.fill("#email", "not-an-email")
    page.fill("#message", "short")
    page.click("button[type=submit]")
    name_err = page.inner_text("#name-error")
    email_err = page.inner_text("#email-error")
    msg_err = page.inner_text("#message-error")
    focused = page.evaluate("document.activeElement.id")
    record("T-07", "invalid form shows Russian errors and focuses the first invalid field",
           "имя" in name_err and "почты" in email_err and "10" in msg_err and focused == "name"
           and page.get_attribute("#email", "aria-invalid") == "true",
           f"{name_err} | {email_err} | {msg_err} | focus={focused}")
    page.click("[data-lang='kk']")
    page.wait_for_function("document.documentElement.lang === 'kk'")
    record("T-08", "visible errors are re-translated when the language changes",
           "Атыңызды" in page.inner_text("#name-error"))
    page.evaluate("window.scrollTo(0, 0)")
    page.screenshot(path=SHOTS / "desktop-contact-errors-kk.png", full_page=True)

    # T-09 valid form builds a mailto link and sends nothing to a server (AC-09)
    requests = []
    page.on("request", lambda r: requests.append(r.url))
    page.fill("#name", "Test User")
    page.fill("#email", "test@example.com")
    page.fill("#message", "Hello, this is a test message.")
    page.click("button[type=submit]")  # headless Chrome ignores the mailto: navigation
    page.wait_for_timeout(500)
    status = page.inner_text(".form-status")
    record("T-09", "valid form shows success status and makes no HTTP request",
           "Telegram" in status and not [u for u in requests if u.startswith("http")],
           f"status={status} requests={requests}")

    # T-10 404 page (the expected 404 is not counted as a console error)
    resp = page.goto(f"{BASE}/no-such-page.html")
    record("T-10", "unknown URL returns 404 (on Apache this serves 404.html)", resp.status == 404)
    page.goto(f"{BASE}/404.html?lang=ru")
    settle(page)
    record("T-10b", "404 page is translated and links home",
           "не найдена" in page.text_content("h1") and page.locator("a.btn[href*='index.html']").count() == 1)

    # T-11 keyboard: first Tab focuses the skip link, focus is visible
    page.goto(f"{BASE}/index.html?lang=en")
    settle(page)
    page.keyboard.press("Tab")
    focused_class = page.evaluate("document.activeElement.className")
    outline = page.evaluate("getComputedStyle(document.activeElement).outlineStyle")
    record("T-11", "first Tab focuses the visible skip link", focused_class == "skip-link" and outline != "none",
           f"{focused_class} {outline}")

    record("T-12", "no console errors on desktop", not errors, "; ".join(errors))
    ctx.close()

    # ---------- Mobile ----------
    for width, label in [(360, "mobile"), (320, "mobile-320"), (768, "tablet")]:
        ctx = browser.new_context(viewport={"width": width, "height": 780}, is_mobile=width < 700,
                                  has_touch=width < 700, device_scale_factor=2, **CSP)
        page = ctx.new_page()
        ok = True
        bad = []
        for lang in ["en", "ru", "kk"]:
            for name in PAGES:
                page.goto(f"{BASE}/{name}.html?lang={lang}")
                settle(page)
                if not no_overflow(page):
                    ok = False
                    bad.append(f"{name}/{lang}")
                if label == "mobile" and (lang == "kk" or name == "index"):
                    page.screenshot(path=SHOTS / f"{label}-{name}-{lang}.png", full_page=True)
        record(f"T-13 ({width}px)", f"no horizontal scroll at {width}px in any language", ok, ", ".join(bad))
        if label == "mobile":
            page.goto(f"{BASE}/index.html?lang=en")
            settle(page)
            hidden_before = not page.is_visible("#site-nav")
            page.click(".nav-toggle")
            visible_after = page.is_visible("#site-nav")
            expanded = page.get_attribute(".nav-toggle", "aria-expanded")
            page.screenshot(path=SHOTS / "mobile-menu-open.png")
            page.keyboard.press("Escape")
            closed = not page.is_visible("#site-nav")
            record("T-14", "mobile menu opens, sets aria-expanded and closes with Escape",
                   hidden_before and visible_after and expanded == "true" and closed)
        ctx.close()

    # ---------- Photos ----------
    # Photo cards have no text, so on phones they must keep their own height (D-16).
    for width in (1280, 360):
        ctx = browser.new_context(viewport={"width": width, "height": 800}, **CSP)
        page = ctx.new_page()
        bad = []
        for name in ["index", "education", "projects", "life"]:
            page.goto(f"{BASE}/{name}.html?lang=kk")
            settle(page)
            for fig in page.query_selector_all("figure.card--photo"):
                fig.scroll_into_view_if_needed()
                img = fig.query_selector("img")
                page.wait_for_function("img => img.complete", arg=img)
                loaded = img.evaluate("img => img.naturalWidth > 0")
                if not loaded or fig.bounding_box()["height"] < 200 or not img.get_attribute("alt"):
                    bad.append(f"{name}:{img.get_attribute('src').rsplit('/', 1)[-1]}")
        record(f"T-21 ({width}px)", f"all 8 photos load, have translated alt text and are at least 200 px high", not bad, ", ".join(bad))
        ctx.close()

    # ---------- No JavaScript ----------
    # InfinityFree answers the first request with a JS check that sets a __test cookie;
    # get that cookie in a JS-enabled browser and hand it to the no-JS one.
    js_ctx = browser.new_context(**CSP)
    js_ctx.new_page().goto(f"{BASE}/index.html")
    cookies = js_ctx.cookies()
    js_ctx.close()
    ctx = browser.new_context(viewport={"width": 360, "height": 780}, java_script_enabled=False, **CSP)
    ctx.add_cookies(cookies)
    page = ctx.new_page()
    page.goto(f"{BASE}/index.html")
    record("T-15", "without JavaScript the page shows English content and a visible menu",
           page.is_visible("h1") and page.is_visible("#site-nav"))
    page.goto(f"{BASE}/contact.html")
    record("T-15b", "without JavaScript the form cannot leak data into the URL (submit disabled)",
           page.is_disabled("button[type=submit]"))
    ctx.close()

    browser.close()

print(f"\n{sum(results)} passed, {len(results) - sum(results)} failed")
sys.exit(0 if all(results) else 1)
