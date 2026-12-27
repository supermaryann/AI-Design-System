# AI-Design-System
Design system created with AI by Mary Ann S Lewis

One component set for responsive web, iOS and Android, built with Expo, React Native and Uniwind.

## Run it

Needs Node 22.18 or later and pnpm (run `corepack enable` once if you don't have it).

```sh
pnpm install
pnpm web       # or: pnpm ios, pnpm android
pnpm storybook # components and their usage docs, web only
pnpm tokens    # after you change a token file
pnpm check     # before you open a pull request
```

`pnpm ios` needs Xcode on a Mac. `pnpm android` needs Android Studio.

Rules and project structure are in [CLAUDE.md](CLAUDE.md).
