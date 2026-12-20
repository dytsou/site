import prettier from 'prettier';

/** Formats generated TypeScript with the Prettier config that applies to its output path. */
export async function formatTypeScript(
  code: string,
  filePath: string
): Promise<string> {
  const config = await prettier.resolveConfig(filePath);
  return prettier.format(code, { ...config, filepath: filePath });
}
