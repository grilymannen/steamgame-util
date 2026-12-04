# steamgame utils

## a cli util to modify steam game directory contents

this is mostly my own project to ease the irritation of having to copy and paste certain file into directories of steam games manually. intended to be used for single files, not for larger collection of files

## how to use

to use the cli, you must first install the project:

```sh
git clone grilymannen/steamgame-util
npm install # or 'pnpm install' if using pnpm
```

then you can initiate the cli in the following way:

```sh
node src/index.ts
```

## built with

- **clack/prompts** for the fancy cli instructions
- **valibot** for validation and type safety
- **node-steam/vdf** for parsing vdf files (valve data format) into json
- **typescript** for static type checking
