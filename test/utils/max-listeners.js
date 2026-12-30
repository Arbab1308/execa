import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import test from 'node:test';
import {setImmediate} from 'node:timers/promises';
import {incrementMaxListeners} from '../../lib/utils/max-listeners.js';

const testAbort = (title, newMaxListeners, expectedMaxListeners) => {
	test(title, async () => {
		// eslint-disable-next-line unicorn/prefer-event-target
		const emitter = new EventEmitter();
		const controller = new AbortController();
		incrementMaxListeners(emitter, 5, controller.signal);
		if (newMaxListeners !== undefined) {
			emitter.setMaxListeners(newMaxListeners);
		}

		controller.abort();
		// Errors thrown by abort listeners are reported asynchronously
		await setImmediate();
		assert.equal(emitter.getMaxListeners(), expectedMaxListeners);
	});
};

testAbort('Restores the maxListeners on abort', undefined, EventEmitter.defaultMaxListeners);
testAbort('Keeps maxListeners set to 0 before abort', 0, 0);
testAbort('Keeps maxListeners set to Infinity before abort', Infinity, Infinity);
testAbort('Keeps maxListeners lowered below the increment before abort', 2, 2);
testAbort('Does not make maxListeners unlimited when lowered to the increment before abort', 5, 5);
