(() => {
  const audio = document.getElementById('music-audio');
  const toggle = document.querySelector('[data-music-toggle]');
  const status = document.querySelector('[data-music-status]');
  if (!audio || !toggle || !status) return;

  const label = toggle.querySelector('.music-toggle__text');
  const COPY = {
    'zh-CN': {
      play: '播放', pause: '暂停',
      idle: '按播放开始', blocked: '按播放开始', loading: '正在加载…',
      playing: '正在播放', paused: '已暂停', ended: '播放结束',
      error: '音频加载失败，可再次点击播放',
      playLabel: '播放 Marooned（Pink Floyd）', pauseLabel: '暂停 Marooned（Pink Floyd）',
      title: 'Marooned · Pink Floyd',
    },
    en: {
      play: 'Play', pause: 'Pause',
      idle: 'Press play to start', blocked: 'Press play to start', loading: 'Loading…',
      playing: 'Now playing', paused: 'Paused', ended: 'Finished',
      error: 'Audio failed to load — press play to try again',
      playLabel: 'Play Marooned by Pink Floyd', pauseLabel: 'Pause Marooned by Pink Floyd',
      title: 'Marooned · Pink Floyd',
    },
  };

  const currentLanguage = () => (document.documentElement.lang === 'en' ? 'en' : 'zh-CN');
  let phase = 'idle';

  audio.volume = 0.25;
  audio.loop = false;

  function render() {
    const copy = COPY[currentLanguage()];
    const playing = phase === 'playing';
    if (label) label.textContent = playing ? copy.pause : copy.play;
    toggle.setAttribute('aria-label', playing ? copy.pauseLabel : copy.playLabel);
    toggle.setAttribute('aria-pressed', String(playing));
    toggle.setAttribute('title', `${copy.title} — ${copy[phase] ?? copy.idle}`);
    toggle.dataset.state = phase;
    status.textContent = copy[phase] ?? copy.idle;
  }

  function setPhase(next) {
    phase = next;
    render();
  }

  function start() {
    setPhase('loading');
    const attempt = audio.play();
    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch(error => {
        if (error && error.name === 'NotAllowedError') setPhase('blocked');
        else if (error && error.name === 'AbortError') setPhase(audio.paused ? 'idle' : 'playing');
        else setPhase('error');
      });
    }
  }

  audio.addEventListener('playing', () => setPhase('playing'));
  audio.addEventListener('pause', () => {
    if (!audio.ended && phase !== 'error' && phase !== 'blocked') setPhase('paused');
  });
  audio.addEventListener('ended', () => setPhase('ended'));
  audio.addEventListener('waiting', () => {
    if (phase === 'playing') setPhase('loading');
  });
  audio.addEventListener('error', () => setPhase('error'));

  toggle.addEventListener('click', () => {
    if (!audio.paused) {
      audio.pause();
      return;
    }
    if (audio.error) audio.load();
    start();
  });

  // 语言切换只重绘文案，不碰播放状态；默认静音不自动播放，仅在访客手动点击时播放
  document.addEventListener('pagelanguage', render);
  render();
})();
