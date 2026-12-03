// Allow all build scripts (esbuild, etc.)
function readPackage(pkg) {
  return pkg;
}

module.exports = { hooks: { readPackage } };
