import { removeAllSpace } from "./string";
import type { isParams } from "./types";

const toString = Object.prototype.toString;

export function is(val: unknown, type: string): boolean {
  return toString.call(val) === `[object ${type}]`;
}

export function isObject(val: any): val is Record<any, any> {
  return val !== null && is(val, "Object");
}

export function isPlainObject(val: unknown): val is Record<string, any> {
  if (toString.call(val) !== "[object Object]") return false;
  const proto = Object.getPrototypeOf(val);
  return proto === null || proto === Object.getPrototypeOf({});
}

export function isDef<T = unknown>(val?: T): val is T {
  return typeof val !== "undefined";
}

export function isUnDef<T = unknown>(val?: T): val is T {
  return !isDef(val);
}

export function isNull(val: unknown): val is null {
  return val === null;
}

export function isNullAndUnDef(val: unknown): val is null | undefined {
  return isNull(val) && isUnDef(val);
}

export function isNullOrUnDef(val: unknown): val is null | undefined {
  return isNull(val) || isUnDef(val);
}

export function isDate(val: unknown): val is Date {
  return is(val, "Date");
}

export function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function isNumber(val: unknown): val is number {
  return is(val, "Number");
}

export function isString(val: unknown): val is string {
  return is(val, "String");
}

export function isFunction(val: unknown): val is Function {
  return typeof val === "function";
}

export function isBoolean(val: unknown): val is boolean {
  return is(val, "Boolean");
}

export function isRegExp(val: unknown): val is RegExp {
  return is(val, "RegExp");
}

export function isArray(val: any): val is Array<any> {
  return Boolean(val && Array.isArray(val));
}

export function isEmpty<T = unknown>(val: T): boolean {
  if (isArray(val) || isString(val)) {
    return val.length === 0;
  }
  if (val instanceof Map || val instanceof Set) {
    return val.size === 0;
  }
  if (isObject(val)) {
    return Object.keys(val).length === 0;
  }
  return false;
}

export function isAllEmpty<T = unknown>(val: T): boolean {
  return Boolean(isEmpty(val) || isNullOrUnDef(val));
}

export function isPromise<T = any>(val: unknown): val is Promise<T> {
  if (!val || !(typeof val === "object" || typeof val === "function")) {
    return false;
  }
  const candidate = val as any;
  return (
    candidate instanceof Promise ||
    (isFunction(candidate.then) &&
      isFunction(candidate.catch) &&
      (toString.call(candidate) === "[object Promise]" ||
        candidate.constructor?.name === "Promise"))
  );
}

export function isJSON(str: string): boolean {
  if (isString(str)) {
    try {
      const obj = JSON.parse(str);
      return Boolean(isObject(obj) && obj);
    } catch {
      return false;
    }
  }
  return false;
}

export function isWindow(val: any): val is Window {
  return typeof window !== "undefined" && is(val, "Window");
}

export function isElement(val: unknown): val is Element {
  return isObject(val) && Boolean((val as any).tagName);
}

export const isBase64 = (val: string): boolean => {
  if (val === "" || val.trim() === "") return false;
  try {
    return btoa(atob(val)) === val;
  } catch {
    return false;
  }
};

export const isHex = (val: string): boolean =>
  /^#[a-fA-F0-9]{3}$|#[a-fA-F0-9]{6}$/.test(val);

export const isRgb = (val: string): boolean =>
  /^rgb\((\s*\d+\s*,?){3}\)$/.test(val);

export const isRgba = (val: string): boolean =>
  /^rgba\((\s*\d+\s*,\s*){3}\s*\d(\.\d+)?\s*\)$/.test(val);

export const isServer = typeof window === "undefined";
export const isClient = !isServer;
export const isBrowser = typeof document !== "undefined";

export function isUrl(path: string): boolean {
  const reg =
    "^(?:(https?|ftp|rtsp|mms|ws|wss):\\/\\/)?(?:\\S+(?::\\S*)?@)?(?:(?:localhost)|(?:[1-9]\\d{0,2}(?:\\.\\d{1,3}){3})|(?:$[0-9a-fA-F:]+$)|(?:(?:[a-zA-Z0-9-_]+\\.)+[a-zA-Z]{2,63}))(?::\\d{1,5})?(?:[/?#]\\S*)?$";
  return new RegExp(reg, "i").test(path);
}

export function isPhone(phone: string): boolean {
  return /^[1](([3][0-9])|([4][0,1,4-9])|([5][0-3,5-9])|([6][2,5,6,7])|([7][0-8])|([8][0-9])|([9][0-3,5-9]))[0-9]{8}$/.test(
    phone
  );
}

export function isEmail(email: string): boolean {
  return /^\w+([-+.]\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/.test(email);
}

export function isQQ(qq: string | number): boolean {
  return /^[1-9][0-9]{4,12}$/.test(qq.toString());
}

export function isPostCode(code: string | number): boolean {
  return /^[1-9][0-9]{5}$/.test(code.toString());
}

export function hasCNChars(str: string, params?: isParams): boolean {
  const base = "[\u4E00-\u9FFF";
  const punctuation =
    "\u3002\uFF1B\uFF0C\uFF1A\u201C\u201D\uFF08\uFF09\u3001\uFF1F\u300A\u300B\uFF01\u3010\u3011\uFFE5";
  if (params?.pure) {
    str = removeAllSpace(str);
  }
  const body = params?.unicode
    ? `${base}${punctuation}${params.unicode}]`
    : params?.replaceUnicode
      ? `${base}${params.replaceUnicode}]`
      : `${base}${punctuation}]`;
  const reg = params?.all
    ? new RegExp(`(^${body}+$)`, "g")
    : new RegExp(`(${body}+)`, "g");
  return reg.test(str);
}

export function isLowerCase(str: string): boolean {
  return /^[a-z]+$/.test(str);
}

export function isUpperCase(str: string): boolean {
  return /^[A-Z]+$/.test(str);
}

export function isAlphabets(str: string): boolean {
  return /^[A-Za-z]+$/.test(str);
}

export function isExistSpace(str: string): boolean {
  return /\s+/.test(str);
}

export function isHtml(str: string): boolean {
  return /<("[^"]*"|'[^']*'|[^'">])*>/.test(str);
}
