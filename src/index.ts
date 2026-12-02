import * as p from '@clack/prompts';
import { parse } from '@node-steam/vdf';
import { readdirSync, readFileSync } from 'node:fs';
import { platform } from "node:os";
import * as path from 'node:path'

interface PromptOption {
  value: string;
  label: string;
}

const defaultwin32path = 'C:\\Program Files (x86)\\Steam'
const libpath = defaultwin32path + "\\steamapps\\"
const a = 'libraryfolders.vdf'

const iswindows = platform() === "win32";


const toOptions = (value: string): PromptOption => ({
  value, label: value
})

console.log(path.resolve('..'))
p.intro('Steam game utility')

if (!iswindows) {// Currently only works for windows, remove when posix is compatible
  p.cancel('This utility currently supports Windows only')
  process.exit(0)
}

const alldirs = readdirSync('..')
  .filter(i => !i.includes('.'))
  .map(toOptions);

const selecteddir = await p.select({
  message: "Select directory",
  options: alldirs
});

const allfiles = readdirSync(`../${String(selecteddir)}`)
  .filter(i => i.includes('.'))
  .map(toOptions);

const selectedfile = await p.select({
  message: "Select file",
  options: allfiles
})


const vdf = parse(readFileSync(libpath + a, { encoding: 'utf-8' }))
const folders = Object.values(vdf.libraryfolders)

let selectedpath
switch (folders.length) {
  case 0:
    break;
  case 1:
    p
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