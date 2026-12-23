import {trackMusic} from './assets/music/catalog.js';

export function circuitMusic(track) {
  const venue = typeof track === 'string' ? track :
    track?.aiVenue ?? track?.id ?? (track?.ironworks ? 'iron' : 'parkway');
  return Object.hasOwn(trackMusic, venue) ? trackMusic[venue] : undefined;
}

// Keep only the most recently selected race's decoded audio. A new selection
// cancels any older fetch, while a restart of the same track reuses its buffer.
export function createRaceMusicLoader({request = fetch, warn = console.warn} = {}) {
  let current;

  async function decode(context, url, track, signal) {
    const response = await request(url, {signal});
    if (!response.ok) throw Error(`Race music: ${response.status}`);
    const buffer = await context.decodeAudioData(await response.arrayBuffer());
    if (signal.aborted) throw signal.reason;
    const loopStart = track?.loopStart ?? 0;
    const loopEnd = Math.min(track?.loopEnd ?? buffer.duration, buffer.duration);
    if (!(loopEnd > loopStart)) throw Error('Race music has no playable loop');
    return {buffer, loopStart, loopEnd};
  }

  function load(context, circuit, fallbackUrl) {
    const track = circuitMusic(circuit);
    const url = track ? new URL(`./assets/music/${track.file}`, import.meta.url).href : fallbackUrl;
    if (current?.context === context && current.url === url) return current.promise;
    current?.controller.abort();

    const controller = new AbortController();
    const signal = controller.signal;
    const entry = {context, url, controller};
    current = entry;
    entry.promise = decode(context, url, track, signal).catch(async error => {
      if (signal.aborted || !track || !fallbackUrl) throw error;
      warn(`Unable to load ${track.title}; using default race music`, error);
      const fallback = await decode(context, fallbackUrl, undefined, signal);
      // Retry the circuit music on the next start if delivery was interrupted.
      if (current === entry) current = undefined;
      return fallback;
    }).catch(error => {
      if (current === entry) current = undefined;
      throw error;
    });
    return entry.promise;
  }

  return {load};
}
