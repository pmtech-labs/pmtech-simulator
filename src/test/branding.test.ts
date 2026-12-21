import { test } from "node:test";
import assert from "node:assert/strict";
import {
  brandCssVars,
  brandedTitle,
  brandingAppliesTo,
  contrastRatio,
  hasAaWithWhite,
  isSchoolHost,
  normalizeHex,
  normalizeSubdomain,
  readableOn,
  slugFromPath,
  withBrandingTimeout,
  PUBLIC_BRANDING_TIMEOUT_MS,
} from "../lib/branding";

test("a school host is any *.glacimonto.com other than the platform's own", () => {
  assert.equal(isSchoolHost("academia.glacimonto.com"), true);
  assert.equal(isSchoolHost("ACADEMIA.glacimonto.com"), true);
  assert.equal(isSchoolHost("toppmsimulator.glacimonto.com"), false);
  assert.equal(isSchoolHost("glacimonto.com"), false);
  assert.equal(isSchoolHost("top-pm-simulator.lovable.app"), false);
  assert.equal(isSchoolHost("localhost"), false);
  assert.equal(isSchoolHost(null), false);
});

test("the school access page is /e/$slug", () => {
  assert.equal(slugFromPath("/e/academia-norte"), "academia-norte");
  assert.equal(slugFromPath("/e/academia-norte/"), "academia-norte");
  assert.equal(slugFromPath("/escuela"), null);
  assert.equal(slugFromPath("/examen"), null);
});

test("school branding never applies to /admin", () => {
  for (const source of ["host", "slug", "session"] as const) {
    assert.equal(brandingAppliesTo("/admin", source), false);
    assert.equal(brandingAppliesTo("/admin/escuelas/abc", source), false);
  }
});

test("marketing pages only carry school branding on a school subdomain", () => {
  for (const path of ["/", "/partners", "/examen-pmp", "/login", "/checkout"]) {
    assert.equal(brandingAppliesTo(path, "session"), false);
    assert.equal(brandingAppliesTo(path, "host"), true);
  }
  for (const path of ["/dashboard", "/examen", "/escuela/marca", "/perfil"]) {
    assert.equal(brandingAppliesTo(path, "session"), true);
  }
  assert.equal(brandingAppliesTo("/e/academia", "slug"), true);
  assert.equal(brandingAppliesTo("/dashboard", null), false);
});

test("foregrounds are white or near-black depending on contrast", () => {
  assert.equal(readableOn("#0b1020"), "#ffffff");
  assert.equal(readableOn("#e11d48"), "#ffffff");
  assert.equal(readableOn("#facc15"), "#111827");
  assert.equal(hasAaWithWhite("#facc15"), false);
  assert.equal(hasAaWithWhite("#004aac"), true);
});

test("brand colours override the theme but never success or destructive", () => {
  assert.deepEqual(brandCssVars({ primary_color: null, accent_color: null }), {});
  const vars = brandCssVars({ primary_color: "#E11D48", accent_color: "#0B1020" });
  assert.equal(vars["--primary"], "#e11d48");
  assert.equal(vars["--ring"], "#e11d48");
  assert.equal(vars["--primary-foreground"], "#ffffff");
  assert.equal(vars["--accent"], "#0b1020");
  assert.equal(vars["--accent-foreground"], "#ffffff");
  assert.equal("--success" in vars, false);
  assert.equal("--destructive" in vars, false);
});

test("the derived sidebar stays legible with extreme colours", () => {
  for (const primary of ["#000000", "#0b1020", "#ff0000", "#7c00ff", "#004aac"]) {
    for (const accent of ["#000000", "#ffffff", "#ffff00", "#ff00ff"]) {
      const vars = brandCssVars({ primary_color: primary, accent_color: accent });
      const sidebar = vars["--sidebar"]!;
      assert.ok(contrastRatio(sidebar, vars["--sidebar-foreground"]!) >= 7, `${primary} menu text`);
      assert.ok(contrastRatio(vars["--sidebar-accent"]!, "#ffffff") >= 4.5, `${primary} active row`);
      assert.ok(contrastRatio(sidebar, vars["--sidebar-primary"]!) >= 3, `${primary}/${accent} menu icon`);
      assert.ok(contrastRatio(vars["--accent"]!, vars["--accent-foreground"]!) >= 4.5, `${accent} cta`);
      assert.ok(contrastRatio("#ffffff", vars["--accent-ink"]!) >= 7, `${accent} ink`);
    }
  }
});

test("hex colours and subdomains are normalised", () => {
  assert.equal(normalizeHex("#ABCDEF"), "#abcdef");
  assert.equal(normalizeHex("abc"), "#aabbcc");
  assert.equal(normalizeHex("#12345"), null);
  assert.equal(normalizeHex(""), null);
  assert.equal(normalizeSubdomain("Academia-Norte"), "academia-norte");
  assert.equal(normalizeSubdomain("academia.glacimonto.com"), "academia");
  assert.equal(normalizeSubdomain("mi academia"), null);
  assert.equal(normalizeSubdomain("toppmsimulator"), null);
});

test("the tab title carries the school name instead of ours", () => {
  assert.equal(brandedTitle("Panel de escuela · Top PM Simulator", "Academia Norte"), "Panel de escuela · Academia Norte");
  assert.equal(brandedTitle("Iniciar sesión", "Academia Norte"), "Iniciar sesión · Academia Norte");
  assert.equal(brandedTitle("Panel · Academia Norte", "Academia Norte"), "Panel · Academia Norte");
});

test("public branding resolves immediately when the response arrives", async () => {
  assert.equal(await withBrandingTimeout(Promise.resolve("marca")), "marca");
});

test("public branding gives up after eight seconds instead of loading forever", async () => {
  assert.equal(PUBLIC_BRANDING_TIMEOUT_MS, 8_000);
  await assert.rejects(
    withBrandingTimeout(new Promise<never>(() => {}), 5),
    /tiempo máximo/,
  );
});
