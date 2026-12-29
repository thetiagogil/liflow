import path from "node:path";

/*
 * Which part of the app may import which. See docs/architecture.md.
 * A part that is not listed here may import everything.
 */
const mayImport = {
  modules: ["modules", "platform", "shared", "messages"],
  features: ["features", "modules", "platform", "shared", "messages"],
  platform: ["platform", "shared", "messages"],
  shared: ["shared", "messages"],
};

/** Splits a path inside `src` into its part, and its module if it has one. */
function locate(srcDir, file) {
  const [part, moduleName] = path.relative(srcDir, file).split(path.sep);

  return { part, moduleName: part === "modules" ? moduleName : undefined };
}

export const borders = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      part: "`{{from}}` can't import from `{{to}}`. See docs/architecture.md.",
      module: "The module `{{from}}` can't import the module `{{to}}`.",
    },
  },
  create(context) {
    const srcDir = path.join(context.cwd, "src");
    const from = locate(srcDir, context.filename);

    function check(source) {
      if (typeof source?.value !== "string") return;

      const target = source.value;
      const isAlias = target.startsWith("@/");
      if (!isAlias && !target.startsWith(".")) return;

      const to = locate(
        srcDir,
        isAlias
          ? path.join(srcDir, target.slice(2))
          : path.resolve(path.dirname(context.filename), target),
      );

      if (mayImport[from.part]?.includes(to.part) === false) {
        context.report({
          node: source,
          messageId: "part",
          data: { from: from.part, to: to.part },
        });
      } else if (from.moduleName && to.moduleName) {
        if (from.moduleName === to.moduleName) return;
        context.report({
          node: source,
          messageId: "module",
          data: { from: from.moduleName, to: to.moduleName },
        });
      }
    }

    return {
      ImportDeclaration: (node) => check(node.source),
      ImportExpression: (node) => check(node.source),
      ExportNamedDeclaration: (node) => check(node.source),
      ExportAllDeclaration: (node) => check(node.source),
    };
  },
};
