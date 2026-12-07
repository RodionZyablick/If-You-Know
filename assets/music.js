(function (root) {
  'use strict';
  const MAX_BYTES = 24 * 1024 * 1024;
  const MAX_DURATION = 15 * 60;
  const MAX_ANALYSIS = 30;
  const verifiedProbes = new WeakMap();
  function error(code){ return Object.assign(new Error(code), { code }); }

  // Read duration before decoding compressed input so a small but very long
  // recording cannot ask Web Audio to allocate an unbounded PCM buffer.
  function inspect(file) {
    return new Promise((resolve, reject) => {
      const player = document.createElement('audio');
      const url = URL.createObjectURL(file);
      let timer;
      const clean = () => {
        clearTimeout(timer);
        player.onloadedmetadata = player.onerror = null;
        player.removeAttribute('src');
        player.load();
        URL.revokeObjectURL(url);
      };
      player.preload = 'metadata';
      player.onloadedmetadata = () => {
        const duration = player.duration;
        clean();
        if (!Number.isFinite(duration) || duration <= 0) reject(error('unreadable'));
        else if (duration > MAX_DURATION) reject(error('too-long'));
        else resolve(duration);
      };
      player.onerror = () => { clean(); reject(error('unreadable')); };
      timer = setTimeout(() => { clean(); reject(error('timeout')); }, 9000);
      player.src = url;
    });
  }

  function profile(buffer) {
    const length = Math.min(buffer.length, Math.floor(buffer.sampleRate * MAX_ANALYSIS));
    const channelCount = Math.min(buffer.numberOfChannels, 2);
    const channels = Array.from({ length: channelCount }, (_, i) => buffer.getChannelData(i));
    const size = Math.max(32, Math.floor(buffer.sampleRate * .02));
    const rate = buffer.sampleRate / size;
    const dt = 1 / buffer.sampleRate;
    const lowMix = 1 - Math.exp(-2 * Math.PI * 240 * dt);
    const highMix = 1 - Math.exp(-2 * Math.PI * 1750 * dt);
    const transients = [];
    let low = 0, smooth = 0, totalPower = 0, highPower = 0, lowPower = 0;
    let old = [-11, -11, -11], maximum = 0, amplitudes = [];
    for (let pos = 0; pos + size <= length; pos += size) {
      let e = 0, lo = 0, hi = 0;
      for (let i = pos; i < pos + size; i++) {
        // Avoid disappearing phase-inverted stereo by choosing the more
        // energetic per-channel value when the sum nearly cancels.
        const l = channels[0][i], r = channelCount > 1 ? channels[1][i] : l;
        const mid = (l + r) * .5;
        const x = Math.abs(mid) >= .16 * Math.max(Math.abs(l), Math.abs(r)) ? mid : (Math.abs(l) >= Math.abs(r) ? l : r);
        low += lowMix * (x - low);
        smooth += highMix * (x - smooth);
        e += x*x; lo += low*low; hi += (x-smooth)*(x-smooth);
      }
      totalPower += e;
      highPower += hi;
      lowPower += lo;
      const amp = Math.sqrt(e / size);
      amplitudes.push(amp);
      maximum = Math.max(maximum, amp);
      const energies = [e, lo, hi].map(v => Math.log(1e-7 + Math.sqrt(v / size)));
      const flux = pos ? energies.reduce((sum, val, i) => sum + Math.max(0, val - old[i]) * [1,.85,.68][i], 0) : 0;
      transients.push(flux);
      old = energies;
    }
    const duration = buffer.duration;
    if (totalPower < 1e-7 || maximum < .001 || transients.length < rate * 3.5)
      return { mood: 'tender', pace: 'slow', bpm: null, duration };
    const sorted = transients.slice().sort((a,b) => a-b);
    const floor = sorted[Math.floor(sorted.length * .68)];
    const cap = Math.max(.12, sorted[Math.floor(sorted.length * .98)]);
    const onset = transients.map((n,i) => amplitudes[i] > maximum * .025 ? Math.max(0,Math.min(n,cap)-floor) : 0);
    const mean = onset.reduce((a,b) => a+b, 0) / onset.length;
    for(let i=0;i<onset.length;i++) onset[i] -= mean;
    function corr(lag) {
      let x=0,y=0,z=0;
      for(let i=lag;i<onset.length;i++){const a=onset[i],b=onset[i-lag]; x+=a*b;y+=a*a;z+=b*b;}
      return x / Math.sqrt(y*z || 1);
    }
    const scores=[];
    for(let lag=Math.floor(rate*60/160);lag<=Math.ceil(rate*60/62);lag++){
      const c=corr(lag);
      if(c < corr(lag-1) || c < corr(lag+1)) continue;
      const b=60*rate/lag;
      const support=lag*2<onset.length*.6 ? Math.max(0,corr(lag*2))*.21 : 0;
      scores.push({b, c, rank:c + support - .0007*Math.abs(b-103)});
    }
    scores.sort((a,b) => b.rank-a.rank);
    const best=scores[0];
    const bpm=best && best.c>=.17 && best.rank>=.21 ? Math.round(best.b) : null;
    const high=highPower/totalPower, bass=lowPower/totalPower;
    const audible=amplitudes.filter(v => v > maximum * .04).sort((a,b)=>a-b);
    const dynamic=audible.length ? audible[Math.floor(audible.length*.87)] / Math.max(.00001,audible[Math.floor(audible.length*.22)]) : 1;
    const pace=bpm !== null && bpm>=117 ? 'fast' : bpm !== null && bpm>=88 ? 'normal' : 'slow';
    const mood = high>.23 && (pace==='fast'||(pace==='normal'&&dynamic<3.7)) ? 'bright'
      : (bass>.54 && dynamic>3.3 || pace==='fast' && high<.18) ? 'cinematic'
      : high<.135 && (pace==='slow'||dynamic>2.6) ? 'nostalgic' : 'tender';
    return { mood, pace, bpm, duration };
  }

  async function probe(file) {
    if (!file || !Number.isFinite(file.size) || file.size <= 0) throw error('unreadable');
    if (file.size > MAX_BYTES) throw error('too-large');
    const result = Object.freeze({ duration: await inspect(file) });
    verifiedProbes.set(result, file);
    return result;
  }

  async function analyze(file, metadata) {
    // Metadata from our probe can avoid a second HTMLAudioElement/file read.
    // Enforce the safe bounds even if this call explicitly supplies metadata.
    if (!file || !Number.isFinite(file.size) || file.size <= 0) throw error('unreadable');
    if (file.size > MAX_BYTES) throw error('too-large');
    const Audio = root.AudioContext || root.webkitAudioContext;
    const Offline = root.OfflineAudioContext || root.webkitOfflineAudioContext;
    if (!Audio && !Offline) throw error('unsupported');
    const { duration } = metadata && verifiedProbes.get(metadata) === file ? metadata : await probe(file);
    let context;
    try {
      // Downsample before analysis to keep the offline CPU budget small.
      context = Offline ? new Offline(1,1,12000) : new Audio();
      const buffer = await context.decodeAudioData(await file.arrayBuffer());
      if (!buffer || !Number.isFinite(buffer.duration) || buffer.duration > MAX_DURATION+.5 || !buffer.numberOfChannels) throw error('unreadable');
      return { ...profile(buffer), duration };
    } catch (err) {
      if (err && err.code === 'unreadable') throw err;
      throw error('unreadable');
    } finally {
      if (context && typeof context.close === 'function') {
        try { await context.close(); } catch (_) {}
      }
    }
  }
  if(typeof module !== 'undefined' && module.exports) module.exports = { analyze, probe, profile, MAX_BYTES, MAX_ANALYSIS };
  root.LoveMusic = Object.freeze({ analyze, probe, MAX_BYTES, MAX_ANALYSIS });
})(typeof window !== 'undefined' ? window : globalThis);
