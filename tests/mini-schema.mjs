// Minimal JSON Schema (draft 2020-12 subset) validator for the keywords used by
// schema/story.schema.json. No external dependencies; used by local/CI tests.

function resolveRef(root, ref) {
  if (typeof ref !== 'string' || !ref.startsWith('#/')) {
    throw new Error(`Unsupported $ref: ${ref}`);
  }
  return ref.slice(2).split('/').reduce((node, key) => {
    if (node && Object.prototype.hasOwnProperty.call(node, key)) return node[key];
    throw new Error(`Unresolved $ref: ${ref}`);
  }, root);
}

function typeOf(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  if (Number.isInteger(value)) return 'integer';
  return typeof value;
}

export function validateAgainstSchema(rootSchema, data) {
  const errors = [];

  function validate(schema, value, path) {
    if (schema === true || schema === undefined) return;
    if (schema === false) {
      errors.push(`${path}: schema is false`);
      return;
    }
    if (schema.$ref) {
      validate(resolveRef(rootSchema, schema.$ref), value, path);
      return;
    }
    if (schema.type) {
      const allowed = Array.isArray(schema.type) ? schema.type : [schema.type];
      const actual = typeOf(value);
      const ok = allowed.includes(actual) || (actual === 'integer' && allowed.includes('number'));
      if (!ok) {
        errors.push(`${path}: expected ${allowed.join('|')}, got ${actual}`);
        return;
      }
    }
    if (Object.prototype.hasOwnProperty.call(schema, 'const')) {
      if (JSON.stringify(value) !== JSON.stringify(schema.const)) {
        errors.push(`${path}: expected const ${JSON.stringify(schema.const)}`);
      }
    }
    if (schema.enum && !schema.enum.some((entry) => JSON.stringify(entry) === JSON.stringify(value))) {
      errors.push(`${path}: value ${JSON.stringify(value)} not in enum`);
    }
    if (typeof value === 'string') {
      if (schema.minLength !== undefined && [...value].length < schema.minLength) errors.push(`${path}: shorter than minLength`);
      if (schema.maxLength !== undefined && [...value].length > schema.maxLength) errors.push(`${path}: longer than maxLength`);
      if (schema.pattern && !new RegExp(schema.pattern).test(value)) errors.push(`${path}: does not match pattern ${schema.pattern}`);
    }
    if (typeof value === 'number') {
      if (schema.minimum !== undefined && value < schema.minimum) errors.push(`${path}: below minimum`);
      if (schema.maximum !== undefined && value > schema.maximum) errors.push(`${path}: above maximum`);
    }
    if (Array.isArray(value)) {
      if (schema.minItems !== undefined && value.length < schema.minItems) errors.push(`${path}: fewer than minItems`);
      if (schema.maxItems !== undefined && value.length > schema.maxItems) errors.push(`${path}: more than maxItems`);
      if (schema.uniqueItems) {
        const seen = new Set(value.map((entry) => JSON.stringify(entry)));
        if (seen.size !== value.length) errors.push(`${path}: items are not unique`);
      }
      if (schema.items && schema.items !== true) {
        value.forEach((entry, index) => validate(schema.items, entry, `${path}[${index}]`));
      }
    }
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      if (Array.isArray(schema.required)) {
        for (const key of schema.required) {
          if (!Object.prototype.hasOwnProperty.call(value, key)) errors.push(`${path}: missing required property ${key}`);
        }
      }
      if (schema.minProperties !== undefined && Object.keys(value).length < schema.minProperties) {
        errors.push(`${path}: fewer than minProperties`);
      }
      if (schema.propertyNames) {
        for (const key of Object.keys(value)) validate(schema.propertyNames, key, `${path} key ${key}`);
      }
      for (const [key, entry] of Object.entries(value)) {
        if (schema.properties && Object.prototype.hasOwnProperty.call(schema.properties, key)) {
          validate(schema.properties[key], entry, `${path}.${key}`);
        } else if (schema.additionalProperties === false) {
          errors.push(`${path}: unexpected property ${key}`);
        } else if (schema.additionalProperties && typeof schema.additionalProperties === 'object') {
          validate(schema.additionalProperties, entry, `${path}.${key}`);
        }
      }
    }
    if (schema.allOf) schema.allOf.forEach((sub) => validate(sub, value, path));
    if (schema.anyOf) {
      const branchErrors = schema.anyOf.map((sub) => {
        const before = errors.length;
        validate(sub, value, path);
        const produced = errors.splice(before);
        return produced;
      });
      if (!branchErrors.some((produced) => produced.length === 0)) {
        errors.push(`${path}: anyOf did not match`);
      }
    }
    if (schema.oneOf) {
      const branchErrors = schema.oneOf.map((sub) => {
        const before = errors.length;
        validate(sub, value, path);
        const produced = errors.splice(before);
        return produced;
      });
      const matches = branchErrors.filter((produced) => produced.length === 0).length;
      if (matches !== 1) errors.push(`${path}: oneOf matched ${matches} branches`);
    }
    if (schema.if) {
      const before = errors.length;
      validate(schema.if, value, path);
      const conditionMet = errors.length === before;
      if (!conditionMet) errors.length = before;
      if (conditionMet && schema.then) validate(schema.then, value, path);
      if (!conditionMet && schema.else) validate(schema.else, value, path);
    }
  }

  validate(rootSchema, data, '$');
  return errors;
}
