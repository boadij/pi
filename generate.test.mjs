import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { discover, snapshot, render, replaceSection } from "./generate.mjs";

const repo = {owner:{login:"boadij"},private:false,visibility:"public",fork:false,name:"pi-test",id:12,default_branch:"main",stargazers_count:3,archived:false,topics:[]};
const manifest = {name:"pi-test",description:"A | B\n<C>",pi:{extensions:["index.ts"],skills:["skills"]}};
test("discovery filters private/forks/hub, classifies, ranks and propagates errors", async () => {
  const calls = [];
  const get = async (path) => {
    calls.push(path);
    if (path.startsWith("/users/")) return [repo,{...repo,name:"pi-private",private:true},{...repo,name:"pi-fork",fork:true},{...repo,name:"pi"},{...repo,id:13,name:"pi-other",stargazers_count:10},{...repo,id:14,name:"unrelated"}];
    if (path.includes("/unrelated/")) return null;
    return {type:"file",encoding:"base64",content:Buffer.from(JSON.stringify(manifest)).toString("base64")};
  };
  const items = await discover(get, {"12":"inactive"});
  const reg = snapshot(items, {}, "2026-12-11");
  assert.deepEqual(reg.items.map(p=>p.name), ["pi-other","pi-test"]);
  assert.deepEqual(reg.items[1].types, ["extension","skill"]);
  assert.equal(reg.items[1].status, "inactive");
  assert.equal(calls.length, 4);
  assert.match(render(reg), /A &#124; B &lt;C&gt;/);
  assert.deepEqual(snapshot(items, reg, "2026-12-12"), reg);
  assert.equal(snapshot(items, reg, "2026-12-18").verifiedOn, "2026-12-18");
  await assert.rejects(discover(async()=>{throw Error("HTTP 403")}, {}), /403/);
});
test("committed readme matches registry; markers fail closed", async () => {
  const reg = JSON.parse(await readFile("registry.json","utf8"));
  const readme = await readFile("README.md","utf8");
  assert.equal(replaceSection(readme,render(reg)),readme);
  assert.throws(()=>replaceSection("no markers","new"));
});
