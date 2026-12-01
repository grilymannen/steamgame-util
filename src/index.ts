import * as p from '@clack/prompts';
import { readdirSync } from 'node:fs';
import { platform } from "node:os";

const defaultwin32path = 'C:\\Program Files (x86)\\Steam'
const path = defaultwin32path + "\\steamapps\\common"

const handlecancel = (v: string | typeof p.CANCEL_SYMBOL) => {
  if (p.isCancel(v)) {
    p.cancel()
    process.exit(0)
  }  
}

const toOptions = (o: string) => {
  return {value: o, label: o}
}

p.intro('Steam game util')

const alldirs = readdirSync('..')
  .filter(i => !i.includes('.'))
  .map(toOptions);

const selecteddir = await p.select({
  message: "Select directory",
  options: [
    ...alldirs
  ]
});

handlecancel(selecteddir)

const allfiles = readdirSync(`../${String(selecteddir)}`)
  .filter(i => i.includes('.'))
  .map(toOptions);

const selectedfile = await p.select({
  message: "Select file",
  options: allfiles
})

if (!(platform() == "win32")) {
  process.exit(0)
}

const allgames = readdirSync(path).map(toOptions)

const selectedgame = await p.autocomplete({
  message: "Select game",
  options: allgames
})

const usesubfolder = await p.confirm({
  message: "Subfolder?"
})

let sf;
if (usesubfolder) {
  sf = await p.text({
    message: "Type path to subfolder"
  })
}
console.log(`${path}\\${selectedgame}\\${sf}`)
p.outro("Done");