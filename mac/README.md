# Pocket Pet for Mac

Pocket Pet is a floating companion for Apple silicon Macs running macOS 13 or later. Building requires Xcode Command Line Tools, the macOS SDK, Node.js 18 or later and npm. Run these commands from the repository root.

```sh
npm install --prefix mac --no-audit --no-fund --package-lock=false
./mac/build.sh
open "dist/mac/Pocket Pet.app"
```

The build uses the shared `src/` scripts, `src/names.json` and `assets/` illustrations to generate the offline page, menu portraits and Finder icon. It compiles the arm64 app, signs it locally, verifies the bundle and runs the native movement tests. Building does not install or start the app. The signature is ad hoc and the app is not notarized.

Right-click the character or use the menu-bar paw to choose a figure. Drag to move, double-click to hop, or choose **Play → Clap**. **Return to corner** restores the default position. Choose **Quit Pocket Pet** to exit.

The character artwork is subject to its respective credits and licenses. See the project’s artwork credits before redistributing the app.
