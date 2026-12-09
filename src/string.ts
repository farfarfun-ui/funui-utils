export const removeLeftSpace = (str: string): string => str.replace(/^\s*/, "");

export const removeRightSpace = (str: string): string =>
  str.replace(/(\s*$)/g, "");

export const removeBothSidesSpace = (str: string): string =>
  str.replace(/^\s*|\s*$/g, "");

export const removeAllSpace = (str: string): string => str.replace(/\s*/g, "");

export const nameCamelize = (str: string): string => {
  const camelizeRE = /-(\w)/g;
  return str.replace(camelizeRE, (_, c) => (c ? c.toUpperCase() : ""));
};

export const nameHyphenate = (str: string): string => {
  const hyphenateRE = /\B([A-Z])/g;
  return str.replace(hyphenateRE, "-$1").toLowerCase();
};

export function subBefore(val: string, character: string): string {
  return typeof character === "string"
    ? val.substring(0, val.indexOf(character))
    : "";
}

export function subAfter(val: string, character: string): string {
  return typeof character === "string"
    ? val.substring(val.lastIndexOf(character) + character.length, val.length)
    : "";
}

export function subBothSides(val: string, character: string): string[] {
  return typeof character === "string"
    ? [subBefore(val, character), subAfter(val, character)]
    : [];
}

export function subBetween(
  val: string,
  before: string,
  after: string
): string {
  if (typeof before !== "string" || typeof after !== "string") return "";
  const rest = val.substring(val.indexOf(before) + before.length, val.length);
  return rest.substring(0, rest.indexOf(after));
}

export function subTextAddEllipsis(
  str: string | number,
  len = 3
): string {
  const s = str.toString();
  return s.length > len ? s.slice(0, len) + "..." : s;
}

export function splitNum(number: number): number[] | string {
  return number ? [...(number + "")].map(Number) : "";
}

export function hideTextAtIndex(
  text: string | number,
  index:
    | number
    | Array<number | unknown>
    | { start: number; end: number }
    | Array<{ start: number; end: number }>,
  symbol = "*"
): string {
  let str = typeof text === "number" ? text.toString() : String(text);
  const indices: any[] = Array.isArray(index) ? index : Array.of(index);
  const chars = str.split("");
  for (let i = 0; i < indices.length; i++) {
    const item = indices[i];
    if (
      item !== null &&
      typeof item === "object" &&
      !Array.isArray(item)
    ) {
      const { start, end } = item;
      if (start >= 0 && start < end) {
        chars.fill(symbol, start, end + 1);
      }
      continue;
    }
    if (typeof item === "number" && Number.isInteger(item) && item >= 0) {
      chars[item] = symbol;
    }
  }
  return chars.join("");
}

export function convertPath(path: string): string {
  const isExtendedLengthPath = /^\\\\\?\\/.test(path);
  const hasNonAscii = /[^\u0000-\u0080]+/.test(path);
  return isExtendedLengthPath || hasNonAscii ? path : path.replace(/\\/g, "/");
}
