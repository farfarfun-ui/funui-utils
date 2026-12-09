import { isAllEmpty, isBrowser, isClient, isExistSpace, isUrl } from "./is";
import type {
  BrowserType,
  ColorOptions,
  FormDataOptions,
  GradientOptions,
  MouseEvent,
  Performance,
  ProxyStorage,
  SvgInfo,
  Target,
  grayOpt
} from "./types";

export const delay = (timeout = 20): Promise<unknown> =>
  new Promise(resolve => setTimeout(resolve, timeout));

export const debounce = <T extends (...args: any[]) => any>(
  fn: T,
  timeout = 200,
  immediate = false
): ((...args: Parameters<T>) => void) => {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return function (this: unknown, ...args: Parameters<T>) {
    if (timer) clearTimeout(timer);
    if (immediate) {
      const callNow = !timer;
      timer = setTimeout(() => {
        timer = null;
      }, timeout);
      if (callNow) fn.apply(this, args);
    } else {
      timer = setTimeout(() => {
        fn.apply(this, args);
      }, timeout);
    }
  };
};

export const throttle = <T extends (...args: any[]) => any>(
  fn: T,
  timeout = 1000
): ((...args: Parameters<T>) => void) => {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return function (this: unknown, ...args: Parameters<T>) {
    if (timer) return;
    timer = setTimeout(() => {
      fn.apply(this, args);
      timer = null;
    }, timeout);
  };
};

function preventEvent(e: Event) {
  e.preventDefault();
}

export const banMouseEvent = (eventList: MouseEvent[]): void => {
  if (!isBrowser) return;
  const toggle = (action: "add" | "remove") => {
    eventList.forEach(ev => {
      if (action === "add") {
        document.addEventListener(ev, preventEvent, { passive: false });
      } else {
        document.removeEventListener(ev, preventEvent);
      }
    });
  };
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") toggle("add");
    else if (document.visibilityState === "hidden") toggle("remove");
  });
  toggle("add");
};

export const allowMouseEvent = (eventList: MouseEvent[]): void => {
  if (!isBrowser) return;
  eventList.forEach(ev => {
    document.removeEventListener(ev, preventEvent);
  });
};

export function dataURLtoBlob(base64Buf: string): Blob {
  if (!isBrowser) return undefined as any;
  const arr = base64Buf.split(",");
  const mime = arr[0].match(/:(.*?);/)![1];
  const bstr = window.atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) u8arr[n] = bstr.charCodeAt(n);
  return new Blob([u8arr], { type: mime });
}

export function urlToBase64(
  url: string,
  mineType?: string,
  encoderOptions?: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!isBrowser) return reject();
    let canvas: HTMLCanvasElement | null = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.crossOrigin = "";
    img.onload = () => {
      if (!canvas || !ctx) return reject();
      canvas.height = img.height;
      canvas.width = img.width;
      ctx.drawImage(img, 0, 0);
      const dataURL = canvas.toDataURL(mineType || "image/png", encoderOptions);
      canvas = null;
      resolve(dataURL);
    };
    img.src = url;
  });
}

export function convertImageToGray(
  url: string,
  options: grayOpt = {}
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!isBrowser) return reject();
    const { red = 0.3, green = 0.59, blue = 0.11, scale = 1 } = options;
    const img = new Image();
    if (new URL(url, window.location.href).origin !== window.location.origin) {
      img.crossOrigin = "anonymous";
      img.referrerPolicy = "no-referrer";
    }
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject("无法获取画布上下文");
      const width = img.width * scale;
      const height = img.height * scale;
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      let imgData: ImageData;
      try {
        imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      } catch (err) {
        return reject(err);
      }
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const gray = data[i] * red + data[i + 1] * green + data[i + 2] * blue;
        data[i] = data[i + 1] = data[i + 2] = gray;
      }
      ctx.putImageData(imgData, 0, 0);
      resolve(canvas.toDataURL());
    };
    img.onerror = () => reject("图片加载失败");
    img.src = url;
  });
}

export const hasClass = (
  element: HTMLElement | Element,
  name: string
): boolean =>
  isBrowser
    ? Boolean(element?.className?.match(new RegExp("(\\s|^)" + name + "(\\s|$)")))
    : false;

export const addClass = (
  element: HTMLElement | Element,
  name: string,
  extraName?: string
): void => {
  if (!isBrowser) return;
  if (!hasClass(element, name)) element.className += " " + name;
  if (extraName && !hasClass(element, extraName)) {
    element.className += " " + extraName;
  }
};

export const removeClass = (
  element: HTMLElement | Element,
  name: string,
  extraName?: string
): void => {
  if (!isBrowser) return;
  if (hasClass(element, name)) {
    const reg = new RegExp("(\\s|^)" + name + "(\\s|$)");
    element.className = element.className.replace(reg, " ").trim();
  }
  if (extraName && hasClass(element, extraName)) {
    const reg = new RegExp("(\\s|^)" + extraName + "(\\s|$)");
    element.className = element.className.replace(reg, " ").trim();
  }
};

export const toggleClass = (
  bool: boolean,
  name: string,
  element?: HTMLElement | Element
): void => {
  if (!isBrowser) return;
  const target = element || document.body;
  const cleaned = target.className
    .replace(name, "")
    .trim()
    .split(/\s+/)
    .join(" ");
  target.className = bool ? `${cleaned} ${name}`.trim() : cleaned;
};

export const getClass = (
  element: HTMLElement | Element
): string | string[] => {
  if (!isBrowser) return "";
  return isExistSpace(element?.className)
    ? element.className.split(" ")
    : element?.className;
};

export const randomColor = (
  options?: ColorOptions
): string | string[] | undefined => {
  const type = options?.type ?? "rgb";
  const num = options?.num ?? 0;
  const genHex = () =>
    `#${Math.floor(Math.random() * 16777215)
      .toString(16)
      .padStart(6, `${Math.floor(Math.random() * 10)}`)}`;
  const genHsl = () =>
    [
      360 * Math.random(),
      `${100 * Math.random()}%`,
      `${100 * Math.random()}%`
    ].toString();
  const genRgb = () =>
    isBrowser
      ? window.crypto.getRandomValues(new Uint8Array(3)).toString()
      : undefined;

  if (num === 0) {
    if (type === "rgb") return genRgb();
    if (type === "hex") return genHex();
    return genHsl();
  }
  if (type === "rgb" && !isBrowser) return undefined;
  const res: string[] = [];
  for (let i = 0; i < num; i++) {
    res.push(type === "rgb" ? genRgb()! : type === "hex" ? genHex() : genHsl());
  }
  return res;
};

function randomInt(minVal: number, maxVal: number): number {
  return Math.floor(Math.random() * (maxVal - minVal + 1)) + minVal;
}

export const randomGradient = (options: GradientOptions = {}): string => {
  const {
    baseHue = randomInt(0, 360),
    hueOffset = 30,
    saturation = 70,
    lightness = 60,
    angle = 135,
    randomizeHue = false,
    randomizeSaturation = false,
    randomizeLightness = false,
    randomizeAngle = false
  } = options;
  const h = randomizeHue ? randomInt(0, 360) : baseHue;
  const s = randomizeSaturation ? randomInt(50, 100) : saturation;
  const l = randomizeLightness ? randomInt(40, 70) : lightness;
  const deg = randomizeAngle ? randomInt(0, 360) : angle;
  const hsl = (hue: number) => `hsl(${hue}, ${s}%, ${l}%)`;
  return `linear-gradient(${deg}deg, ${hsl(h)}, ${hsl((h + hueOffset) % 360)}, ${hsl((h + 180) % 360)})`;
};

export const hexToRgb = (str: string): number[] => {
  const hexs = str.replace("#", "").match(/../g) || [];
  return [
    parseInt(hexs[0], 16),
    parseInt(hexs[1], 16),
    parseInt(hexs[2], 16)
  ];
};

export const rgbToHex = (r: number, g: number, b: number): string => {
  const parts = [r.toString(16), g.toString(16), b.toString(16)].map(v =>
    v.length === 1 ? `0${v}` : v
  );
  return `#${parts.join("")}`;
};

export const darken = (color: string, level: number): string => {
  const rgb = hexToRgb(color).map(v => Math.floor(v * (1 - level)));
  return rgbToHex(rgb[0], rgb[1], rgb[2]);
};

export const lighten = (color: string, level: number): string => {
  const rgb = hexToRgb(color).map(v => Math.floor((255 - v) * level + v));
  return rgbToHex(rgb[0], rgb[1], rgb[2]);
};

// Coordinate transforms (WGS84 / GCJ02 / BD09)
const X_PI = (3.14159265358979324 * 3000.0) / 180.0;
const PI = 3.1415926535897932384626;
const A = 6378245.0;
const EE = 0.00669342162296594323;

function transformLat(lng: number, lat: number): number {
  let ret =
    -100.0 +
    2.0 * lng +
    3.0 * lat +
    0.2 * lat * lat +
    0.1 * lng * lat +
    0.2 * Math.sqrt(Math.abs(lng));
  ret +=
    ((20.0 * Math.sin(6.0 * lng * PI) + 20.0 * Math.sin(2.0 * lng * PI)) * 2.0) /
    3.0;
  ret +=
    ((20.0 * Math.sin(lat * PI) + 40.0 * Math.sin((lat / 3.0) * PI)) * 2.0) /
    3.0;
  ret +=
    ((160.0 * Math.sin((lat / 12.0) * PI) + 320 * Math.sin((lat * PI) / 30.0)) *
      2.0) /
    3.0;
  return ret;
}

function transformLng(lng: number, lat: number): number {
  let ret =
    300.0 +
    lng +
    2.0 * lat +
    0.1 * lng * lng +
    0.1 * lng * lat +
    0.1 * Math.sqrt(Math.abs(lng));
  ret +=
    ((20.0 * Math.sin(6.0 * lng * PI) + 20.0 * Math.sin(2.0 * lng * PI)) * 2.0) /
    3.0;
  ret +=
    ((20.0 * Math.sin(lng * PI) + 40.0 * Math.sin((lng / 3.0) * PI)) * 2.0) /
    3.0;
  ret +=
    ((150.0 * Math.sin((lng / 12.0) * PI) +
      300.0 * Math.sin((lng / 30.0) * PI)) *
      2.0) /
    3.0;
  return ret;
}

export function out_of_china(lng: number, lat: number): boolean {
  const nLng = +lng;
  const nLat = +lat;
  return !(nLng > 73.66 && nLng < 135.05 && nLat > 3.86 && nLat < 53.55);
}

export function bd09togcj02(bd_lon: number, bd_lat: number): number[] {
  const x = +bd_lon - 0.0065;
  const y = +bd_lat - 0.006;
  const z = Math.sqrt(x * x + y * y) - 0.00002 * Math.sin(y * X_PI);
  const theta = Math.atan2(y, x) - 0.000003 * Math.cos(x * X_PI);
  return [z * Math.cos(theta), z * Math.sin(theta)];
}

export function gcj02tobd09(lng: number, lat: number): number[] {
  const nLng = +lng;
  const nLat = +lat;
  const z = Math.sqrt(nLng * nLng + nLat * nLat) + 0.00002 * Math.sin(nLat * X_PI);
  const theta = Math.atan2(nLat, nLng) + 0.000003 * Math.cos(nLng * X_PI);
  return [z * Math.cos(theta) + 0.0065, z * Math.sin(theta) + 0.006];
}

export function wgs84togcj02(lng: number, lat: number): number[] {
  const nLng = +lng;
  const nLat = +lat;
  if (out_of_china(nLng, nLat)) return [nLng, nLat];
  let dlat = transformLat(nLng - 105.0, nLat - 35.0);
  let dlng = transformLng(nLng - 105.0, nLat - 35.0);
  const radlat = (nLat / 180.0) * PI;
  let magic = Math.sin(radlat);
  magic = 1 - EE * magic * magic;
  const sqrtmagic = Math.sqrt(magic);
  dlat = (dlat * 180.0) / (((A * (1 - EE)) / (magic * sqrtmagic)) * PI);
  dlng = (dlng * 180.0) / ((A / sqrtmagic) * Math.cos(radlat) * PI);
  return [nLng + dlng, nLat + dlat];
}

export function gcj02towgs84(lng: number, lat: number): number[] {
  const nLng = +lng;
  const nLat = +lat;
  if (out_of_china(nLng, nLat)) return [nLng, nLat];
  let dlat = transformLat(nLng - 105.0, nLat - 35.0);
  let dlng = transformLng(nLng - 105.0, nLat - 35.0);
  const radlat = (nLat / 180.0) * PI;
  let magic = Math.sin(radlat);
  magic = 1 - EE * magic * magic;
  const sqrtmagic = Math.sqrt(magic);
  dlat = (dlat * 180.0) / (((A * (1 - EE)) / (magic * sqrtmagic)) * PI);
  dlng = (dlng * 180.0) / ((A / sqrtmagic) * Math.cos(radlat) * PI);
  const mglat = nLat + dlat;
  const mglng = nLng + dlng;
  return [nLng * 2 - mglng, nLat * 2 - mglat];
}

export const deviceDetection = (): boolean => {
  if (!isBrowser) return false;
  const ua = navigator.userAgent.toLowerCase();
  return Boolean(
    /midp/i.test(ua) ||
      /ucweb/i.test(ua) ||
      /android/i.test(ua) ||
      /iphone os/i.test(ua) ||
      /windows ce/i.test(ua) ||
      /rv:1\.2\.3\.4/i.test(ua) ||
      /windows mobile/i.test(ua)
  );
};

export const getBrowserInfo = (): BrowserType => {
  if (!isBrowser) return { browser: "", version: "" };
  const ua = navigator.userAgent;
  let tem: string[] | null;
  let M =
    ua.match(/(opera|chrome|safari|firefox|msie|trident(?=\/))\/?\s*(\d+)/i) ||
    [];
  if (/trident/i.test(M[1])) {
    tem = /\brv[ :]+(\d+)/g.exec(ua) || [];
    return { browser: "ie", version: tem[1] || "" };
  }
  if (M[1] === "Chrome") {
    tem = ua.match(/\b(OPR|Edge)\/(\d+)/);
    if (tem != null) {
      return {
        browser: tem[1].replace("OPR", "Opera").toLowerCase(),
        version: tem[2]
      };
    }
  }
  const parts = M[2] ? [M[1], M[2]] : [navigator.appName, navigator.appVersion, "-?"];
  if ((tem = ua.match(/version\/(\d+)/i)) != null) parts.splice(1, 1, tem[1]);
  return { browser: parts[0].toLowerCase(), version: parts[1] };
};

export const openLink = (href: string, target: Target = "_blank"): void => {
  if (!isBrowser) return;
  const a = document.createElement("a");
  a.setAttribute("href", href);
  a.setAttribute("target", target);
  a.setAttribute("rel", "noreferrer noopener");
  a.setAttribute("id", "external");
  const prev = document.getElementById("external");
  if (prev) document.body.removeChild(prev);
  document.body.appendChild(a);
  a.click();
  a.remove();
};

export function downloadByData(
  data: BlobPart,
  filename: string,
  mime?: string,
  bom?: BlobPart
): void {
  if (!isBrowser) return;
  const blobData = typeof bom !== "undefined" ? [bom, data] : [data];
  const blob = new Blob(blobData, { type: mime || "application/octet-stream" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.style.display = "none";
  link.href = url;
  link.setAttribute("download", filename);
  if (typeof link.download === "undefined") {
    link.setAttribute("target", "_blank");
  }
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

export function downloadByBase64(
  buf: string,
  filename: string,
  mime?: string,
  bom?: BlobPart
): void {
  const blob = dataURLtoBlob(buf);
  downloadByData(blob, filename, mime, bom);
}

export function downloadByOnlineUrl(
  url: string,
  filename: string,
  mime?: string,
  bom?: BlobPart
): void {
  urlToBase64(url).then(base64 => {
    downloadByBase64(base64, filename, mime, bom);
  });
}

export function downloadByUrl(
  url: string,
  fileName?: string,
  target: Target = "_self"
): boolean {
  if (!isBrowser) return false;
  const ua = window.navigator.userAgent;
  const isChrome = ua.toLowerCase().includes("chrome");
  const isSafari = ua.toLowerCase().includes("safari");
  if (/(iP)/g.test(ua)) {
    console.error("Your browser does not support download!");
    return false;
  }
  if (isChrome || isSafari) {
    const link = document.createElement("a");
    link.href = url;
    link.target = target;
    if (link.download !== undefined) {
      link.download =
        fileName || url.substring(url.lastIndexOf("/") + 1, url.length);
    }
    if (document.createEvent) {
      const e = document.createEvent("MouseEvents");
      e.initEvent("click", true, true);
      link.dispatchEvent(e);
      return true;
    }
  }
  const downloadUrl = url.indexOf("?") === -1 ? `${url}?download` : url;
  openLink(downloadUrl, target);
  return true;
}

export function formDataHander(obj: Record<string, any>): FormData {
  const formData = new FormData();
  Object.keys(obj).forEach(key => {
    formData.append(key, obj[key]);
  });
  return formData;
}

export function createFormData(
  obj: Record<string, any>,
  options: FormDataOptions = {}
): FormData {
  const formData = new FormData();
  const fileKey = options.fileKey || "file";
  const filter = options.filter || [];
  const shouldSkip = (val: any) => filter.includes(val);

  const append = (key: string, val: any, parentKey?: string) => {
    const fullKey = parentKey ? `${parentKey}[${key}]` : key;
    if (shouldSkip(val)) return;
    if (options.handleFile && (val instanceof File || val instanceof Blob)) {
      options.handleFile({ file: val, key: fullKey, formData });
    } else if (val instanceof File || val instanceof Blob) {
      formData.append(fileKey, val, val instanceof File ? val.name : "blob");
    } else if (Array.isArray(val)) {
      val.forEach((item, idx) => append(String(idx), item, fullKey));
    } else if (val && typeof val === "object" && val.constructor === Object) {
      Object.keys(val).forEach(k => append(k, val[k], fullKey));
    } else {
      formData.append(fullKey, val);
    }
  };

  Object.keys(obj).forEach(key => append(key, obj[key]));
  return formData;
}

export function getPerformance(): Promise<Performance> {
  return new Promise((resolve, reject) => {
    if (!isBrowser) return reject();
    const timing = window.performance.timing;
    delay(500)
      .then(() => {
        resolve({
          dns: (timing.domainLookupEnd - timing.domainLookupStart) / 1000,
          tcp: (timing.connectEnd - timing.connectStart) / 1000,
          request: (timing.responseEnd - timing.responseStart) / 1000,
          dom: (timing.domComplete - timing.domInteractive) / 1000,
          whiteScreen: (timing.domComplete - timing.navigationStart) / 1000
        });
      })
      .catch(reject);
  });
}

class SessionStorageProxy implements ProxyStorage {
  protected storage: any;
  constructor(storageModel: any) {
    this.storage = storageModel;
  }
  public setItem<T>(key: string, value: T): void {
    const store = this.storage;
    if (!isAllEmpty(store)) {
      store.setItem(key, JSON.stringify(value));
    }
  }
  public getItem<T>(key: string): T {
    const store = this.storage;
    if (!isAllEmpty(store)) {
      return JSON.parse(store.getItem(key));
    }
    return undefined as any;
  }
  public removeItem(key: string): void {
    const store = this.storage;
    if (!isAllEmpty(store)) store.removeItem(key);
  }
  public clear(): void {
    const store = this.storage;
    if (!isAllEmpty(store)) store.clear();
  }
}

class LocalStorageProxy extends SessionStorageProxy implements ProxyStorage {
  constructor(localStorageModel: Storage | any) {
    super(localStorageModel);
  }
}

export const storageLocal = (): LocalStorageProxy =>
  isClient ? new LocalStorageProxy(window.localStorage) : new LocalStorageProxy("");

export const storageSession = (): SessionStorageProxy =>
  isClient
    ? new SessionStorageProxy(window.sessionStorage)
    : new SessionStorageProxy("");

export function getSvgInfo(svgStr: string): SvgInfo {
  if (!isBrowser) return { width: 0, height: 0, body: "" };
  try {
    const doc = new DOMParser().parseFromString(svgStr, "image/svg+xml");
    const err = doc.querySelector("parsererror");
    if (err) {
      console.warn(
        "getSvgInfo: Invalid SVG string detected. Parser error:",
        err.textContent
      );
      return { width: 0, height: 0, body: "" };
    }
    const svg = doc.querySelector("svg");
    if (!svg) {
      console.warn("getSvgInfo: <svg> element not found in provided string.");
      return { width: 0, height: 0, body: "" };
    }
    let width = 0;
    let height = 0;
    const viewBox = svg.getAttribute("viewBox");
    if (viewBox) {
      const parts = viewBox.trim().split(/\s+/);
      if (parts.length >= 4) {
        const w = parseFloat(parts[2]);
        const h = parseFloat(parts[3]);
        if (!isNaN(w)) width = w;
        if (!isNaN(h)) height = h;
      }
    }
    if ((!viewBox || width === 0 || height === 0) && (width === 0 || height === 0)) {
      const wAttr = svg.getAttribute("width");
      const hAttr = svg.getAttribute("height");
      if (wAttr) {
        const w = parseFloat(wAttr);
        if (!isNaN(w)) width = w;
      }
      if (hAttr) {
        const h = parseFloat(hAttr);
        if (!isNaN(h)) height = h;
      }
    }
    return {
      width: isNaN(width) ? 0 : width,
      height: isNaN(height) ? 0 : height,
      body: svg.innerHTML || ""
    };
  } catch (err) {
    console.error(
      "getSvgInfo: Unexpected error during SVG parsing. Returning default values.",
      err
    );
    return { width: 0, height: 0, body: "" };
  }
}

export function getLocation(): Location {
  return (isBrowser ? window.location : undefined) as any;
}

export function getQueryMap(url: string): object {
  if (!isUrl(url)) {
    console.error(`${url}不符合超链接规范`);
    return {};
  }
  const idx = url.indexOf("?");
  if (idx === -1) return {};
  const pairs = url.slice(idx + 1).split("&");
  const map: Record<string, string> = {};
  for (const pair of pairs) {
    const [k, v] = pair.split("=");
    if (k) map[k] = v;
  }
  return map;
}

export const buildUUID = (): string => {
  const hexList: string[] = [];
  for (let i = 0; i <= 15; i++) hexList[i] = i.toString(16);
  let out = "";
  for (let i = 1; i <= 36; i++) {
    if (i === 9 || i === 14 || i === 19 || i === 24) out += "-";
    else if (i === 15) out += "4";
    else if (i === 20) out += hexList[(Math.random() * 4) | 8];
    else out += hexList[(Math.random() * 16) | 0];
  }
  return out.replace(/-/g, "");
};

export const buildGUID = (): string => {
  const hexList: string[] = [];
  for (let i = 0; i <= 15; i++) hexList[i] = i.toString(16);
  let out = "";
  for (let i = 1; i <= 36; i++) {
    if (i === 9 || i === 14 || i === 19 || i === 24) out += "-";
    else if (i === 15) out += "4";
    else if (i === 20) out += hexList[(Math.random() * 4) | 8];
    else out += hexList[Math.floor(Math.random() * 16)];
  }
  return out;
};

let prefixUuidCounter = 0;
export const buildPrefixUUID = (prefix = ""): string => {
  prefixUuidCounter++;
  const time = Date.now();
  const random = Math.floor(Math.random() * 1e9);
  return `${prefix}${random}${prefixUuidCounter}${String(time)}`;
};

export const uuid = (len?: number, radix?: number, prefix = ""): string => {
  const chars =
    "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz".split("");
  const out: string[] = [];
  const base = radix || chars.length;
  if (len) {
    for (let i = 0; i < len; i++) out[i] = chars[0 | (Math.random() * base)];
  } else {
    out[8] = out[13] = out[18] = out[23] = "-";
    out[14] = "4";
    for (let i = 0; i < 36; i++) {
      if (!out[i]) {
        const r = 0 | (Math.random() * 16);
        out[i] = chars[i === 19 ? (r & 3) | 8 : r];
      }
    }
  }
  return prefix ? prefix + out.join("") : out.join("");
};

export function copyTextToClipboard(
  input: string,
  { target = isBrowser ? document.body : undefined }: { target?: HTMLElement } = {}
): boolean {
  const element = document.createElement("textarea");
  const previouslyFocusedElement = document.activeElement;
  element.value = input;
  element.setAttribute("readonly", "");
  element.style.contain = "strict";
  element.style.position = "absolute";
  element.style.left = "-9999px";
  element.style.fontSize = "12pt";

  const selection = document.getSelection();
  const originalRange =
    selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
  target?.append(element);
  element.select();
  element.selectionStart = 0;
  element.selectionEnd = input.length;

  let isSuccess = false;
  try {
    isSuccess = document.execCommand("copy");
  } catch (err: any) {
    throw new Error(err?.message || "copy failed");
  }
  element.remove();
  if (originalRange && selection) {
    selection.removeAllRanges();
    selection.addRange(originalRange);
  }
  if (previouslyFocusedElement instanceof HTMLElement) {
    previouslyFocusedElement.focus();
  }
  return isSuccess;
}
