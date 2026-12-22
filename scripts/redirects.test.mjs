import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const config = JSON.parse(readFileSync(new URL("vercel.json", root), "utf8"));
const rules = config.routes.map(({ src, status, headers }) => ({
  match: new RegExp(src),
  status,
  url: headers.Location,
}));

function destination(path) {
  const { pathname } = new URL(`https://metalex-docs.vercel.app${path}`);
  const matches = rules.filter(({ match }) => match.test(pathname));
  assert.ok(matches.length <= 1, `Overlapping redirects for ${path}`);
  return matches[0]?.url;
}

test("Vercel can only serve crawler instructions from disk", () => {
  assert.equal(config.framework, null);
  assert.equal(config.installCommand, "");
  assert.equal(config.buildCommand, "");
  assert.equal(config.outputDirectory, "public");
  const files = readdirSync(new URL("public/", root), { withFileTypes: true });
  assert.deepEqual(
    files.map((file) => file.name),
    ["robots.txt"],
  );
  assert.ok(files[0].isFile());
  assert.equal(destination("/robots.txt"), undefined);
});

test("redirects have fixed permanent destinations", () => {
  for (const { status, url } of rules) {
    assert.equal(status, 308);
    assert.match(
      url,
      /^https:\/\/(?:docs\.metalex\.tech|www\.metalex\.tech|metalex\.substack\.com|github\.com\/MetaLex-Tech)\/[a-zA-Z0-9./-]*$/,
    );
  }
});

test("each archived page has a destination or an explicit retirement", () => {
  const retired = new Set([
    "/borg/borg-landing",
    "/borg/how-to",
    "/borg/borg-types/devborg",
    "/borg/borg-types/finborg",
    "/borg/borg-types/genborg",
    "/borg/borg-types/ipborg",
    "/borg/borg-types/securityborg",
    "/cybercorps/future-integrations",
    "/cybercorps/sources",
    "/cybernetic-law/intro-to-cybernetic-law",
  ]);
  for (const file of readdirSync(new URL("docs/pages/", root), {
    recursive: true,
  })) {
    if (!/\.mdx?$/.test(file)) continue;
    const path = `/${file.replace(/(?:^index|\/index)?\.mdx?$/, "")}`;
    const target = destination(path);
    if (retired.delete(path)) assert.equal(target, undefined, path);
    else assert.ok(target, path);
    for (const suffix of path === "/"
      ? ["index", "index.html"]
      : ["/", ".html", "/index.html", "?ref=old"]) {
      assert.equal(destination(path + suffix), target, path + suffix);
    }
    for (const suffix of ["-old", "/other", ".js"]) {
      assert.equal(destination(path + suffix), undefined, path + suffix);
    }
  }
  assert.equal(retired.size, 0);
});

test("old links reach their specific references", () => {
  assert.equal(destination("/"), "https://docs.metalex.tech/");
  assert.equal(
    destination("/cyberdeals/cyberraise/?next=https://example.org"),
    "https://docs.metalex.tech/using-the-apps/cyberraise",
  );
  assert.equal(
    destination("/cyberdeals/round-manager"),
    "https://docs.metalex.tech/building-on-the-protocol/reference/contracts/roundmanager",
  );
  assert.equal(
    destination("/os/borg/implants/eject"),
    "https://github.com/MetaLex-Tech/borg-core/blob/main/src/implants/ejectImplant.sol",
  );
  assert.equal(
    destination("/borgs/intro-to-borgs"),
    "https://www.metalex.tech/guides/borg-dao-committee",
  );
  assert.equal(
    destination("/cybercorps/on-chain-capital-structure"),
    "https://docs.metalex.tech/using-the-apps/company/captable",
  );
  for (const path of [
    "/example",
    "/docs/pages/index.mdx",
    "/header.png",
    "/os/borg/how-to",
    "/index.html/other",
    "/vercel.json",
    "/package.json",
  ]) {
    assert.equal(destination(path), undefined, path);
  }
});
