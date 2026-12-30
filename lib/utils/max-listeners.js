import {addAbortListener} from 'node:events';

// Temporarily increase the maximum number of listeners on an eventEmitter
export const incrementMaxListeners = (eventEmitter, maxListenersIncrement, signal) => {
	const maxListeners = eventEmitter.getMaxListeners();
	if (maxListeners === 0 || maxListeners === Infinity) {
		return;
	}

	eventEmitter.setMaxListeners(maxListeners + maxListenersIncrement);
	addAbortListener(signal, () => {
		// The limit might have been changed since then. Leave it as is, instead of making it unlimited or negative
		const currentMaxListeners = eventEmitter.getMaxListeners();
		if (currentMaxListeners !== Infinity && currentMaxListeners > maxListenersIncrement) {
			eventEmitter.setMaxListeners(currentMaxListeners - maxListenersIncrement);
		}
	});
};
