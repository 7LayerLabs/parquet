import { cpSync, mkdtempSync, rmSync, symlinkSync, unlinkSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";

// Build the candidate in a fresh directory. The running server, offline copy
// and tracked data keep serving the previous edition until verification passes.
export function verifyEdition(prepare){
  const root=resolve(tmpdir());
  const dir=mkdtempSync(join(root,"parquet-verify-"));
  const modules=join(dir,"node_modules");
  let linked=false;
  try {
    for(const name of ["src","public","scripts","tests","package.json","package-lock.json","tsconfig.json","next.config.ts","eslint.config.mjs"]){
      cpSync(name,join(dir,name),{recursive:true});
    }
    symlinkSync(resolve("node_modules"),modules,process.platform==="win32"?"junction":"dir");
    linked=true;
    prepare(join(dir,"src","app","celtics"));
    function run(...args){
      execFileSync(process.execPath,args,{cwd:dir,stdio:"inherit",windowsHide:true,env:{...process.env,NEXT_TELEMETRY_DISABLED:"1"}});
    }
    run("--experimental-strip-types","scripts/scout.mjs","--check");
    run("node_modules/eslint/bin/eslint.js","src","--max-warnings=0");
    run("node_modules/next/dist/bin/next","build","--webpack");
    run("node_modules/typescript/bin/tsc","--noEmit");
    run("scripts/offline.cjs");
    run("tests/smoke.cjs","portable");
    run("tests/features.cjs","portable");
  } finally {
    if(linked) unlinkSync(modules);
    if(dirname(dir)===root && /^parquet-verify-[a-zA-Z0-9]{6}$/.test(basename(dir))){
      rmSync(dir,{recursive:true,force:true,maxRetries:3});
    }
  }
}
