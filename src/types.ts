import type {
  AppContext,
  Component,
  Plugin,
  Ref,
  ShallowRef,
  WritableComputedRef,
  CSSProperties
} from "vue";
import type { ECharts, EChartsOption } from "echarts";

export type Awaitable<T> = T | PromiseLike<T>;
export type Nullable<T> = T | null | undefined;
export type Arrayable<T> = T | Array<T>;

export interface Fn<T = any, R = T> {
  (...arg: T[]): R;
}

export type Constructor<T = void> = new (...args: any[]) => T;
export type ElementOf<T> = T extends (infer E)[] ? E : never;
export type RefType<T> = T | null;
export type Recordable<T = any> = Record<string, T>;
export type ReadonlyRecordable<T = any> = Readonly<Record<string, T>>;

export interface ComponentElRef<T extends HTMLElement = HTMLDivElement> {
  $el: T;
}

export type ComponentRef<T extends HTMLElement = HTMLDivElement> =
  ComponentElRef<T> | null;
export type ElRef<T extends HTMLElement = HTMLDivElement> = Nullable<T>;

export interface ElementRef<T = any> {
  value: T;
}

export interface RefValue<T = any> {
  value: T;
}

export interface ComputedRefValue<T = any> extends WritableComputedRef<T> {
  readonly value: T;
}

export type UnionToIntersection<U> = (
  U extends unknown ? (k: U) => void : never
) extends (k: infer I) => void
  ? I
  : never;

export type ArgumentsType<T> = T extends (...args: infer A) => any ? A : never;

export type MergeInsertions<T> = T extends object
  ? { [K in keyof T]: MergeInsertions<T[K]> }
  : T;

export type DeepMerge<F, S> = MergeInsertions<{
  [K in keyof F | keyof S]: K extends keyof S & keyof F
    ? DeepMerge<F[K], S[K]>
    : K extends keyof S
      ? S[K]
      : K extends keyof F
        ? F[K]
        : never;
}>;

export interface GlobalUtilsPropertiesApi {
  $echarts: ECharts;
}

export type SFCWithInstall<T> = T & Plugin;
export type SFCInstallWithContext<T> = SFCWithInstall<T> & {
  _context: AppContext | null;
};

export interface AmountOpt {
  digit?: number;
  round?: boolean;
}

export type OrderType = "asc" | "desc" | "random";

export interface DivideOptions {
  minPerPart?: number;
  maxPerPart?: number;
  order?: OrderType;
}

export type ColorType = "rgb" | "hex" | "hsl";

export interface ColorOptions {
  type?: ColorType;
  num?: number;
}

export interface GradientOptions {
  baseHue?: number;
  hueOffset?: number;
  saturation?: number;
  lightness?: number;
  angle?: number;
  randomizeHue?: boolean;
  randomizeSaturation?: boolean;
  randomizeLightness?: boolean;
  randomizeAngle?: boolean;
}

export type dateType = 1 | 2 | 3;

export interface currentDateType {
  ymd: string;
  hms: string;
  week: string;
}

export interface currentDateOpt {
  type?: dateType;
  prefix?: string;
}

export interface hmsType {
  h: number | string;
  m: number | string;
  s: number | string;
}

export type TimeoutHandle = ReturnType<typeof setTimeout> | null;
export type FunctionArgs<Args extends any[] = any[], Return = void> = (
  ...args: Args
) => Return;

export interface DeviceType {
  match: Fn;
}

export interface BrowserType {
  browser: string;
  version: string;
}

export interface HandleFileType {
  file?: File | Blob;
  key?: string;
  formData?: FormData;
}

export interface FormDataOptions {
  fileKey?: string;
  handleFile?: (params: HandleFileType) => void;
  filter?: any[];
}

export type MouseEvent = "contextmenu" | "selectstart" | "copy";

export interface grayOpt {
  red?: number;
  green?: number;
  blue?: number;
  scale?: number;
}

export type Target = "_blank" | "_self" | "_parent" | "_top" | "framename";

export interface CleanOptions {
  includeKeys?:
    | Set<string | number>
    | (string | number)[]
    | Record<string, boolean>
    | ((key: string | number, value: any) => boolean);
  excludeKeys?:
    | Set<string | number>
    | (string | number)[]
    | Record<string, boolean>
    | ((key: string | number, value: any) => boolean);
  stripKeysInObjects?: {
    [objectKey: string]:
      | (string | ((key: string, value: any) => boolean))[]
      | ((key: string, value: any) => boolean);
  };
  excludeEmptyObjects?: boolean;
  excludeEmptyArrays?: boolean;
  excludeWhitespaceStrings?: boolean;
  customFilter?: (
    value: any,
    key?: string | number | symbol,
    parent?: any
  ) => boolean;
  maxDepth?: number;
  allowRootIfEmpty?: boolean;
}

export type isInvalidLiteral<T> = T extends null | undefined | ""
  ? true
  : false;

export type DeepClean<T> = T extends object
  ? {
      [K in keyof T as isInvalidLiteral<T[K]> extends true
        ? never
        : K]: DeepClean<T[K]>;
    }
  : T;

export interface packageOpt {
  folder?: string;
  format?: boolean;
  callback: CallableFunction;
}

export interface Performance {
  dns: number;
  tcp: number;
  request: number;
  dom: number;
  whiteScreen: number;
}

export interface ProxyStorage {
  setItem<T>(k: string, v: T): void;
  getItem<T>(k: string): T;
  removeItem(k: string): void;
  clear(): void;
}

export interface HideTextIndex {
  start: number;
  end: number;
}

export interface SvgInfo {
  width: number;
  height: number;
  body: string;
}

export type ToolTipType = "x" | "y" | true;
export type Theme = "default" | "light" | "dark" | string;
export type ElementEventType = "echarts" | "zrender";
export type ElementEventName =
  | "click"
  | "dblclick"
  | "mousewheel"
  | "mouseout"
  | "mouseover"
  | "mouseup"
  | "mousedown"
  | "mousemove"
  | "contextmenu"
  | "drag"
  | "dragstart"
  | "dragend"
  | "dragenter"
  | "dragleave"
  | "dragover"
  | "drop"
  | "globalout"
  | "selectchanged"
  | "highlight"
  | "downplay"
  | "legendselectchanged"
  | "legendselected"
  | "legendunselected"
  | "legendselectall"
  | "legendinverseselect"
  | "legendscroll"
  | "datazoom"
  | "datarangeselected"
  | "graphroam"
  | "georoam"
  | "treeroam"
  | "timelinechanged"
  | "timelineplaychanged"
  | "restore"
  | "dataviewchanged"
  | "magictypechanged"
  | "geoselectchanged"
  | "geoselected"
  | "geounselected"
  | "axisareaselected"
  | "brush"
  | "brushEnd"
  | "brushselected"
  | "globalcursortaken"
  | "rendered"
  | "finished";

export interface EchartOptions {
  theme?: Theme | RefValue<Theme> | ComputedRefValue<Theme>;
  tooltipId?: string;
  devicePixelRatio?: number;
  renderer?: "canvas" | "svg";
  ssr?: boolean;
  useDirtyRect?: boolean;
  useCoarsePointer?: boolean;
  pointerSize?: number;
  width?: number | string;
  height?: number | string;
  locale?: string;
}

export interface OptionsParams {
  name: ElementEventName;
  callback: Fn;
  type?: ElementEventType;
  query?: string | object;
}

export interface LoadOpts {
  type?: string;
  opts?: {
    text?: string;
    color?: string;
    textColor?: string;
    maskColor?: string;
    zlevel?: number;
    fontSize?: number;
    showSpinner?: boolean;
    spinnerRadius?: number;
    lineWidth?: number;
    fontWeight?: string;
    fontStyle?: string;
    fontFamily?: string;
  };
}

export interface AppendDataOpts {
  seriesIndex?: string | number;
  data?: Array<any>;
}

export interface DataURL {
  type?: string;
  pixelRatio?: number;
  backgroundColor?: string;
  excludeComponents?: Array<string>;
}

export interface EventParams {
  componentIndex?: number;
  componentType: string;
  seriesType: string;
  seriesIndex: number;
  seriesName: string;
  name: string;
  dataIndex: number;
  data: object;
  dataType: string;
  event?: any;
  type?: string;
  targetType?: string;
  value: string | number | Array<string | number>;
  color: string;
}

export interface UtilsEChartsOption extends EChartsOption {
  clear?: boolean;
  addTooltip?: ToolTipType;
  delay?: number;
  resize?: boolean;
  container?:
    | ElementRef<HTMLDivElement>
    | string
    | (ElementRef<HTMLDivElement> | string)[];
}

export interface EchartGlobalProperties {
  name?: string;
  value?: ECharts;
}

export interface ArgsDraggable {
  dragRefStyle?: CSSProperties;
  resize?: boolean | number;
}

export type documentElement = "head" | "body";

export interface OptionsScript {
  src: string | string[];
  element?: documentElement | HTMLElement;
}

export interface LoadResult {
  src?: string;
  message?: string;
}

export interface gradientType {
  value: number;
  color: string;
}

export interface attr {
  font?: string;
  color?: string;
  width?: number;
  height?: number;
  rotate?: number;
  zIndex?: string;
  gradient?: Array<gradientType>;
  shadowConfig?: Array<any>;
  globalAlpha?: number;
  lineHeight?: number;
  wrap?: string;
  textAlign?: CanvasTextAlign;
  image?: string;
  imageWidth?: number;
  imageHeight?: number;
  forever?: boolean;
  verticalOffset?: number;
}

export interface AttrParams {
  excludeListeners?: boolean;
  excludeKeys?: string[];
}

export interface isParams {
  unicode?: string;
  replaceUnicode?: string;
  all?: boolean;
  pure?: boolean;
}

export interface DarkOptions {
  selector?: "html" | "body";
  className?: string;
}

export interface EaseInOutQuadOptions {
  timeElapsed: number;
  startValue: number;
  byValue: number;
  duration: number;
}

export interface ScrollOptions {
  el: HTMLElement | any;
  to: number;
  directions: "scrollTop" | "scrollLeft";
  duration?: number;
  callback?: (msg?: string) => void;
}

export interface UseResizeObserverOptions {
  time?: number;
  immediate?: boolean;
  box?: "content-box" | "border-box" | "device-pixel-content-box";
}

export type { Component, Ref, ShallowRef };
