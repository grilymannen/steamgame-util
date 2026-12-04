#!/usr/bin/env node

import * as path from "node:path";
import { cwd } from "node:process";
import { platform } from "node:os";
import {
  copyFileSync,
  Dirent,
  existsSync,
  readdirSync,
  readFileSync
} from "node:fs";

import * as p from "@clack/prompts";
import * as v from "valibot";
import { parse } from "@node-steam/vdf";

interface PromptOption {
  value: string;
  label: string;
}

const VDFSchema = v.object({
  libraryfolders: v.record(
    v.string(),
    v.object({
      path: v.pipe(v.string(), v.nonEmpty()),
      apps: v.record(v.string(), v.number())
    })
  )
});

type SteamLibrary = v.InferOutput<typeof VDFSchema>;

const defaultwin32path = String.raw`C:\Program Files (x86)\Steam`;
const steampaths = ["steamapps", "common"] as const;
const libpath = path.join(defaultwin32path, steampaths[0]);
const libfoldersfile = "libraryfolders.vdf";

const iswindows = platform() === "win32";

const toOptions = (value: string): PromptOption => ({
  value,
  label: value
});

function handleCancel(value: string | typeof p.CANCEL_SYMBOL) {
  if (p.isCancel(value)) {
    p.cancel("Process canceled.");
    process.exit(0);
  }
  return value;
}

p.intro("Steam game utility");

if (!iswindows) {
  // Currently only works for windows, remove when posix is compatible
  p.cancel("This utility currently supports Windows only");
  process.exit(0);
}

const prompt = v.parse(
  v.object({
    directory: v.string(),
    file: v.string()
  }),
  await p.group({
    directory: () =>
      p.path({
        message: "Select your directory",
        directory: true
      }),
    file: ({ results }) =>
      p.autocomplete({
        message: "Select file to copy",
        options: readdirSync(results.directory ?? cwd(), {
          withFileTypes: true
        })
          .filter((d) => d.isFile())
          .map((d) => toOptions(d.name))
      })
  })
);

const vdf = v.parse(
  VDFSchema,
  parse(readFileSync(path.join(libpath, libfoldersfile), { encoding: "utf-8" }))
);
const folders = Object.values(vdf.libraryfolders);

let selectedpath;
switch (folders.length) {
  case 0:
    selectedpath = handleCancel(
      await p.text({
        message:
          "No Steam libraries found. Enter the path to libraryfolders.vdf:"
      })
    );
    break;
  case 1:
    selectedpath = handleCancel(folders[0]!.path);
    break;
  default:
    selectedpath = handleCancel(
      await p.select({
        message:
          "Found multiple libraries, select the directory where you want to search for games",
        options: folders.map((i) => toOptions(i.path))
      })
    );

    break;
}
const allgames = readdirSync(path.join(selectedpath, ...steampaths)).map(
  toOptions
);

const selectedgame = handleCancel(
  await p.autocomplete({
    message: "Select game",
    options: allgames
  })
);

const usesubfolder = await p.confirm({
  message: "Subfolder?",
  vertical: true
});

let sf = "";
if (usesubfolder) {
  sf = handleCancel(
    await p.path({
      message: "Type path to subfolder",
      root: path.join(selectedpath, ...steampaths, selectedgame),
      directory: true
    })
  );
}
const targetpathfull = sf;
const target = {
  path: targetpathfull,
  exists: existsSync(targetpathfull)
};
const sourcepathfull = path.join(prompt.directory, prompt.file);
const source = {
  path: sourcepathfull,
  exists: existsSync(targetpathfull)
};
[source, target].forEach((i) =>
  console.log(`Directory: "${i.path}" ${i.exists ? "" : "does not "}exist`)
);

await p.tasks([
  // Examples, remove later
  {
    title: "Copying file",
    task: () => {
      try {
        copyFileSync(source.path, path.join(target.path, prompt.file));
      } catch (err) {
        console.log(err);
      }
    }
  }
]);

p.outro("Done");
