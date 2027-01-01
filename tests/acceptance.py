"""Browser acceptance run. Needs: pip install playwright; playwright install chromium; API on :8000; this folder served on :5173.
   python tests/acceptance.py [http://localhost:5173]
"""
import json, sys, tempfile, pathlib
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:5173"
VIEWS = "desk vessel section flow scenario trends mass heat thermo slag metals gas advice estim sens econ ref alarms report".split()
out, errs = [], []
def check(name, ok, note=""):
    out.append(bool(ok)); print(("PASS " if ok else "FAIL ") + name + (f"  [{note}]" if note else ""))
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": 1440, "height": 900}); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_function("window.KALDO")
    check("starts on the labelled saved replay", "Saved replay" in pg.inner_text("#source"))
    check("API online chip", "online" in pg.inner_text("#api"))
    for v in VIEWS:
        pg.evaluate(f"location.hash='{v}'"); pg.wait_for_timeout(900)
        check(f"view {v}", pg.evaluate("document.querySelector('main h1')!==null && !document.querySelector('main').textContent.includes('could not be drawn')"))
        check(f"view {v} has no NaN text", "NaN" not in pg.inner_text("main") and "undefined kg" not in pg.inner_text("main"))
    # playback
    pg.evaluate("location.hash='desk'"); pg.wait_for_timeout(500); pg.click("#rst"); pg.click("#play"); pg.wait_for_timeout(1500); m = pg.evaluate("KALDO.S.m"); pg.click("#play")
    check("play advances the clock", m >= 2, f"minute {m}")
    pg.click("#fwd"); check("step forward", pg.evaluate("KALDO.S.m") == m + 1 or pg.evaluate("KALDO.S.m") > m)
    pg.select_option("#run", "guided"); pg.wait_for_timeout(500); check("trajectory selector", pg.evaluate("KALDO.S.run") == "guided"); pg.select_option("#run", "fixed")
    # chart table alternative
    pg.click(".ch-h button >> nth=0"); check("chart table alternative", pg.locator(".plot table").count() > 0)
    # 3D cutaway
    pg.evaluate("location.hash='vessel'"); pg.wait_for_timeout(1500); t = pg.inner_text("#cut"); pg.click("#cut"); check("cutaway toggle", pg.inner_text("#cut") != t)
    # preset + calculation, metal route: undefined grade must not appear as zero
    pg.evaluate("location.hash='scenario'"); pg.wait_for_timeout(900); pg.select_option("#pv", "K-5"); pg.select_option("#pr", "black_copper"); pg.click("#lp"); pg.wait_for_timeout(1200)
    pg.click("#go"); pg.wait_for_function("KALDO.S.live===true", timeout=90000); pg.wait_for_timeout(600)
    check("live run accepted", "Live calculation" in pg.inner_text("#source")); check("undefined grade is n/a, not zero", "n/a" in pg.inner_text("#tl .tile:nth-child(2)"))
    check("vessel label changed", "K-5" in pg.inner_text("#asset"))
    # field errors keep the previous result
    pg.evaluate("location.hash='scenario'"); pg.wait_for_timeout(700); pg.fill("[data-p='charge.assay.Cu']", "95"); pg.click("#go"); pg.wait_for_timeout(1500)
    check("overclosed assay rejected with message", "overclosed" in pg.inner_text("#se")); check("previous result kept", pg.evaluate("KALDO.S.r2.inputs.charge.assay.Cu") == 20)
    pg.fill("[data-p='charge.assay.Cu']", "20"); pg.fill("[data-p='vessel.shell_diameter_m']", "99"); pg.click("#go"); pg.wait_for_timeout(1500); check("field marked", pg.locator("label.err [data-p='vessel.shell_diameter_m']").count() == 1); pg.fill("[data-p='vessel.shell_diameter_m']", "2.4")
    # JSON round trip and invalid JSON
    with pg.expect_download() as d: pg.click("#ex")
    f = pathlib.Path(tempfile.mkdtemp()) / "s.json"; d.value.save_as(f); j = json.loads(f.read_text()); check("scenario export", j["schema_version"] == "2.0")
    pg.set_input_files("#fi", str(f)); pg.wait_for_timeout(900); check("scenario import", pg.evaluate("KALDO.S.draft.charge.escrap_wet_kg") == j["charge"]["escrap_wet_kg"])
    g = f.with_name("bad.json"); g.write_text("{not json"); pg.set_input_files("#fi", str(g)); pg.wait_for_timeout(600); check("invalid JSON reported", "Import failed" in pg.inner_text("#se"))
    # blocked advisory and site mode
    pg.select_option("[data-p='quality']", "stale"); pg.click("#go"); pg.wait_for_timeout(300); pg.wait_for_function("KALDO.S.r2.inputs.quality==='stale'", timeout=90000); pg.evaluate("location.hash='advice'"); pg.wait_for_timeout(700); check("stale input blocks advisory", "No valid advisory" in pg.inner_text("main"))
    pg.evaluate("location.hash='scenario'"); pg.wait_for_timeout(700); pg.select_option("[data-p='mode']", "site"); pg.click("#go"); pg.wait_for_timeout(1500); check("site mode lists missing evidence", "Missing" in pg.inner_text("#se"))
    # exports
    pg.evaluate("location.hash='report'"); pg.wait_for_timeout(900)
    with pg.expect_download() as d: pg.click("#xc")
    c = pathlib.Path(d.value.path()).read_text().splitlines(); check("CSV export", c[0].startswith("t,") and len(c) == pg.evaluate("KALDO.S.r2.fixed.series.t.length") + 1, f"{len(c)-1} rows")
    # outage and recovery
    pg.evaluate("location.hash='ref'"); pg.wait_for_timeout(600); pg.route("**/api/**", lambda r: r.abort()); pg.click("#rgo"); pg.wait_for_timeout(900); check("API outage message, result kept", "cannot be reached" in pg.inner_text("#rerr")); pg.unroute("**/api/**"); pg.click("#rgo"); pg.wait_for_timeout(2500); check("recovery after outage", "1,251.581" in pg.inner_text("main"))
    # night desk, phone
    pg.click("#theme"); check("night desk", pg.evaluate("document.documentElement.dataset.theme") == "dark")
    ph = b.new_page(viewport={"width": 390, "height": 844}); ph.on("pageerror", lambda e: errs.append("phone " + str(e))); ph.goto(URL); ph.wait_for_function("window.KALDO")
    bad = []
    for v in VIEWS:
        ph.evaluate(f"location.hash='{v}'"); ph.wait_for_timeout(700)
        if ph.evaluate("document.querySelector('main').scrollWidth-document.querySelector('main').clientWidth") > 2: bad.append(v)
    check("phone: no sideways page scroll", not bad, ",".join(bad)); ph.click("#menu"); check("phone navigation opens", ph.is_visible("#nav")); ph.keyboard.press("Tab"); check("keyboard focus moves", ph.evaluate("document.activeElement!==document.body"))
    check("no script errors", not errs, "; ".join(errs[:3])); b.close()
print(f"{sum(out)}/{len(out)} passed"); sys.exit(0 if all(out) else 1)
