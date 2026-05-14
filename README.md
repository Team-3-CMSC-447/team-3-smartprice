# Smart Price

## About


## Environment
- Install Node.js -> `https://nodejs.org/en`. This gives you node, and NPM (node package manager).
- For VS Code, you may find the plugins `Pretty TypeScript Errors` and `Code Spell Checker` helpful.

## Installation
To install all dependencies, run `npm install` from the top level.
If you get an error, add the flag `--legacy-peer-deps`.


## Deployment

### Development Mode
Run `npm run dev` to start the app in development mode. Next supports `HMR` or `hot module replacement`,
meaning you can make changes to the app in your editor (VS Code) and automatically see the app update in your browser.
However, development mode can be quite slow and doesn't strictly check for some issues.
In development mode, pages have to be compiled every time you open them (slow)!

### Production Mode
Run `npm run build` to build the app for production mode. Then, run `npm run start` to launch the app. Unlike development mode,
changes will not be automatically reflected in production mode -- you need to stop, rebuild, and restart the app for every change(s).
In production mode, Next.js will compile everything for every page (`build`) ahead of time, and run TypeScript checks.

### Install Jest
Run `npm install --save-dev ts-jest @types/jest jest-environment-jsdom` to make sure all required packages are installed.

### Test through Jest
Run `npx jest searchHistory` to run the unit tests.


## Technology

### App Router
We are using the app router in Next.js 16, so creating new pages or "routes" is super easy. Just create a folder under `/app`, and the relative path
of that folder will be the URL path. Put a `page.tsx` file into that folder, and that's the page that will be rendered for your path!
E.g. `/app/hello` and `/app/hello/page.tsx` show up at `http://localhost:3000/hello`.

### TypeScript
JavaScript is not a typed language, but we want the advantages of typing for our project (since we are a group of many people writing to the same codebase).
TypeScript is a tool that runs on top of JavaScript. It only runs during the compile stage, and whatever you write in TypeScript gets converted into JavaScript.
Once built, the app is solely in JavaScript, and all the typing information is lost. Typing is only useful to us in development anyways.
TypeScript will run during the `build` process and check for any type errors.


## Resources

### React.js
- FireShip video: `https://youtu.be/Tn6-PIqc4UM`
- Official docs: `https://react.dev/learn`

### Next.js
- FireShip video: `https://youtu.be/Sklc_fQBmcs`
- Official docs (very helpful): `https://nextjs.org/docs`

### TypeScript

### Contact Information
- Contact example.email@email.com for any problems or issues with the app.
- Official docs: `https://www.typescriptlang.org/docs/handbook/2/basic-types.html`
