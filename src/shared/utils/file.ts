/** An answer that the browser saves as a file, and that nobody keeps. */
export function giveFile(name: string, type: string, content: string) {
  return new Response(content, {
    headers: {
      "Content-Type": `${type}; charset=utf-8`,
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
}
