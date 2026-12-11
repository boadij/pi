import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const types = ["extensions","skills","prompts","themes"];
const start = "<!-- BEGIN PI PROJECTS -->", end = "<!-- END PI PROJECTS -->";

export function eligible(r) { return r.owner?.login === "boadij" && r.private === false && r.visibility === "public" && !r.fork && !["pi","boadij"].includes(r.name); }

export function project(r, p, overrides) {
  const resources = types.filter(key => Array.isArray(p?.pi?.[key]) && p.pi[key].length).map(key => ({extensions:"extension",skills:"skill",prompts:"prompt",themes:"theme"})[key]);
  if (!resources.length && Array.isArray(p?.keywords) && p.keywords.includes("pi-package")) resources.push("package");
  if (!resources.length && r.topics?.includes("pi-project")) resources.push("tool");
  if (!resources.length) return null;
  if (!Number.isSafeInteger(r.id) || !Number.isSafeInteger(r.stargazers_count) || r.stargazers_count < 0 || typeof r.archived !== "boolean" || !/^[a-zA-Z0-9_.-]+$/.test(r.name)) throw Error("Invalid repository metadata: " + r.name);
  const item = {id:r.id,name:r.name,repo:"https://github.com/boadij/"+r.name,types:resources,summary:typeof p?.description==="string" && p.description.trim() ? p.description : r.description || "",stars:r.stargazers_count,archived:r.archived};
  if (typeof p?.name === "string") item.packageName=p.name;
  if (typeof p?.version === "string") item.sourceVersion=p.version;
  if (r.archived) item.status="archived";
  else if (Object.hasOwn(overrides,String(r.id))) item.status=overrides[String(r.id)];
  return item;
}

export function sorted(items) {return items.sort((a,b)=>b.stars-a.stars || a.name.localeCompare(b.name,"en"));}

export function cell(value) {return String(value).replace(/[\r\n]+/g," ").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\\/g,"&#92;").replace(/\|/g,"&#124;").replace(/([`*_[\]])/g,"\\$1");}

export function replaceSection(readme,section) {
  const a=readme.indexOf(start), b=readme.indexOf(end);
  if(a<0 || b<a || readme.indexOf(start,a+start.length)>=0 || readme.indexOf(end,b+end.length)>=0) throw Error("Expected exactly one ordered project section");
  return readme.slice(0,a+start.length)+"\n\n"+section+"\n\n"+readme.slice(b);
}

export function render(registry) {
  const items=registry.items;
  return ["**"+items.length+" projects · "+items.reduce((sum,p)=>sum+p.stars,0)+" GitHub stars**","","| Project | Description | Type | Stars | Status |","| --- | --- | --- | ---: | --- |",...items.map(p=>"| ["+cell(p.name)+"]("+p.repo+") | "+cell(p.summary)+" | "+p.types.join(", ")+" | "+p.stars+" | "+(p.status??"") +" |"),"","Last verified: "+registry.verifiedOn+" (UTC)."].join("\n");
}

export function snapshot(items, previous, today) {
  sorted(items);
  const unchanged=JSON.stringify(items)===JSON.stringify(previous.items);
  const age=Date.parse(today)-Date.parse(previous.verifiedOn);
  return {$schema:"./registry.schema.json",name:"pi",homepage:"https://github.com/boadij/pi",description:"Open-source extensions, skills and tools for the Pi coding agent.",verifiedOn:unchanged && age>=0 && age<7*86400000?previous.verifiedOn:today,items};
}

async function get(path, missing = false) {
  const response = await fetch("https://api.github.com" + path, {
    headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
    signal: AbortSignal.timeout(30000)
  });
  if (missing && response.status === 404) return null;
  if (!response.ok) throw Error(path + ": HTTP " + response.status);
  return response.json();
}

export async function discover(getJson, overrides) {
  const items = [];
  for (let page = 1; ; page++) {
    const repos = await getJson("/users/boadij/repos?type=owner&per_page=100&page=" + page);
    if (!Array.isArray(repos)) throw Error("Invalid repository listing");
    for (const repo of repos.filter(eligible)) {
      const file = await getJson("/repos/boadij/" + encodeURIComponent(repo.name) + "/contents/package.json?ref=" + encodeURIComponent(repo.default_branch), true);
      if (file && (file.type !== "file" || file.encoding !== "base64" || typeof file.content !== "string")) throw Error("Invalid manifest response: " + repo.name);
      const manifest = file ? JSON.parse(Buffer.from(file.content, "base64").toString("utf8")) : null;
      if (file && (!manifest || typeof manifest !== "object" || Array.isArray(manifest))) throw Error("Invalid manifest: " + repo.name);
      const item = project(repo, manifest, overrides);
      if (item) items.push(item);
    }
    if (repos.length < 100) break;
  }
  if (new Set(items.map(item => item.id)).size !== items.length) throw Error("Duplicate repository IDs");
  return items;
}

async function main() {
  const previous = JSON.parse(await readFile("registry.json", "utf8"));
  const overrides = JSON.parse(await readFile("overrides.json", "utf8"));
  const readme = await readFile("README.md", "utf8");
  const registry = snapshot(await discover(get, overrides), previous, new Date().toISOString().slice(0,10));
  const nextReadme = replaceSection(readme, render(registry));
  await writeFile("registry.json", JSON.stringify(registry, null, 2) + "\n");
  await writeFile("README.md", nextReadme);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
