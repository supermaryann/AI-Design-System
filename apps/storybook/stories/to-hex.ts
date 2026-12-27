/** Browsers report colors as numbers. This gives the form the token files use. */
export function toHex(color: string) {
  const [red = '', green = '', blue = ''] = color.match(/\d+/g) ?? [];
  return `#${[red, green, blue].map((part) => Number(part).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}
