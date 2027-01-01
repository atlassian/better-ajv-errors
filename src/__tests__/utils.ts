import { describe, it, expect } from 'vite-plus/test';
import { getErrors } from '../utils.js';

describe('utils', () => {
  it('getErrors remaps ajv-errors custom messages', async () => {
    const node = {
      children: {},
      errors: [
        {
          keyword: 'errorMessage',
          dataPath: '/nested',
          schemaPath: '#/errorMessage',
          params: {
            errors: [
              {
                keyword: 'additionalProperties',
                dataPath: '/api/AbortController',
                schemaPath: '#/additionalProperties',
                params: { additionalProperty: 'AbortController$@*)$' },
                message: 'should NOT have additional properties',
              },
            ],
          },
          message: 'Hello world!',
        },
      ],
    };

    const errors = getErrors(node);
    expect(errors).toStrictEqual([
      {
        keyword: 'additionalProperties',
        dataPath: '/api/AbortController',
        schemaPath: '#/additionalProperties',
        params: { additionalProperty: 'AbortController$@*)$' },
        message: 'Hello world!',
      },
    ]);
  });

  it('getErrors expands all underlying errors when errorMessage wraps multiple violations (issue #188)', async () => {
    // When a single errorMessage covers multiple underlying errors (e.g. a schema-level
    // errorMessage string that applies to all keywords on one property), every underlying
    // error should produce a separate output entry.  The original code used params.errors[0]
    // only, silently dropping additional errors.
    const node = {
      children: {},
      errors: [
        {
          keyword: 'errorMessage',
          instancePath: '/value',
          schemaPath: '#/properties/value/errorMessage',
          params: {
            errors: [
              {
                keyword: 'type',
                instancePath: '/value',
                schemaPath: '#/properties/value/type',
                params: { type: 'string' },
                message: 'must be string',
              },
              {
                keyword: 'minLength',
                instancePath: '/value',
                schemaPath: '#/properties/value/minLength',
                params: { limit: 3 },
                message: 'must NOT have fewer than 3 characters',
              },
            ],
          },
          message: 'Custom: value is invalid',
        },
      ],
    };

    const errors = getErrors(node);

    // Both underlying errors should be returned, each carrying the custom message.
    expect(errors).toHaveLength(2);
    expect(errors[0]).toStrictEqual({
      keyword: 'type',
      instancePath: '/value',
      schemaPath: '#/properties/value/type',
      params: { type: 'string' },
      message: 'Custom: value is invalid',
    });
    expect(errors[1]).toStrictEqual({
      keyword: 'minLength',
      instancePath: '/value',
      schemaPath: '#/properties/value/minLength',
      params: { limit: 3 },
      message: 'Custom: value is invalid',
    });
  });
});
