import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';

const schemaFile = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'schema', 'units.json');
const schema = JSON.parse(readFileSync(schemaFile, 'utf-8'));

const ajv = new Ajv2020({ strict: false, allErrors: true });
ajv.addSchema(schema);
const validateCron = ajv.getSchema(`${schema.$id}#/defs/cron-expression`);

test('the units document itself accepts an object with properties', () => {
    assert.ok(ajv.validate(schema.$id, { unit: 'seconds', value: 30 }));
});

test('a cron expression accepts *, ranges, lists, steps and names', () => {
    for (const cron of ['0 0 1 1 0', '* * * * *', '*/15 9-17 * * 1-5', '0 0,12 1-31/2 */2 *', '00  09 01 01 6', '0 0 * * 7', '5 4 * Jan sun', '0 0 1 DEC MON', '*/05 * * * *', '1-10/02 * * * *', '0 0 0 0 *']) {
        assert.ok(validateCron(cron), cron);
    }
});

test('a cron expression rejects values out of range and malformed fields', () => {
    for (const cron of ['60 * * * *', '* 24 * * *', '* * 32 * *', '* * * 13 *', '* * * * 8', '* * * *', '* * * * * *', '*/0 * * * *', '*/00 * * * *', '5/2 * * * *', '1- * * * *', '1,,2 * * * *', '* * * jan-mar *', '@daily', ' 0 0 * * 0']) {
        assert.equal(validateCron(cron), false, cron);
    }
});
