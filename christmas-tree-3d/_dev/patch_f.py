# -*- coding: utf-8 -*-
"""F：进入页面即尝试自动播放；被浏览器拦截时，首次交互（页面任意处）自动开始。"""
import pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "src" / "scene.js"
s = p.read_text(encoding="utf-8")


def rep(old, new):
    global s
    if old not in s:
        raise SystemExit("MISS >>> " + old[:90])
    s = s.replace(old, new, 1)


# ---------------------------------------------------------------- 1. 合成器：先 resume 成功再排期，避免挂起时"积压后一起爆"
rep("""  function startSynth() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!synth) {
      var ctx = new AC();
      var master = ctx.createGain();
      master.gain.value = volume * 0.85;
      master.connect(ctx.destination);
      synth = { ctx: ctx, master: master, step: 0, next: 0, timer: 0 };
    }
    if (synth.ctx.state === 'suspended') synth.ctx.resume();
    synth.master.gain.setTargetAtTime(volume * 0.85, synth.ctx.currentTime, 0.05);
    synth.step = 0;
    synth.next = synth.ctx.currentTime + 0.12;
    clearInterval(synth.timer);
    synth.timer = setInterval(tickSynth, 80);
    tickSynth();
  }""",
    """  function startSynth(onBlocked) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      if (onBlocked) onBlocked();
      return;
    }
    if (!synth) {
      var ctx = new AC();
      var master = ctx.createGain();
      master.gain.value = volume * 0.85;
      master.connect(ctx.destination);
      synth = { ctx: ctx, master: master, step: 0, next: 0, timer: 0 };
    }

    var begin = function () {
      synth.master.gain.setTargetAtTime(volume * 0.85, synth.ctx.currentTime, 0.05);
      synth.step = 0;
      synth.next = synth.ctx.currentTime + 0.12;
      clearInterval(synth.timer);
      synth.timer = setInterval(tickSynth, 80);
      tickSynth();
    };

    // 上下文被自动播放策略挂起时，resume() 会等到有用户手势才 resolve；
    // 没恢复成功就不要排期，否则恢复瞬间会把攒下的音符一次性倒出来
    if (synth.ctx.state === 'suspended') {
      var pr = synth.ctx.resume();
      if (pr && pr.then) {
        pr.then(function () {
          if (synth.ctx.state === 'running') begin();
          else if (onBlocked) onBlocked();
        }).catch(function () {
          if (onBlocked) onBlocked();
        });
      } else if (onBlocked) {
        onBlocked();
      }
    } else {
      begin();
    }
  }""")

# ---------------------------------------------------------------- 2. 播放/暂停里的人为状态
rep("""  function stopPlay() {
    if (audioEl) audioEl.pause();
    stopSynth();
    isPlaying = false;
    syncPlayerUI();
  }""",
    """  function stopPlay() {
    if (audioEl) audioEl.pause();
    stopSynth();
    isPlaying = false;
    syncPlayerUI();
  }

  /* ---- 自动播放：能放就放，放不了就等第一次交互 ---- */
  var autostartPending = false;
  var userPaused = false;

  function setPending(on) {
    autostartPending = on;
    if (playerEl) playerEl.classList.toggle('is-armed', on);
    if (plTitle) plTitle.textContent = on ? '轻触页面即播放' : trackLabel(TRACKS[trackIdx]);
    if (plBtn && on) plBtn.setAttribute('aria-label', '轻触页面即播放音乐');
  }

  function markUserPaused() {
    userPaused = true;
    disarmGesture();
    setPending(false);
  }

  var gestureArmed = false;
  function disarmGesture() {
    if (!gestureArmed) return;
    gestureArmed = false;
    document.removeEventListener('pointerdown', onFirstGesture, true);
    document.removeEventListener('touchstart', onFirstGesture, true);
    document.removeEventListener('keydown', onFirstGesture, true);
  }

  function onFirstGesture(e) {
    // 点播放按钮本身交给它自己的 click 处理，避免"启动后又被切到暂停"
    if (plBtn && (e.target === plBtn || plBtn.contains(e.target))) {
      disarmGesture();
      setPending(false);
      return;
    }
    if (userPaused) {
      disarmGesture();
      return;
    }
    disarmGesture();
    setPending(false);
    startPlay();
  }

  function armGesture() {
    if (gestureArmed || userPaused) return;
    gestureArmed = true;
    document.addEventListener('pointerdown', onFirstGesture, true);
    document.addEventListener('touchstart', onFirstGesture, true);
    document.addEventListener('keydown', onFirstGesture, true);
  }

  function tryAutostart() {
    var t = TRACKS[trackIdx];
    if (t.url) {
      if (!audioEl || audioEl.getAttribute('data-src') !== t.url) {
        if (audioEl) audioEl.pause();
        audioEl = document.createElement('audio');
        audioEl.loop = true;
        audioEl.preload = 'auto';
        audioEl.setAttribute('data-src', t.url);
        audioEl.src = t.url;
        audioEl.volume = volume;
        audioEl.addEventListener('error', function () {
          audioEl = null;
          startSynth(function () { setPending(true); armGesture(); });
        });
      }
      var pr = audioEl.play();
      if (pr && pr.then) {
        pr.then(function () {
          isPlaying = true;
          setPending(false);
          syncPlayerUI();
        }).catch(function () {
          // 被自动播放策略拦住：等第一次交互
          setPending(true);
          armGesture();
        });
      } else {
        isPlaying = true;
        syncPlayerUI();
      }
    } else {
      startSynth(function () {
        setPending(true);
        armGesture();
      });
      isPlaying = true;
      setPending(false);
      syncPlayerUI();
      // 合成器是异步 resume 的，稍后再确认一次是否真的跑起来了
      setTimeout(function () {
        if (synth && synth.ctx.state !== 'running' && !userPaused) {
          isPlaying = false;
          syncPlayerUI();
          setPending(true);
          armGesture();
        }
      }, 320);
    }
  }""")

# ---------------------------------------------------------------- 3. 按钮与对外接口：记录"人为暂停"
rep("""  if (plBtn) {
    plBtn.addEventListener('click', function () {
      if (isPlaying) stopPlay(); else startPlay();
    });""",
    """  if (plBtn) {
    plBtn.addEventListener('click', function () {
      if (isPlaying) {
        stopPlay();
        markUserPaused();
      } else {
        userPaused = false;
        setPending(false);
        startPlay();
      }
    });""")

rep("""    play: startPlay,
    pause: stopPlay,""",
    """    play: function () { userPaused = false; setPending(false); startPlay(); },
    pause: function () { stopPlay(); markUserPaused(); },""")

# ---------------------------------------------------------------- 4. 启动时尝试自动播放
rep("""  syncPlayerUI();
  applyTheme(CFG.defaultTheme || 'classic', true);""",
    """  syncPlayerUI();
  applyTheme(CFG.defaultTheme || 'classic', true);

  // 进页面就试着响；被拦则等第一次交互（点/触/按键任意位置）
  if (MUSIC.autoplay !== false) tryAutostart();""")

p.write_text(s, encoding="utf-8")
print("F ok")
