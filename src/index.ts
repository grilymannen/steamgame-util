import * as p from '@clack/prompts';
import * as v from 'valibot';
import { parse } from '@node-steam/vdf';
import { readdirSync, readFileSync } from 'node:fs';
import { platform } from "node:os";
import * as path from 'node:path'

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

const defaultwin32path = 'C:\\Program Files (x86)\\Steam'
const libpath = defaultwin32path + "\\steamapps\\"
const libconst = 'libraryfolders.vdf'

const iswindows = platform() === "win32";

const toOptions = (value: string): PromptOption => ({
  value, label: value
})

function handleCancel(value: string | typeof p.CANCEL_SYMBOL) {
  try {
    v.parse(v.string(), value)
  } catch (err) {
    p.cancel(err.message)
    process.exit(0)
  }
}

p.intro('Steam game utility')

if (!iswindows) {// Currently only works for windows, remove when posix is compatible
  p.cancel('This utility currently supports Windows only')
  process.exit(0)
}

const alldirs = readdirSync(path.resolve('..'))
  .filter(i => !i.includes('.'))
  .map(toOptions);

const selecteddir = await p.select({
  message: "Select directory",
  options: alldirs
});

handleCancel(selecteddir)

const allfiles = readdirSync(`../${String(selecteddir)}`)
  .filter(i => i.includes('.'))
  .map(toOptions);

const selectedfile = await p.select({
  message: "Select file",
  options: allfiles
})

const vdf = v.parse(VDFSchema, parse(readFileSync(libpath + libconst, { encoding: 'utf-8' })))
const folders = Object.values(vdf.libraryfolders)

let selectedpath
switch (folders.length) {
  case 0:
    break;
  case 1:
    selectedpath = folders[0].path
    break;
  case 2:
  case 3:
    selectedpath = await p.select({
      message: "Found multiple libraries, select the library where you want to search for games",
      options: folders.map((i) => toOptions(i.path))
    })
    break;
}
const allgames = readdirSync(path.join(selectedpath, "steamapps", "common")).map(toOptions)

const selectedgame = await p.autocomplete({
  message: "Select game",
  options: allgames
})

const usesubfolder = await p.confirm({
  message: "Subfolder?"
})

let sf = "";
if (usesubfolder) {
  sf = await p.text({
    message: "Type path to subfolder"
  }) 
}
console.log(path.join(selectedpath, selectedgame, sf))
p.outro("Done");