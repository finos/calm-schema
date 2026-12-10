import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';

const schemaDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'schema');
const ajv = new Ajv2020({ strict: false, allErrors: true });
for (const file of ['core.json', 'interface.json', 'control.json', 'flow.json', 'control-requirement.json', 'units.json']) {
    ajv.addSchema(JSON.parse(readFileSync(path.join(schemaDir, file), 'utf-8')));
}
const core = JSON.parse(readFileSync(path.join(schemaDir, 'core.json'), 'utf-8'));
const validateArchitecture = ajv.getSchema(core.$id);

const architecture = (relationship) => ({
    nodes: [
        { 'unique-id': 'web', 'node-type': 'webclient', name: 'Web', description: 'Web client' },
        { 'unique-id': 'api', 'node-type': 'service', name: 'API', description: 'API service' },
    ],
    relationships: [
        {
            'unique-id': 'web-api',
            'relationship-type': { connects: { source: { node: 'web' }, destination: { node: 'api' } } },
            ...relationship,
        },
    ],
});

test('a relationship that sets protocol, as in 1.3, is still valid', () => {
    const valid = validateArchitecture(architecture({ protocol: 'HTTPS' }));
    assert.ok(valid, JSON.stringify(validateArchitecture.errors));
});

test('a relationship can set a protocol value that was not in the 1.3 enum', () => {
    const valid = validateArchitecture(architecture({ protocol: 'gRPC' }));
    assert.ok(valid, JSON.stringify(validateArchitecture.errors));
});
