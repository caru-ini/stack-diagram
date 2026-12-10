// Fills the icons table and gives posts without a logo theirs. Run as described in README.md.
import { spawn } from "node:child_process";
import { lstat, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { Client } from "pg";
import { z } from "zod";

import {
  matchIcons,
  nameKeys,
  storeIcon,
  storeIconBytes,
} from "../src/features/submit/server/icons.ts";
import type { StackItem } from "../src/lib/db/schema.ts";

const BUCKET = "stack-diagram-gallery";
const SVGL_API = "https://api.svgl.app";
const SVGL_REPO = "https://codeload.github.com/pheralb/svgl/tar.gz/refs/heads/main";
const SVGL_LIBRARY = "https://svgl.app/library/";
const UPLOADS = 6;

type Logo = { url: string; darkUrl: string | null };
type Stored = { key: string; wide: boolean };

// Names svgl lacks or titles otherwise, with the logos the skill's fetch_icons.py picks for them.
const EXTRA: Record<string, Logo> = {
  "GitHub Actions": {
    url: "https://raw.githubusercontent.com/devicons/devicon/master/icons/githubactions/githubactions-original.svg",
    darkUrl: null,
  },
  "GitHub Issues": {
    url: "https://svgl.app/library/github_light.svg",
    darkUrl: "https://svgl.app/library/github_dark.svg",
  },
  Mailgun: {
    url: "https://cdn.jsdelivr.net/gh/gilbarbara/logos/logos/mailgun-icon.svg",
    darkUrl: null,
  },
  MCP: {
    url: "https://svgl.app/library/model-context-protocol-light.svg",
    darkUrl: "https://svgl.app/library/model-context-protocol-dark.svg",
  },
  OAuth: {
    url: "https://raw.githubusercontent.com/devicons/devicon/master/icons/oauth/oauth-original.svg",
    darkUrl: null,
  },
  "cert-manager": {
    url: "https://raw.githubusercontent.com/cncf/artwork/bffd512a8b625f15cf5f8e0427469380b5768e90/projects/cert-manager/icon/color/cert-manager-icon-color.svg",
    darkUrl:
      "https://raw.githubusercontent.com/cncf/artwork/bffd512a8b625f15cf5f8e0427469380b5768e90/projects/cert-manager/icon/white/cert-manager-icon-white.svg",
  },
};

const svglEntry = z.object({
  title: z.string(),
  route: z.union([z.string(), z.object({ light: z.string(), dark: z.string() })]),
});

const key = (name: string) => nameKeys(name)[0] ?? "";

async function svglLogos() {
  const response = await fetch(SVGL_API);
  if (!response.ok) {
    throw new Error(
      `svgl answered ${response.status}; retry in ${response.headers.get("retry-after") ?? "a few minutes"} s`,
    );
  }
  const logos = new Map<string, Logo | null>();
  for (const raw of z.array(z.unknown()).parse(await response.json())) {
    const entry = svglEntry.safeParse(raw);
    const name = entry.success ? key(entry.data.title) : "";
    if (!entry.success || !name) {
      continue;
    }
    const { route } = entry.data;
    const logo =
      typeof route === "string"
        ? { url: route, darkUrl: null }
        : { url: route.light, darkUrl: route.dark };
    // A title svgl gives to more than one logo could be either brand, so it gets none.
    logos.set(name, logos.has(name) ? null : logo);
  }
  return new Map([...logos].flatMap(([name, logo]) => (logo ? [[name, logo] as const] : [])));
}

function run(command: string, args: string[]) {
  return new Promise<void>((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "ignore", "inherit"] });
    child.on("error", reject);
    child.on("exit", (code) =>
      code === 0 ? resolve() : reject(new Error(`${command} exited with ${code}`)),
    );
  });
}

// svgl's files come from its GitHub repository in one download, not from svgl.app one by one.
async function downloadSvgl(dir: string) {
  const response = await fetch(SVGL_REPO);
  if (!response.ok) {
    throw new Error(`svgl repository download answered ${response.status}`);
  }
  const archive = join(dir, "svgl.tar.gz");
  const root = join(dir, "svgl");
  await writeFile(archive, new Uint8Array(await response.arrayBuffer()));
  await mkdir(root);
  await run("tar", ["-xzf", archive, "-C", root, "--strip-components=1"]);
  return join(root, "static", "library");
}

async function readSvgl(library: string, url: string) {
  const name = url.slice(SVGL_LIBRARY.length);
  if (!/^[\w.-]+$/.test(name)) {
    return null;
  }
  const file = join(library, name);
  // A symlink in the archive could point at any file on this machine.
  const stat = await lstat(file).catch(() => null);
  return stat?.isFile() ? new Uint8Array(await readFile(file)) : null;
}

async function eachLimited<T>(items: T[], limit: number, task: (item: T) => Promise<void>) {
  const queue = [...items];
  const worker = async () => {
    for (let item = queue.shift(); item !== undefined; item = queue.shift()) {
      await task(item);
    }
  };
  await Promise.all(Array.from({ length: limit }, worker));
}

async function main() {
  const logos = await svglLogos();
  for (const [name, logo] of Object.entries(EXTRA)) {
    logos.set(key(name), logo);
  }

  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  const dir = await mkdtemp(join(tmpdir(), "icons-"));
  try {
    const { rows: known } = await db.query<{ url: string; key: string; wide: boolean }>(`
      select url, icon_key as key, wide from icons where url is not null
      union all
      select dark_url, icon_dark_key, wide from icons where dark_url is not null
    `);
    const stored = new Map<string, Stored>(known.map((row) => [row.url, row]));

    const wanted = [...logos.values()].flatMap((logo) =>
      logo.darkUrl === null ? [logo.url] : [logo.url, logo.darkUrl],
    );
    const fresh = [...new Set(wanted)].filter((url) => !stored.has(url));
    const library = fresh.some((url) => url.startsWith(SVGL_LIBRARY))
      ? await downloadSvgl(dir)
      : null;
    let failed = 0;
    await eachLimited(fresh, UPLOADS, async (url) => {
      const bucket = {
        // Keys are content hashes, so storing a file twice only rewrites the same bytes.
        head: async () => null,
        put: async (
          objectKey: string,
          value: Uint8Array,
          options: { httpMetadata: { contentType: string } },
        ) => {
          const file = join(dir, objectKey.replace("/", "-"));
          await writeFile(file, value);
          const { contentType } = options.httpMetadata;
          const target = `${BUCKET}/${objectKey}`;
          const args = ["r2", "object", "put", target, "--file", file, "--remote"];
          await run("wrangler", [...args, "--content-type", contentType]);
        },
      };
      const store = async () => {
        if (library === null || !url.startsWith(SVGL_LIBRARY)) {
          return storeIcon(bucket, url);
        }
        const bytes = await readSvgl(library, url);
        return bytes ? storeIconBytes(bucket, bytes) : null;
      };
      const icon = await store().catch((error: unknown) => {
        console.error(url, error);
        return null;
      });
      if (icon) {
        stored.set(url, icon);
      } else {
        failed += 1;
        console.log(`skipped ${url}`);
      }
    });
    console.log(`${fresh.length - failed} files stored, ${failed} skipped`);

    const rows = [...logos].flatMap(([name, logo]) => {
      const light = stored.get(logo.url);
      const dark = logo.darkUrl === null ? undefined : stored.get(logo.darkUrl);
      return light ? [{ name, logo, light, dark }] : [];
    });
    const columns = [
      rows.map((row) => row.name),
      rows.map((row) => row.logo.url),
      rows.map((row) => (row.dark ? row.logo.darkUrl : null)),
      rows.map((row) => row.light.key),
      rows.map((row) => row.dark?.key ?? null),
      rows.map((row) => row.light.wide),
    ];
    const upserted = await db.query(
      `insert into icons (name, url, dark_url, icon_key, icon_dark_key, wide)
       select * from unnest($1::text[], $2::text[], $3::text[], $4::text[], $5::text[], $6::boolean[])
       on conflict (name) do update set
         url = excluded.url, dark_url = excluded.dark_url, icon_key = excluded.icon_key,
         icon_dark_key = excluded.icon_dark_key, wide = excluded.wide, updated_at = now()
       where (icons.url, icons.dark_url, icons.icon_key, icons.icon_dark_key, icons.wide)
         is distinct from (excluded.url, excluded.dark_url, excluded.icon_key, excluded.icon_dark_key, excluded.wide)`,
      columns,
    );
    console.log(`${upserted.rowCount} names added or changed`);

    // A name svgl and the list above lack keeps the logo published posts use most for it.
    const { rows: used } = await db.query<{ stack: StackItem[] }>(
      `select stack from stacks where status = 'published'`,
    );
    const tally = new Map<string, number>();
    const best = new Map<string, { item: StackItem; count: number }>();
    for (const item of used.flatMap((row) => row.stack)) {
      const name = key(item.name);
      if (!name || item.iconKey === null || logos.has(name)) {
        continue;
      }
      const pair = `${name} ${item.iconKey}`;
      const count = (tally.get(pair) ?? 0) + 1;
      tally.set(pair, count);
      if (count > (best.get(name)?.count ?? 0)) {
        best.set(name, { item, count });
      }
    }
    const fromPosts = [...best].map(([name, { item }]) => ({ name, item }));
    const inserted = await db.query(
      `insert into icons (name, icon_key, icon_dark_key, wide)
       select * from unnest($1::text[], $2::text[], $3::text[], $4::boolean[])
       on conflict (name) do nothing`,
      [
        fromPosts.map((row) => row.name),
        fromPosts.map((row) => row.item.iconKey),
        fromPosts.map((row) => row.item.iconDarkKey),
        fromPosts.map((row) => row.item.wide),
      ],
    );
    console.log(`${inserted.rowCount} names taken from posts`);

    const { rows: table } = await db.query<{
      name: string;
      url: string | null;
      iconKey: string;
      iconDarkKey: string | null;
      wide: boolean;
    }>(`select name, url, icon_key as "iconKey", icon_dark_key as "iconDarkKey", wide from icons`);
    const { rows: posts } = await db.query<{ id: string; stack: StackItem[] }>(
      `select id, stack from stacks
       where exists (select 1 from jsonb_array_elements(stack) i where i->>'iconKey' is null)`,
    );
    let updated = 0;
    for (const post of posts) {
      const found = matchIcons(
        post.stack.map((item) => ({ name: item.name })),
        table,
      );
      const next = post.stack.map((item, i) =>
        item.iconKey === null && found[i]?.iconKey ? found[i] : item,
      );
      if (next.every((item, i) => item === post.stack[i])) {
        continue;
      }
      // Only if the post is unchanged since it was read.
      const result = await db.query(
        `update stacks set stack = $1::jsonb where id = $2 and stack = $3::jsonb`,
        [JSON.stringify(next), post.id, JSON.stringify(post.stack)],
      );
      updated += result.rowCount ?? 0;
    }
    console.log(`${updated} of ${posts.length} posts without some logo got one`);
  } finally {
    await db.end();
    await rm(dir, { recursive: true, force: true });
  }
}

await main();
