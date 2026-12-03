import * as path from 'node:path';
import { cwd } from 'node:process';
import { platform } from "node:os";
import {
  copyFileSync,
  existsSync,
  readdirSync,
  readFileSync,
} from 'node:fs';

import * as p from '@clack/prompts';
import * as v from 'valibot';
import { parse } from '@node-steam/vdf';

interface PromptOption {
  value: string;
  label: string;
}


const VDFSchema = v.object({
  libraryfolders: v.record(
    v.string(),
    v.object({
      path: v.pipe(v.string(), v.nonEmpty()),
      apps: v.record(v.string(), v.number()),
    })
  ),
});

type SteamLibrary = v.InferOutput<typeof VDFSchema>

const defaultwin32path = String.raw`C:\Program Files (x86)\Steam`
const steampaths = ["steamapps", "common"] as const
const libpath = path.join(defaultwin32path, steampaths[0])
const libfoldersfile = 'libraryfolders.vdf'

const iswindows = platform() === "win32";

const toOptions = (value: string): PromptOption => ({
  value, label: value
})

function handleCancel(value: string | typeof p.CANCEL_SYMBOL) {
  if (p.isCancel(value)) {
    p.cancel("Process canceled.")
    process.exit(0)
  }
  return value;
}

p.intro('Steam game utility')

if (!iswindows) {// Currently only works for windows, remove when posix is compatible
  p.cancel('This utility currently supports Windows only')
  process.exit(0)
}
const alldirs = readdirSync(path.resolve('..'))
  .filter(i => !i.includes('.'))
  .map(toOptions);

const selecteddir = handleCancel(await p.select({
  message: "Select directory",
  options: alldirs
}))

const allfiles = readdirSync(path.join('..', selecteddir))
  .filter(i => i.includes('.'))
  .map(toOptions);

const selectedfile = await p.select({
  message: "Select file",
  options: allfiles
})

handleCancel(selectedfile)

const vdf = v.parse(VDFSchema, parse(readFileSync(path.join(libpath, libfoldersfile), { encoding: 'utf-8' })))
const folders = Object.values(vdf.libraryfolders)

let selectedpath;
switch (folders.length) {
  case 0:
    selectedpath = handleCancel(await p.text({
      message: "No Steam libraries found. Enter the path to libraryfolders.vdf:"
    }))
    break;
  case 1:
    selectedpath = handleCancel(folders[0]!.path)
    break;
  default:
    selectedpath = handleCancel(await p.select({
      message: "Found multiple libraries, select the directory where you want to search for games",
      options: folders.map((i) => toOptions(i.path))
    }))
    
    break;
}
const allgames = readdirSync(path.join(selectedpath, ...steampaths)).map(toOptions)

const selectedgame = handleCancel(await p.autocomplete({
  message: "Select game",
  options: allgames
}))

const usesubfolder = await p.confirm({
  message: "Subfolder?",
  initialValue: false,
  vertical: true
})

let sf = "";
if (usesubfolder) {
  sf = handleCancel(await p.text({
    message: "Type path to subfolder"
  })) 
}
const targetpathfull = path.join(selectedpath, ...steampaths, selectedgame, sf)
const target = {
  path: targetpathfull,
  exists: existsSync(targetpathfull),
}

const file = path.join(cwd(), path.resolve()) // Fix
console.log(`Target: "${target.path}" ${target.exists ? "" : "does not"} exist`) // Remove later



await p.tasks([// Examples, remove later
  {
    title: "First task",
    task: async () => {
      console.log("Starting first task...");
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log("First task completed!");
    }
  },
  {
    title: "Second task",
    task: async () => {
      console.log("Starting second task...");
      await new Promise(resolve => setTimeout(resolve, 1500));
      console.log("Second task completed!");
    }
  }
]);

p.outro("Done");