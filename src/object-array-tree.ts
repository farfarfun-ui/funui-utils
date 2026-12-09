import { isArray } from "./is";
import type { CleanOptions, DeepClean, DivideOptions, Recordable } from "./types";

const objToString = Object.prototype.toString;

export function hasOwnProp(obj: object, key: string | number | symbol): boolean {
  return obj && Object.prototype.hasOwnProperty
    ? Object.prototype.hasOwnProperty.call(obj, key)
    : false;
}

function createInstance(obj: any, arg?: any): any {
  const Ctor = Object.getPrototypeOf(obj)?.constructor;
  return arg !== undefined ? new Ctor(arg) : new Ctor();
}

function internalClone(val: any, deep?: boolean): any {
  if (!val) return val;
  switch (objToString.call(val)) {
    case "[object Object]": {
      const target = Object.create(Object.getPrototypeOf(val));
      for (const key in val) {
        if (hasOwnProp(val, key)) {
          target[key] = deep ? internalClone(val[key], deep) : val[key];
        }
      }
      return target;
    }
    case "[object Date]":
    case "[object RegExp]":
      return createInstance(val, val.valueOf());
    case "[object Array]":
    case "[object Arguments]": {
      const arr: any[] = [];
      for (let i = 0; i < val.length; i++) {
        arr.push(deep ? internalClone(val[i], deep) : val[i]);
      }
      return arr;
    }
    case "[object Set]": {
      const s = createInstance(val);
      val.forEach((item: any) => {
        s.add(deep ? internalClone(item, deep) : item);
      });
      return s;
    }
    case "[object Map]": {
      const m = createInstance(val);
      val.forEach((v: any, k: any) => {
        m.set(k, deep ? internalClone(v, deep) : v);
      });
      return m;
    }
  }
  return val;
}

export function clone(obj: any, deep?: boolean): any {
  return obj && internalClone(obj, deep);
}

export function cloneDeep(obj: any): any {
  return obj && internalClone(obj, true);
}

export function mapsEqual(
  a: Map<any, any>,
  b: Map<any, any>,
  eqFn: (x: any, y: any) => boolean = deepEqual
): boolean {
  if (a.size !== b.size) return false;
  for (const [k, v] of a) {
    if (!b.has(k) || !eqFn(v, b.get(k))) return false;
  }
  return true;
}

export function setsEqual(a: Set<any>, b: Set<any>): boolean {
  if (a.size !== b.size) return false;
  for (const item of a) {
    if (!b.has(item)) return false;
  }
  return true;
}

export function deepEqual(
  a: any,
  b: any,
  visited = new WeakMap<object, any>()
): boolean {
  if (a === b) return true;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (a instanceof RegExp && b instanceof RegExp) {
    return a.toString() === b.toString();
  }
  if (a instanceof Map && b instanceof Map) return mapsEqual(a, b, deepEqual);
  if (a instanceof Set && b instanceof Set) return setsEqual(a, b);
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i], visited)) return false;
    }
    return true;
  }
  if (
    a !== null &&
    b !== null &&
    typeof a === "object" &&
    typeof b === "object" &&
    !Array.isArray(a) &&
    !Array.isArray(b)
  ) {
    if (visited.has(a)) return visited.get(a) === b;
    visited.set(a, b);
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    for (const k of keysA) {
      if (
        !Object.prototype.hasOwnProperty.call(b, k) ||
        !deepEqual(a[k], b[k], visited)
      ) {
        return false;
      }
    }
    return true;
  }
  return false;
}

export function isEqualObject(a: any, b: any): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a == null || b == null) {
    return false;
  }
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (const k of keysA) {
    if (!keysB.includes(k) || !isEqualObject(a[k], b[k])) return false;
  }
  return true;
}

export function isEqualArray(a: any[], b: any[]): boolean {
  if (!a || !b) return false;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (!isEqual(a[i], b[i])) return false;
  }
  return true;
}

export function isEqual(a: any, b: any): boolean {
  const typeA = objToString.call(a);
  if (typeA !== objToString.call(b)) return false;
  if (typeA === "[object Object]") return isEqualObject(a, b);
  if (typeA === "[object Array]") return isEqualArray(a, b);
  if (typeA === "[object Function]") {
    return a === b ? true : a.toString() === b.toString();
  }
  return a === b;
}

export const delObjectProperty = <
  T extends Record<string, any>,
  K extends keyof T
>(
  obj: T,
  props: K | K[]
): Omit<T, K> => {
  const copy: any = { ...obj };
  const list = isArray(props) ? props : [props];
  list.forEach(key => {
    delete copy[key];
  });
  return copy;
};

export function toSet(value: any): Set<any> | undefined {
  if (!value) return undefined;
  if (value instanceof Set) return value;
  if (Array.isArray(value)) return new Set(value);
  if (typeof value === "object") {
    return new Set(
      Object.keys(value).filter(k => value[k] === true || value[k] === 1)
    );
  }
  return undefined;
}

export function shouldCleanKey(
  key: string | number,
  value: any,
  options: CleanOptions
): boolean {
  const { includeKeys, excludeKeys } = options;
  if (includeKeys !== undefined) {
    const matched =
      typeof includeKeys === "function"
        ? includeKeys(key, value)
        : (toSet(includeKeys)?.has(key) ?? false);
    if (!matched) return false;
  }
  if (excludeKeys !== undefined) {
    const matched =
      typeof excludeKeys === "function"
        ? excludeKeys(key, value)
        : (toSet(excludeKeys)?.has(key) ?? false);
    if (matched) return false;
  }
  return true;
}

export function isInvalidValue(value: any, options: CleanOptions): boolean {
  const {
    excludeWhitespaceStrings = false,
    excludeEmptyObjects = false,
    excludeEmptyArrays = false,
    customFilter = () => false
  } = options;
  return Boolean(
    value == null ||
      value === "" ||
      (excludeWhitespaceStrings &&
        typeof value === "string" &&
        value.trim() === "") ||
      (excludeEmptyObjects &&
        typeof value === "object" &&
        !Array.isArray(value) &&
        Object.keys(value).length === 0) ||
      (excludeEmptyArrays && Array.isArray(value) && value.length === 0) ||
      customFilter(value)
  );
}

export function cleanObject<T>(
  obj: T,
  options: CleanOptions = {}
): DeepClean<T> | undefined {
  const {
    maxDepth = Infinity,
    allowRootIfEmpty = false,
    customFilter,
    stripKeysInObjects = {}
  } = options;

  function shouldStrip(parentKey: string, key: string, val: any): boolean {
    const rule = stripKeysInObjects[parentKey];
    if (!rule) return false;
    if (typeof rule === "function") return rule(key, val);
    for (const item of rule) {
      if (typeof item === "function") {
        if (item(key, val)) return true;
      } else if (item === key) {
        return true;
      }
    }
    return false;
  }

  function walk(
    value: any,
    depth: number,
    key?: string | number | symbol,
    parent?: any
  ): any {
    if (depth > maxDepth) return value;
    if (
      (typeof customFilter === "function" && customFilter(value, key, parent)) ||
      isInvalidValue(value, options)
    ) {
      return undefined;
    }
    if (Array.isArray(value)) {
      const cleaned = value
        .map(item => walk(item, depth + 1, undefined, value))
        .filter(item => item !== undefined);
      return options.excludeEmptyArrays && cleaned.length === 0
        ? undefined
        : cleaned;
    }
    if (typeof value === "object" && value !== null) {
      let current = value;
      if (typeof key === "string" && stripKeysInObjects[key]) {
        const filtered: Record<string, any> = {};
        for (const k in current) {
          if (!shouldStrip(key, k, current[k])) {
            filtered[k] = current[k];
          }
        }
        current = filtered;
      }
      const res: Record<string | symbol, any> = {};
      let hasAny = false;
      for (const k of Reflect.ownKeys(current)) {
        const v = current[k];
        if (!shouldCleanKey(k as any, v, options)) continue;
        const cleanedVal = walk(v, depth + 1, k, current);
        if (cleanedVal !== undefined) {
          res[k] = cleanedVal;
          hasAny = true;
        }
      }
      const empty = !hasAny && Object.keys(res).length === 0;
      if ((options.excludeEmptyObjects && empty) || (empty && !allowRootIfEmpty)) {
        return undefined;
      }
      return res;
    }
    return value;
  }

  return walk(obj, 1);
}

export function entries<T>(obj: Recordable<T>): [string, T][] {
  return Object.keys(obj).map(key => [key, obj[key]]);
}

export function shuffleArray(array: number[]): number[] {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

export function isIncludeAllChildren(
  c: Array<string | number | unknown>,
  m: Array<unknown>
): boolean {
  return c.every(item => m.some(parent => parent === item));
}

export const intersection = (...rest: any[]): any[] =>
  [...rest].reduce((acc, cur) => acc.filter((item: any) => cur.includes(item)));

export function swapOrder(arr: any[], fIndex: number, sIndex: number): any[] {
  arr[fIndex] = arr.splice(sIndex, 1, arr[fIndex])[0];
  return arr;
}

export function getKeyList(
  arr: any,
  key: string,
  duplicates = true
): any[] {
  const list: any[] = [];
  for (const item of arr) {
    if (item[key] !== undefined && item[key] !== null) {
      list.push(item[key]);
    }
  }
  return duplicates ? Array.from(new Set(list)) : list;
}

export function randomDivide(
  total: number,
  parts: number,
  options: DivideOptions = {}
): number[] {
  const minPerPart = options.minPerPart ?? 0;
  const maxPerPart = options.maxPerPart;
  const order = options.order ?? "random";

  if (
    (options.minPerPart && total < parts * minPerPart) ||
    (maxPerPart && total > parts * maxPerPart)
  ) {
    console.error(
      "总数不足以按指定的最小阀值分成相应的份数，或者总数超过了按最大阀值分配的能力"
    );
    return [];
  }

  const remaining = total - minPerPart * parts;
  const weights = Array.from({ length: parts }, () => Math.random());
  const weightSum = weights.reduce((a, b) => a + b, 0);
  const result = weights.map(w => {
    let part = minPerPart + Math.floor((w / weightSum) * remaining);
    if (maxPerPart !== undefined) part = Math.min(part, maxPerPart);
    return part;
  });

  let currentSum = result.reduce((a, b) => a + b, 0);
  let idx = 0;
  while (currentSum !== total) {
    if (idx >= result.length) idx = 0;
    if (currentSum < total && (maxPerPart === undefined || result[idx] < maxPerPart)) {
      result[idx]++;
      currentSum++;
    } else if (currentSum > total && result[idx] > minPerPart) {
      result[idx]--;
      currentSum--;
    }
    idx++;
  }

  if (order === "asc") result.sort((a, b) => a - b);
  else if (order === "desc") result.sort((a, b) => b - a);
  else shuffleArray(result);

  return result;
}

export const arrayAllExist = (array: any[], checkArray: any[]): boolean => {
  if (!isArray(array) || !isArray(checkArray)) return false;
  const set = new Set(array);
  return checkArray.every(item => set.has(item));
};

export const arrayAllExistDeep = (array: any[], checkArray: any[]): boolean =>
  checkArray.every(item => array.some(el => deepEqual(el, item)));

export const arrayAnyExist = (array: any[], checkArray: any[]): boolean => {
  if (!isArray(array) || !isArray(checkArray)) return false;
  const set = new Set(array);
  return checkArray.some(item => set.has(item));
};

export function arrayAnyExistDeep(array: any[], checkArray: any[]): boolean {
  return checkArray.some(item => array.some(el => deepEqual(el, item)));
}

export function extractFields<T, K extends keyof T>(
  array: T[],
  ...keys: K[]
): Pick<T, K>[] {
  const result = new Array<Pick<T, K>>(array.length);
  for (let i = 0; i < array.length; i++) {
    const picked = {} as Pick<T, K>;
    for (const k of keys) {
      picked[k] = array[i][k];
    }
    result[i] = picked;
  }
  return result;
}

export const extractPathList = (tree: any[]): any[] => {
  if (!Array.isArray(tree)) {
    console.warn("tree must be an array");
    return [];
  }
  if (tree.length === 0) return [];
  const expandedPaths: any[] = [];
  for (const node of tree) {
    if (node.children && node.children.length > 0) {
      extractPathList(node.children);
    }
    expandedPaths.push(node.uniqueId);
  }
  return expandedPaths;
};

export const deleteChildren = (tree: any[], pathList: any[] = []): any[] => {
  if (!Array.isArray(tree)) {
    console.warn("menuTree must be an array");
    return [];
  }
  if (tree.length === 0) return [];
  for (const [key, node] of tree.entries()) {
    if (node.children && node.children.length === 1) delete node.children;
    node.id = key;
    node.parentId = pathList.length ? pathList[pathList.length - 1] : null;
    node.pathList = [...pathList, node.id];
    node.uniqueId =
      node.pathList.length > 1 ? node.pathList.join("-") : node.pathList[0];
    if (node.children && node.children.length > 0) {
      deleteChildren(node.children, node.pathList);
    }
  }
  return tree;
};

export const buildHierarchyTree = (
  tree: any[],
  pathList: any[] = []
): any[] => {
  if (!Array.isArray(tree)) {
    console.warn("tree must be an array");
    return [];
  }
  if (tree.length === 0) return [];
  for (const [key, node] of tree.entries()) {
    node.id = key;
    node.parentId = pathList.length ? pathList[pathList.length - 1] : null;
    node.pathList = [...pathList, node.id];
    if (node.children && node.children.length > 0) {
      buildHierarchyTree(node.children, node.pathList);
    }
  }
  return tree;
};

export const getNodeByUniqueId = (
  tree: any[],
  uniqueId: number | string
): any => {
  if (!Array.isArray(tree)) {
    console.warn("menuTree must be an array");
    return [];
  }
  if (tree.length === 0) return [];
  const found = tree.find(node => node.uniqueId === uniqueId);
  if (found) return found;
  const children = tree
    .filter(node => node.children)
    .map(node => node.children)
    .flat(1);
  return getNodeByUniqueId(children, uniqueId);
};

export const appendFieldByUniqueId = (
  tree: any[],
  uniqueId: number | string,
  fields: object
): any[] => {
  if (!Array.isArray(tree)) {
    console.warn("menuTree must be an array");
    return [];
  }
  if (tree.length === 0) return [];
  for (const node of tree) {
    const hasChildren = node.children && node.children.length > 0;
    if (
      node.uniqueId === uniqueId &&
      objToString.call(fields) === "[object Object]"
    ) {
      Object.assign(node, fields);
    }
    if (hasChildren) {
      appendFieldByUniqueId(node.children, uniqueId, fields);
    }
  }
  return tree;
};

export const handleTree = (
  data: any[],
  id = "id",
  parentId = "parentId",
  children = "children"
): any[] => {
  if (!Array.isArray(data)) {
    console.warn("data must be an array");
    return [];
  }
  const config = { id, parentId, childrenList: children };
  const childrenListMap: Record<string, any[]> = {};
  const nodeIds: Record<string, any> = {};
  const tree: any[] = [];

  const resolveParentId = (raw: any) => {
    if (raw && typeof raw === "object") {
      return raw[config.id] ?? raw.pk ?? raw.id;
    }
    return raw;
  };

  for (const d of data) {
    const pId = resolveParentId(d[config.parentId]);
    if (childrenListMap[pId] == null) childrenListMap[pId] = [];
    nodeIds[d[config.id]] = d;
    childrenListMap[pId].push(d);
  }
  for (const d of data) {
    const pId = resolveParentId(d[config.parentId]);
    if (nodeIds[pId] == null) tree.push(d);
  }
  const adaptToChildrenList = (o: any) => {
    if (childrenListMap[o[config.id]] !== null) {
      o[config.childrenList] = childrenListMap[o[config.id]];
    }
    if (o[config.childrenList]) {
      for (const c of o[config.childrenList]) {
        adaptToChildrenList(c);
      }
    }
  };
  for (const t of tree) adaptToChildrenList(t);
  return tree;
};
