import { isAllEmpty, isArray } from "./is";
import type { AmountOpt, currentDateOpt, currentDateType, hmsType } from "./types";

export const addZero = (val: any): string | boolean => {
  let num = parseFloat(val);
  if (isNaN(num)) return false;
  num = Math.round(val * 100) / 100;
  let str = num.toString();
  let rs = str.indexOf(".");
  if (rs < 0) {
    rs = str.length;
    str += ".";
  }
  while (str.length <= rs + 2) {
    str += "0";
  }
  return str;
};

export const centsToDollars = (val: any, format = true): any => {
  let num: any = val * 0.01;
  num += "";
  const reg =
    num.indexOf(".") > -1
      ? /(\d{1,3})(?=(?:\d{3})+\.)/g
      : /(\d{1,3})(?=(?:\d{3})+$)/g;
  num = num.replace(reg, "$1");
  return format ? addZero(num) : num;
};

export const dollarsToCents = (val: number, digit = 100): number => {
  let m = 0;
  const s1 = val.toString();
  const s2 = digit.toString();
  try {
    m += s1.split(".")[1].length;
  } catch {}
  try {
    m += s2.split(".")[1].length;
  } catch {}
  return (
    (Number(s1.replace(".", "")) * Number(s2.replace(".", ""))) /
    Math.pow(10, m)
  );
};

export const getDecimalPlaces = (val: string | number): number => {
  const str = val.toString();
  return str.includes(".") ? str.split(".")[1].length : 0;
};

export const priceUppercase = (val: any, format = "整"): string => {
  const cnNums = ["零", "壹", "贰", "叁", "肆", "伍", "陆", "柒", "捌", "玖"];
  const cnIntRadice = ["", "拾", "佰", "仟"];
  const cnIntUnits = ["", "万", "亿", "兆"];
  const cnDecUnits = ["角", "分", "毫", "厘"];
  let cnIntLast = "元";
  let integerNum: string;
  let decimalNum: string;
  let chineseStr = "";

  if (val === "") return "";
  val = parseFloat(val);
  if (val >= 1e15) return "";
  if (val === 0) return cnNums[0] + cnIntLast;

  const str = val.toString();
  if (str.indexOf(".") === -1) {
    integerNum = str;
    decimalNum = "";
    cnIntLast = `元${format}`;
  } else {
    const parts = str.split(".");
    integerNum = parts[0];
    decimalNum = parts[1].slice(0, 4);
  }

  if (parseInt(integerNum, 10) > 0) {
    let zeroCount = 0;
    const intLen = integerNum.length;
    for (let i = 0; i < intLen; i++) {
      const n = integerNum.slice(i, i + 1);
      const p = intLen - i - 1;
      const q = p / 4;
      const m = p % 4;
      if (n === "0") {
        zeroCount++;
      } else {
        if (zeroCount > 0) chineseStr += cnNums[0];
        zeroCount = 0;
        chineseStr += cnNums[parseInt(n)] + cnIntRadice[m];
      }
      if (m === 0 && zeroCount < 4) {
        chineseStr += cnIntUnits[q];
      }
    }
    chineseStr += cnIntLast;
  }

  if (decimalNum !== "") {
    for (let i = 0; i < decimalNum.length; i++) {
      const n = decimalNum.slice(i, i + 1);
      if (n !== "0") {
        chineseStr += cnNums[Number(n)] + cnDecUnits[i];
      }
    }
  }
  if (chineseStr === "") {
    chineseStr += cnNums[0] + cnIntLast;
  }
  return chineseStr;
};

export const priceToThousands = (
  amount: number,
  options?: AmountOpt
): string => {
  if (isAllEmpty(amount)) return "";
  const digit = options?.digit ?? 0;
  if (options?.round ?? false) {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: digit,
      maximumFractionDigits: digit
    }).format(amount);
  }
  const [intPart, decPart] = amount.toString().split(".");
  let formattedDec = "";
  if (decPart) {
    formattedDec = decPart.slice(0, digit).padEnd(digit, "0");
  } else if (digit > 0) {
    formattedDec = "0".repeat(digit);
  }
  return (
    intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",") +
    (formattedDec ? "." + formattedDec : "")
  );
};

export const max = (arr: number[]): number =>
  isArray(arr) && arr.length > 0 ? Math.max(...arr) : 0;

export const min = (arr: number[]): number =>
  isArray(arr) && arr.length > 0 ? Math.min(...arr) : 0;

export const sum = (arr: number[]): number =>
  isArray(arr) && arr.length > 0 ? arr.reduce((a, b) => a + b) : 0;

export const average = (arr: number[]): number =>
  isArray(arr) && arr.length > 0 ? sum(arr) / arr.length : 0;

export const numberToChinese = (num: number | string): string => {
  if (!num && typeof num === "undefined") return "";
  if (Number(num) === 0) return "零";
  const digits = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
  const units = ["", "十", "百", "千", "万", "亿", "点", ""];
  const parts = ("" + num).replace(/(^0*)/g, "").split(".");
  let k = 0;
  let result = "";
  for (let i = parts[0].length - 1; i >= 0; i--) {
    switch (k) {
      case 0:
        result = units[7] + result;
        break;
      case 4:
        if (!new RegExp("0{4}//d{" + (parts[0].length - i - 1) + "}$").test(parts[0])) {
          result = units[4] + result;
        }
        break;
      case 8:
        result = units[5] + result;
        units[7] = units[5];
        k = 0;
        break;
    }
    if (
      k % 4 === 2 &&
      parts[0].charAt(i + 2) !== "0" &&
      parts[0].charAt(i + 1) === "0"
    ) {
      result = digits[0] + result;
    }
    if (parts[0].charAt(i) !== "0") {
      result = digits[Number(parts[0].charAt(i))] + units[k % 4] + result;
    }
    k++;
  }
  if (parts.length > 1) {
    result += units[6];
    for (let i = 0; i < parts[1].length; i++) {
      result += digits[Number(parts[1].charAt(i))];
    }
  }
  if (result === "一十") result = "十";
  if (result.match(/^一/) && result.length === 3) {
    result = result.replace("一", "");
  }
  return result;
};

export function exceedMathMax(num: number): boolean {
  const exceeded = num > Number.MAX_SAFE_INTEGER;
  if (exceeded) {
    console.warn(
      "The calculation length has exceeded the JS maximum security integer"
    );
  }
  return exceeded;
}

function getScale(a: number, b: number): number {
  const da = a.toString().split(".")[1]?.length ?? 0;
  const db = b.toString().split(".")[1]?.length ?? 0;
  return Math.pow(10, Math.max(da, db));
}

export function addition(a: number, b: number, fixed?: number): number {
  const scale = getScale(a, b);
  const raw = a * scale + b * scale;
  exceedMathMax(raw);
  const res = raw / scale;
  return Number(fixed ? res.toFixed(fixed) : res);
}

export function subtraction(a: number, b: number, fixed?: number): number {
  const scale = getScale(a, b);
  const raw = a * scale - b * scale;
  exceedMathMax(raw);
  const res = raw / scale;
  return Number(fixed ? res.toFixed(fixed) : res);
}

export function multiplication(a: number, b: number, fixed?: number): number {
  const raw = a * b;
  exceedMathMax(raw);
  return Number(fixed ? raw.toFixed(fixed) : raw);
}

export function divisionOperation(
  a: number,
  b: number,
  fixed?: number
): number {
  const scale = getScale(a, b);
  const res = (a * scale) / (b * scale);
  exceedMathMax(res);
  return Number(fixed ? res.toFixed(fixed) : res);
}

export const formatBytes = (bytes: number, decimals?: number): string => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals || 2;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
};

export function dateFormat(fmt: string): string {
  const now = new Date();
  const map: Record<string, number> = {
    "M+": now.getMonth() + 1,
    "D+": now.getDate(),
    "H+": now.getHours(),
    "m+": now.getMinutes(),
    "s+": now.getSeconds()
  };
  let out = fmt.replace(/(Y+)/, m => (now.getFullYear() + "").slice(4 - m.length));
  for (const key in map) {
    out = out.replace(new RegExp(`(${key})`), m =>
      m.length === 1 ? String(map[key]) : ("00" + map[key]).slice(String(map[key]).length)
    );
  }
  return out;
}

export function getCurrentWeek(prefix = "星期"): string {
  const day = new Date().getDay();
  return `${prefix}${day === 0 ? "日" : numberToChinese(day)}`;
}

export function monthDays(date: string | number | Date): number {
  const d = new Date(date);
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
}

export function createYear(startYear: number): number[] {
  const years: number[] = [];
  for (let i = 0; i <= new Date().getFullYear() - startYear; i++) {
    years.push(startYear + i);
  }
  return years.reverse();
}

export function getCurrentDate(opt?: currentDateOpt): currentDateType {
  const type = opt?.type ?? 1;
  const week = getCurrentWeek(opt?.prefix ?? "星期");
  if (type === 2) {
    return { ymd: dateFormat("YYYY-MM-DD"), hms: dateFormat("HH-mm-ss"), week };
  }
  if (type === 3) {
    return { ymd: dateFormat("YYYY/MM/DD"), hms: dateFormat("HH/mm/ss"), week };
  }
  return {
    ymd: dateFormat("YYYY年MM月DD日"),
    hms: dateFormat("HH时mm分ss秒"),
    week
  };
}

export function getTime(seconds: number, zeroPadding = true): hmsType {
  const pad = (val: number) => {
    const n = Math.floor(val);
    return n < 10 && zeroPadding ? `0${n}` : n;
  };
  return {
    h: pad(seconds / 3600),
    m: pad((seconds % 3600) / 60),
    s: pad(seconds % 60)
  };
}
