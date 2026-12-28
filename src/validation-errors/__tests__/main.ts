import { describe, it, expect } from 'vite-plus/test';
import Ajv from 'ajv';
import betterAjvErrors from '../../';
import { getSchemaAndData } from '../../test-helpers';

describe('Main', () => {
  it('should support js output format for default errors', async () => {
    const [schema, data] = await getSchemaAndData('default', __dirname);

    const ajv = new Ajv();
    const validate = ajv.compile(schema);
    const valid = validate(data);
    expect(valid).toBeFalsy();

    const res = betterAjvErrors(schema, data, validate.errors, {
      format: 'js',
    });
    expect(res).toMatchSnapshot();
  });

  it('should support js output format for required errors', async () => {
    const [schema, data] = await getSchemaAndData('required', __dirname);

    const ajv = new Ajv();
    const validate = ajv.compile(schema);
    const valid = validate(data);
    expect(valid).toBeFalsy();

    const res = betterAjvErrors(schema, data, validate.errors, {
      format: 'js',
    });
    expect(res).toMatchSnapshot();
  });

  it('should support js output format for additionalProperties errors', async () => {
    const [schema, data] = await getSchemaAndData('additionalProperties', __dirname);

    const ajv = new Ajv();
    const validate = ajv.compile(schema);
    const valid = validate(data);
    expect(valid).toBeFalsy();

    const res = betterAjvErrors(schema, data, validate.errors, {
      format: 'js',
    });
    expect(res).toMatchSnapshot();
  });

  it('should support js output format for enum errors', async () => {
    const [schema, data] = await getSchemaAndData('enum', __dirname);

    const ajv = new Ajv();
    const validate = ajv.compile(schema);
    const valid = validate(data);
    expect(valid).toBeFalsy();

    const res = betterAjvErrors(schema, data, validate.errors, {
      format: 'js',
    });
    expect(res).toMatchSnapshot();
  });

  it('should not crash when data is undefined (issue #154)', () => {
    // When AJV validates against a schema expecting an object and the caller
    // passes `undefined` as data (e.g. a file that failed to parse),
    // betterAjvErrors used to crash with
    // "Cannot read properties of undefined (reading 'charAt')"
    // because JSON.stringify(undefined) returns undefined, not a string.
    const schema = { type: 'object' };
    const ajv = new Ajv();
    const validate = ajv.compile(schema);
    validate(undefined as unknown as object);

    expect(() =>
      betterAjvErrors(schema, undefined, validate.errors, { format: 'js' })
    ).not.toThrow();
  });

  it('should not crash when data is null (issue #154)', () => {
    const schema = { type: 'object' };
    const ajv = new Ajv();
    const validate = ajv.compile(schema);
    validate(null as unknown as object);

    expect(() => betterAjvErrors(schema, null, validate.errors, { format: 'js' })).not.toThrow();
  });
});
