/**
 * 零依赖 JSON Schema 子集校验器（仅用于 law 治理 schema）。
 * 支持：type/required/properties/enum/const/pattern/minLength/maxLength/
 * minItems/maxItems/items/minimum/maximum/$ref/allOf/additionalProperties。
 * 不支持未用到的关键字；未知关键字忽略。
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

function isObject(v) { return v !== null && typeof v === "object" && !Array.isArray(v); }
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

export function createValidator(schemaDir) {
  const cache = new Map();
  const load = (name) => {
    if (cache.has(name)) return cache.get(name);
    const s = JSON.parse(readFileSync(join(schemaDir, name), "utf8"));
    cache.set(name, s);
    return s;
  };
  function resolve(ref, currentSchema, currentName) {
    if (ref.startsWith("#/")) {
      let node = currentSchema;
      for (const part of ref.slice(2).split("/")) node = node?.[part];
      return { schema: node, name: currentName };
    }
    return { schema: load(ref), name: ref };
  }
  function typeOk(type, v) {
    if (type === "object") return isObject(v);
    if (type === "array") return Array.isArray(v);
    if (type === "string") return typeof v === "string";
    if (type === "integer") return Number.isInteger(v);
    if (type === "number") return typeof v === "number" && Number.isFinite(v);
    if (type === "boolean") return typeof v === "boolean";
    if (type === "null") return v === null;
    return true;
  }
  function check(schema, value, path, errors, rootSchema, rootName, depth = 0) {
    if (!schema || depth > 30) return;
    if (schema.$ref) {
      const r = resolve(schema.$ref, rootSchema, rootName);
      if (!r.schema) { errors.push(`${path}: $ref 无法解析 ${schema.$ref}`); return; }
      check(r.schema, value, path, errors, r.schema, r.name, depth + 1);
      return;
    }
    if (schema.allOf) for (const s of schema.allOf) check(s, value, path, errors, rootSchema, rootName, depth + 1);
    if (schema.type) {
      const types = Array.isArray(schema.type) ? schema.type : [schema.type];
      if (!types.some((t) => typeOk(t, value))) { errors.push(`${path}: 类型应为 ${types.join("|")}`); return; }
    }
    if (schema.const !== undefined && !same(value, schema.const)) errors.push(`${path}: 必须等于 ${JSON.stringify(schema.const)}`);
    if (schema.enum && !schema.enum.some((x) => same(x, value))) errors.push(`${path}: 不在枚举 ${JSON.stringify(schema.enum)}`);
    if (typeof value === "string") {
      if (schema.minLength !== undefined && value.length < schema.minLength) errors.push(`${path}: 长度 < ${schema.minLength}`);
      if (schema.maxLength !== undefined && value.length > schema.maxLength) errors.push(`${path}: 长度 > ${schema.maxLength}`);
      if (schema.pattern && !(new RegExp(schema.pattern, "u")).test(value)) errors.push(`${path}: 不匹配 ${schema.pattern}`);
    }
    if (typeof value === "number") {
      if (schema.minimum !== undefined && value < schema.minimum) errors.push(`${path}: < ${schema.minimum}`);
      if (schema.maximum !== undefined && value > schema.maximum) errors.push(`${path}: > ${schema.maximum}`);
    }
    if (Array.isArray(value)) {
      if (schema.minItems !== undefined && value.length < schema.minItems) errors.push(`${path}: 项数 < ${schema.minItems}`);
      if (schema.maxItems !== undefined && value.length > schema.maxItems) errors.push(`${path}: 项数 > ${schema.maxItems}`);
      if (schema.items) value.forEach((v, i) => check(schema.items, v, `${path}[${i}]`, errors, rootSchema, rootName, depth + 1));
    }
    if (isObject(value)) {
      for (const k of schema.required ?? []) if (!(k in value)) errors.push(`${path}: 缺必填 ${k}`);
      for (const [k, v] of Object.entries(value)) {
        if (schema.properties && schema.properties[k]) check(schema.properties[k], v, `${path}.${k}`, errors, rootSchema, rootName, depth + 1);
        else if (schema.additionalProperties === false) errors.push(`${path}.${k}: 未知字段`);
        else if (isObject(schema.additionalProperties)) check(schema.additionalProperties, v, `${path}.${k}`, errors, rootSchema, rootName, depth + 1);
      }
    }
  }
  return {
    validate(name, value) {
      const schema = load(name);
      const errors = [];
      check(schema, value, name, errors, schema, name);
      return errors;
    },
  };
}
