const muteKey = 'snack-heist.audio-muted';
const effectFiles = {hit:'hit.wav', miss:'miss.wav', pass:'pass.wav'};

function createGameAudio(platform) {
  const available = typeof platform.createInnerAudioContext === 'function';
  const effects = {};
  let muted = false;
  let music;
  let musicPlaying = false;
  try { muted = platform.getStorageSync(muteKey) === true; } catch (error) {}

  function createTrack(file, loop) {
    const track = platform.createInnerAudioContext();
    track.src = 'audio/' + file;
    track.loop = loop;
    track.obeyMuteSwitch = true;
    return track;
  }

  function syncMusic(playing) {
    const shouldPlay = available && playing && !muted;
    if (shouldPlay === musicPlaying) return;
    musicPlaying = shouldPlay;
    try {
      if (shouldPlay) {
        if (!music) music = createTrack('lunch-break.wav', true);
        music.play();
      } else if (music) {
        music.pause();
      }
    } catch (error) {
      // Audio availability must never interrupt a round.
    }
  }

  function silence() {
    syncMusic(false);
    Object.keys(effects).forEach(name => {
      try { effects[name].stop(); } catch (error) {}
    });
  }

  function toggle() {
    muted = !muted;
    try { platform.setStorageSync(muteKey, muted); } catch (error) {}
    if (muted) silence();
  }

  function playEffect(name) {
    if (!available || muted || !effectFiles[name]) return;
    try {
      const track = effects[name] || (effects[name] = createTrack(effectFiles[name], false));
      if (!track.paused || track.currentTime > 0) track.seek(0);
      track.play();
    } catch (error) {}
  }

  return {available, isMuted:()=>muted, syncMusic, silence, toggle, playEffect};
}

module.exports = {createGameAudio};
