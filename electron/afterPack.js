const path = require("path");
const { execFileSync } = require("child_process");

exports.default = async function afterPack(context) {
  if (context.electronPlatformName !== "win32") return;
  const exeName = `${context.packager.appInfo.productFilename}.exe`;
  const exePath = path.join(context.appOutDir, exeName);
  const icoPath = path.resolve(__dirname, "..", "assets", "icon.ico");
  const rceditBin = path.resolve(
    __dirname,
    "..",
    "node_modules",
    "rcedit",
    "bin",
    "rcedit-x64.exe"
  );

  execFileSync(rceditBin, [
    exePath,
    "--set-icon",
    icoPath,
    "--set-version-string",
    "ProductName",
    "Death Note",
    "--set-version-string",
    "FileDescription",
    "Death Note",
    "--set-version-string",
    "CompanyName",
    "Death Note",
  ]);
  console.log(`[afterPack] Embedded icon into ${exePath}`);
};
