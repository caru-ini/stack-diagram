import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import {
  allowedIconUrl,
  isSafeSvg,
  matchIcons,
  nameKeys,
  readIcon,
  storeIcon,
  storeIconBytes,
  svgIsWide,
} from "./icons.ts";
import { pngBytes } from "./test-png.ts";

const SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M0 0h24v24H0z"/></svg>';
const utf8 = (text: string) => new TextEncoder().encode(text);

function bucket() {
  const keys = new Set<string>();
  return {
    keys,
    bucket: {
      head: async (key: string) => (keys.has(key) ? {} : null),
      put: async (key: string) => keys.add(key),
    },
  };
}

function serve(respond: (url: string) => Response) {
  const fetched: string[] = [];
  vi.stubGlobal("fetch", (url: string) => {
    fetched.push(url);
    return Promise.resolve(respond(url));
  });
  return fetched;
}

describe("allowedIconUrl", () => {
  it("takes https URLs under the curated prefixes", () => {
    for (const url of [
      "https://svgl.app/library/hono.svg",
      "https://cdn.jsdelivr.net/gh/gilbarbara/logos/logos/vercel-icon.svg",
      "https://raw.githubusercontent.com/devicons/devicon/master/icons/go/go-original.svg",
      "https://raw.githubusercontent.com/kubernetes/community/307ae50e8e4246de172f195c73e3f026b4f0c7ff/icons/svg/resources/unlabeled/pod.svg",
      "https://raw.githubusercontent.com/cncf/artwork/bffd512a8b625f15cf5f8e0427469380b5768e90/projects/cilium/icon/color/cilium_icon-color.svg",
    ]) {
      expect(allowedIconUrl(url)).toBe(url);
    }
  });

  it("refuses other schemes, hosts and paths, including ones that only look alike", () => {
    for (const url of [
      "http://svgl.app/library/hono.svg",
      "https://svgl.app/hono.svg",
      "https://svgl.app.evil.test/library/hono.svg",
      "https://svgl.app@evil.test/library/hono.svg",
      "https://svgl.app/library/../api/hono.svg",
      "https://cdn.jsdelivr.net/gh/gilbarbara/logos/%2e%2e/%2e%2e/evil/x.svg",
      "https://cdn.jsdelivr.net/npm/lucide-static/icons/server.svg",
      "https://raw.githubusercontent.com/someone/repo/main/logo.svg",
      "https://raw.githubusercontent.com/devicons/devicon/0123abc/icons/go/go-original.svg",
      "https://raw.githubusercontent.com/devicons/devicon/master/icons/../../fork/x.svg",
      "https://raw.githubusercontent.com/kubernetes/community/0123abc/icons/svg/resources/unlabeled/pod.svg",
      "https://raw.githubusercontent.com/cncf/artwork/0123abc/projects/cilium/icon/color/cilium_icon-color.svg",
      "javascript:alert(1)",
      "not a url",
    ]) {
      expect(allowedIconUrl(url)).toBeNull();
    }
  });
});

describe("isSafeSvg", () => {
  it("takes markup that opens with <svg or <?xml", () => {
    expect(isSafeSvg(SVG)).toBe(true);
    expect(isSafeSvg(`<?xml version="1.0" encoding="UTF-8"?>\n${SVG}`)).toBe(true);
  });

  it("refuses scripts, prefixed or not, and anything that is not an SVG", () => {
    for (const text of [
      SVG.replace("<path", "<script>alert(1)</script><path"),
      SVG.replace("<path", "<SCRIPT>alert(1)</SCRIPT><path"),
      SVG.replace(
        "<path",
        '<s:script xmlns:s="http://www.w3.org/2000/svg">alert(1)</s:script><path',
      ),
      `<!DOCTYPE html><html>${SVG}</html>`,
      '<?xml version="1.0"?><html/>',
      "plain text",
    ]) {
      expect(isSafeSvg(text)).toBe(false);
    }
  });
});

describe("readIcon", () => {
  it("sniffs SVG past a byte order mark and whitespace, PNG and WebP", () => {
    expect(readIcon(utf8(`\uFEFF\n  ${SVG}`))).toEqual({
      ext: "svg",
      contentType: "image/svg+xml",
      wide: false,
    });
    expect(readIcon(pngBytes(64, 64))).toEqual({
      ext: "png",
      contentType: "image/png",
      wide: false,
    });
    expect(readIcon(utf8("RIFF\0\0\0\0WEBPVP8 "))).toMatchObject({ ext: "webp" });
    expect(readIcon(utf8("GIF89a"))).toBeNull();
  });
});

describe("wide detection", () => {
  it("reads the viewBox, with spaces or commas", () => {
    expect(svgIsWide('<svg viewBox="0 0 400 100">')).toBe(true);
    expect(svgIsWide('<svg viewBox="0,0,301,100">')).toBe(true);
    expect(svgIsWide('<svg viewBox="0 0 300 100">')).toBe(false);
    expect(svgIsWide('<svg viewBox="0 0 100 100">')).toBe(false);
  });

  it("keeps a wide mark like Cloudflare's cloud apart from wordmarks", () => {
    expect(svgIsWide('<svg viewBox="0 0 256 116">')).toBe(false);
  });

  it("falls back to width and height, never stroke-width", () => {
    expect(svgIsWide('<svg width="320px" height="100">')).toBe(true);
    expect(svgIsWide('<svg stroke-width="200" width="24" height="24">')).toBe(false);
    expect(svgIsWide('<svg width="100%" height="20">')).toBe(false);
    expect(svgIsWide("<svg>")).toBe(false);
  });

  it("reads a PNG's IHDR", () => {
    expect(readIcon(pngBytes(400, 100))?.wide).toBe(true);
    expect(readIcon(pngBytes(100, 100))?.wide).toBe(false);
  });
});

describe("storeIcon", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("stores by content hash, so the same logo is stored once", async () => {
    serve(() => new Response(SVG));
    const store = bucket();
    const a = await storeIcon(store.bucket, "https://svgl.app/library/a.svg");
    const b = await storeIcon(
      store.bucket,
      "https://raw.githubusercontent.com/devicons/devicon/master/icons/b/b.svg",
    );
    expect(store.keys.size).toBe(1);
    expect(a?.key).toMatch(/^icons\/[0-9a-f]{64}\.svg$/);
    expect(b?.key).toBe(a?.key);
  });

  it("refuses redirects, huge files, scripts, misses and URLs off the allowlist", async () => {
    const fetched = serve((url) => {
      if (url.includes("redirect")) {
        return new Response(null, { status: 302, headers: { location: "https://evil.test/" } });
      }
      if (url.includes("huge")) {
        return new Response(`${SVG}${" ".repeat(64 * 1024)}`);
      }
      if (url.includes("script")) {
        return new Response(SVG.replace("<path", "<script>alert(1)</script><path"));
      }
      return new Response(utf8("not found"), { status: 404 });
    });
    const store = bucket();
    for (const url of [
      "https://svgl.app/library/redirect.svg",
      "https://svgl.app/library/huge.svg",
      "https://svgl.app/library/script.svg",
      "https://svgl.app/library/missing.svg",
      "https://evil.test/logo.svg",
    ]) {
      expect(await storeIcon(store.bucket, url)).toBeNull();
    }
    expect(fetched.length).toBe(4);
    expect(store.keys.size).toBe(0);
  });
});

describe("storeIconBytes", () => {
  it("refuses files over 64 KB and scripts, as a fetched icon would be", async () => {
    const store = bucket();
    expect(await storeIconBytes(store.bucket, utf8(`${SVG}${" ".repeat(64 * 1024)}`))).toBeNull();
    expect(
      await storeIconBytes(store.bucket, utf8(SVG.replace("<path", "<script/><path"))),
    ).toBeNull();
    expect((await storeIconBytes(store.bucket, utf8(SVG)))?.key).toMatch(
      /^icons\/[0-9a-f]{64}\.svg$/,
    );
    expect(store.keys.size).toBe(1);
  });
});

describe("nameKeys", () => {
  it("drops case, spaces and dots but keeps + and #", () => {
    expect(nameKeys("Better Auth")).toEqual(["betterauth"]);
    expect(nameKeys("C++")).toEqual(["c++"]);
    expect(nameKeys("C#")).toEqual(["c#"]);
  });

  it("also tries a name without a trailing js", () => {
    expect(nameKeys("Vue.js")).toEqual(["vuejs", "vue"]);
    expect(nameKeys("Nodejs")).toEqual(["nodejs", "node"]);
    expect(nameKeys("ts")).toEqual(["ts"]);
  });
});

const row = (name: string, url: string | null, iconKey: string) => ({
  name,
  url,
  iconKey,
  iconDarkKey: null,
  wide: false,
});

describe("matchIcons", () => {
  const rows = [
    row("vite", "https://svgl.app/library/vite.svg", "icons/vite.svg"),
    row("vue", "https://svgl.app/library/vue.svg", "icons/vue.svg"),
    row("githubactions", null, "icons/actions.svg"),
  ];

  it("takes the logo the URL names, else the one the name has", () => {
    expect(
      matchIcons(
        [
          { name: "Something", icon: "https://svgl.app/library/vite.svg" },
          { name: "GitHub Actions" },
          { name: "Vue.js", icon: "https://svgl.app/library/unknown.svg" },
          { name: "Unknown" },
        ],
        rows,
      ).map((item) => item.iconKey),
    ).toEqual(["icons/vite.svg", "icons/actions.svg", "icons/vue.svg", null]);
  });

  it("keeps each item's name and gives a missing logo no keys", () => {
    expect(matchIcons([{ name: "Unknown" }], rows)).toEqual([
      { name: "Unknown", iconKey: null, iconDarkKey: null, wide: false },
    ]);
  });
});
