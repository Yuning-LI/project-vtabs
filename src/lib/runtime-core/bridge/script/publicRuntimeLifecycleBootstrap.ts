import {
  PUBLIC_RUNTIME_HOST_MESSAGE_EVENT,
  PUBLIC_RUNTIME_PLAYBACK_NOTE_SELECTION_MESSAGE
} from '../publicRuntimeMessageTypes.ts'

const PUBLIC_RUNTIME_LIFECYCLE_BOOTSTRAP_CONFIG = {
  attributes: {
    sheetMenuGuard: 'data-vtabs-container-sheet-menu-guard'
  },
  selectors: {
    containerMount: '[data-public-runtime-dom-mount="true"]',
    note: '.note',
    sheet: '#sheet'
  },
  timings: {
    drawPatchPollMs: 60,
    initialSyncIntervalMs: 120,
    redrawDelayMs: 120,
    resizeObserverPostSizeDelayMs: 80,
    postDrawSyncDelayMs: 60
  },
  initialSync: {
    maxAttempts: 45,
    minReadyAttempts: 4,
    readySuccessfulRenders: 4
  }
} as const

/* KEEP: 功能已迁移至自有界面，底层逻辑复用，禁止删除 */
export function buildPublicRuntimeLifecycleBootstrapScript() {
  return `
  var publicRuntimeLifecycleConfig = ${JSON.stringify(PUBLIC_RUNTIME_LIFECYCLE_BOOTSTRAP_CONFIG)};
  var resizeTimer = null;
  var initialSyncTimer = null;
  var runtimeReadyPosted = false;

  function syncRuntimeSheetLayout() {
    renderLetterTrack();
    postSize();
  }

  function requestRuntimeRedraw() {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      try {
        preparePlaybackBeforeRuntimeRedraw();
        // 授权 runtime 很多布局值是在 Song.draw() 里一次性计算并写入 DOM 的。
        // 外层尺寸变化后，最稳妥的办法就是重新走一次原始 draw。
        var runtimeSong = getPublicRuntimeSong();
        if (runtimeSong && typeof runtimeSong.draw === 'function') {
          runtimeSong.draw();
        }
        preservePausedPlaybackBeforeRuntimeRedraw();
        schedulePausedPlaybackPreservationAfterRuntimeRedraw();
      } catch (error) {
        console.error(error);
      }
      window.setTimeout(function () {
        syncRuntimeSheetLayout();
      }, publicRuntimeLifecycleConfig.timings.postDrawSyncDelayMs);
    }, publicRuntimeLifecycleConfig.timings.redrawDelayMs);
  }

  function preparePlaybackBeforeRuntimeRedraw() {
    if (typeof preparePublicPlaybackForRuntimeRedraw === 'function') {
      preparePublicPlaybackForRuntimeRedraw();
      return;
    }
    preservePausedPlaybackBeforeRuntimeRedraw();
  }

  function preservePausedPlaybackBeforeRuntimeRedraw() {
    if (typeof preservePublicPlaybackPausedState === 'function') {
      preservePublicPlaybackPausedState();
    }
  }

  function schedulePausedPlaybackPreservationAfterRuntimeRedraw() {
    [60, 220, 600].forEach(function (delay) {
      window.setTimeout(preservePausedPlaybackBeforeRuntimeRedraw, delay);
    });
  }

  function applyPublicRuntimeDisplaySettings(settings) {
    if (!settings || typeof settings !== 'object') {
      return;
    }

    if (
      settings.sheetScale !== null &&
      settings.sheetScale !== undefined &&
      settings.sheetScale !== ''
    ) {
      applyPublicRuntimeSheetScale(settings.sheetScale);
    }

    if (
      settings.instrument !== null &&
      settings.instrument !== undefined &&
      settings.instrument !== ''
    ) {
      applyPublicRuntimeInstrumentSelection(settings.instrument);
    }

    if (
      settings.fingeringIndex !== null &&
      settings.fingeringIndex !== undefined &&
      settings.fingeringIndex !== ''
    ) {
      applyPublicRuntimeFingeringSelection(
        settings.fingeringIndex,
        settings.fingering,
        settings.letterTrackScale
      );
    }

    if (
      settings.measureLayout !== null &&
      settings.measureLayout !== undefined &&
      settings.measureLayout !== ''
    ) {
      applyPublicRuntimeContextValue(
        'measure_layout',
        'measure-layout',
        settings.measureLayout
      );
    }

    if (
      settings.noteLabelMode !== null &&
      settings.noteLabelMode !== undefined &&
      settings.noteLabelMode !== ''
    ) {
      applyPublicRuntimeNoteLabelMode(settings.noteLabelMode);
    }

    if (
      settings.showMeasureNum !== null &&
      settings.showMeasureNum !== undefined &&
      settings.showMeasureNum !== ''
    ) {
      applyPublicRuntimeContextToggle(
        'show_measure_num',
        'show-measure-num',
        settings.showMeasureNum
      );
    }

    if (
      settings.showGraph !== null &&
      settings.showGraph !== undefined &&
      settings.showGraph !== ''
    ) {
      applyPublicRuntimeContextValue(
        'show_graph',
        'show-graph',
        settings.showGraph
      );
    }

    if (
      settings.showLyric !== null &&
      settings.showLyric !== undefined &&
      settings.showLyric !== ''
    ) {
      applyPublicRuntimeContextToggle(
        'show_lyric',
        'show-lyric',
        settings.showLyric
      );
    }
  }

  function applyPublicRuntimeSheetScale(sheetScale) {
    var normalizedSheetScale = String(sheetScale);
    var runtimeSong = getPublicRuntimeSong();
    var runtimeKit = getPublicRuntimeKit();
    var sheetScaleControl = document.getElementById('sheet-scale');

    try {
      if (
        runtimeKit &&
        runtimeKit.context &&
        typeof runtimeKit.context.getContext === 'function'
      ) {
        runtimeKit.context.getContext().sheet_scale = normalizedSheetScale;
      }
    } catch (error) {
      // Context sync is best-effort; runtime redraw fallback below keeps the UI usable.
    }

    if (sheetScaleControl) {
      sheetScaleControl.value = normalizedSheetScale;
    }

    try {
      if (runtimeSong && typeof runtimeSong.scaleSheet === 'function') {
        runtimeSong.scaleSheet(normalizedSheetScale);
      } else {
        requestRuntimeRedraw();
      }
    } catch (error) {
      console.error(error);
      requestRuntimeRedraw();
    }

    window.setTimeout(function () {
      syncRuntimeSheetLayout();
    }, publicRuntimeLifecycleConfig.timings.postDrawSyncDelayMs + publicRuntimeLifecycleConfig.timings.redrawDelayMs);
  }

  function applyPublicRuntimeFingeringSelection(fingeringIndex, fingering, letterTrackScale) {
    var normalizedFingeringIndex = String(fingeringIndex);
    var normalizedFingering =
      fingering !== null && fingering !== undefined && fingering !== ''
        ? String(fingering)
        : null;
    var runtimeKit = getPublicRuntimeKit();

    try {
      if (
        runtimeKit &&
        runtimeKit.context &&
        typeof runtimeKit.context.getContext === 'function'
      ) {
        var context = runtimeKit.context.getContext();
        context.fingering_index = normalizedFingeringIndex;
        if (normalizedFingering) {
          context.fingering = normalizedFingering;
        }
      }
    } catch (error) {
      // Context sync is best-effort; redraw fallback below keeps the UI usable.
    }

    if (letterTrack && Array.isArray(letterTrackScale) && letterTrackScale.length >= 7) {
      letterTrack.scale = letterTrackScale;
    }

    requestRuntimeRedraw();
  }

  function applyPublicRuntimeNoteLabelMode(noteLabelMode) {
    var normalizedMode =
      noteLabelMode === 'number' || noteLabelMode === 'graph' ? noteLabelMode : 'letter';
    try {
      if (letterTrack) {
        letterTrack.mode = normalizedMode;
      }
    } catch (error) {
      // Letter track sync is best-effort; runtime redraw fallback below keeps the UI usable.
    }

    syncRuntimeSheetLayout();
  }

  function applyPublicRuntimeInstrumentSelection(instrument) {
    var normalizedInstrument = String(instrument);
    var runtimeKit = getPublicRuntimeKit();
    var instrumentControl = document.getElementById('instrument');
    var whichInstrumentControl = document.getElementById('which-instrument');
    var instrumentsWrapperControl = document.getElementById('instruments-wrapper');

    try {
      if (
        runtimeKit &&
        runtimeKit.context &&
        typeof runtimeKit.context.getContext === 'function'
      ) {
        var context = runtimeKit.context.getContext();
        context.instrument = normalizedInstrument;
        context.preference_instrument = normalizedInstrument;
        context.no_preference_instrument = true;
      }
    } catch (error) {
      // Context sync is best-effort; redraw fallback below keeps the UI usable.
    }

    if (instrumentControl) {
      instrumentControl.value = normalizedInstrument;
    }
    if (whichInstrumentControl) {
      whichInstrumentControl.value = normalizedInstrument;
    }
    if (instrumentsWrapperControl) {
      instrumentsWrapperControl.value = normalizedInstrument;
    }
  }

  function applyPublicRuntimeContextToggle(contextKey, controlId, value) {
    var normalizedValue = value === 'on' ? 'on' : 'off';
    applyPublicRuntimeContextValue(contextKey, controlId, normalizedValue);
  }

  function applyPublicRuntimeContextValue(contextKey, controlId, value) {
    var normalizedValue = String(value);
    var runtimeKit = getPublicRuntimeKit();
    var control = document.getElementById(controlId);

    try {
      if (
        runtimeKit &&
        runtimeKit.context &&
        typeof runtimeKit.context.getContext === 'function'
      ) {
        runtimeKit.context.getContext()[contextKey] = normalizedValue;
      }
    } catch (error) {
      // Context sync is best-effort; redraw fallback below keeps the UI usable.
    }

    if (control) {
      control.value = normalizedValue;
    }

    requestRuntimeRedraw();
  }

  function installRuntimeLifecycleObservers() {
    if (window.ResizeObserver && document.body) {
      // 这里只监听 body 尺寸变化，不再做额外复杂观察。
      // 原因是授权 runtime draw 之后，body 变化已经足够覆盖谱面重排场景。
      var observer = new ResizeObserver(function () {
        window.setTimeout(postSize, publicRuntimeLifecycleConfig.timings.resizeObserverPostSizeDelayMs);
      });
      observer.observe(document.body);
    }

    window.addEventListener('resize', requestRuntimeRedraw);
    installContainerSheetMenuGuard();
    mountPublicMetronomePanel();
    installPublicPlaybackBridge();
    syncRuntimeSheetLayout();
  }

  function postRuntimeReadyOnce() {
    if (runtimeReadyPosted) {
      return;
    }
    runtimeReadyPosted = true;
    postRuntimeReady();
  }

  function scheduleRuntimeInitialSync() {
    var attempts = 0;
    var successfulRenders = 0;
    window.clearInterval(initialSyncTimer);
    initialSyncTimer = window.setInterval(function () {
      attempts += 1;
      var rendered = renderLetterTrack();
      if (rendered) {
        successfulRenders += 1;
        postSize();
      }
      mountPublicMetronomePanel();
      installPublicPlaybackBridge();
      if (
        attempts >= publicRuntimeLifecycleConfig.initialSync.maxAttempts ||
        (successfulRenders >= publicRuntimeLifecycleConfig.initialSync.readySuccessfulRenders &&
          attempts >= publicRuntimeLifecycleConfig.initialSync.minReadyAttempts)
      ) {
        window.clearInterval(initialSyncTimer);
        postSize();
        setSheetPending(false);
        window.requestAnimationFrame(postRuntimeReadyOnce);
      }
    }, publicRuntimeLifecycleConfig.timings.initialSyncIntervalMs);
  }

  function installContainerSheetMenuGuard() {
    if (!document.querySelector(publicRuntimeLifecycleConfig.selectors.containerMount)) {
      return;
    }
    if (
      document.documentElement.getAttribute(publicRuntimeLifecycleConfig.attributes.sheetMenuGuard) === '1'
    ) {
      return;
    }
    document.documentElement.setAttribute(publicRuntimeLifecycleConfig.attributes.sheetMenuGuard, '1');

    document.addEventListener(
      'mousemove',
      function (event) {
        updateRuntimeSelectableNoteCursor(event.clientX, event.clientY);
      },
      true
    );
    document.addEventListener('mouseleave', clearRuntimeSelectableNoteCursor, true);

    document.addEventListener(
      'click',
      function (event) {
        var target = event.target;
        if (!target || !target.closest) {
          return;
        }
        var sheet = target.closest(publicRuntimeLifecycleConfig.selectors.sheet);
        var note = target.closest(publicRuntimeLifecycleConfig.selectors.note);
        if (!sheet) {
          sheet = getRuntimeSheetFromPoint(event.clientX, event.clientY);
        }
        if (!sheet) {
          return;
        }
        if (!note) {
          note = getRuntimeNearestSheetNote(event.clientX, event.clientY);
        }
        if (note) {
          var runtimeKit = getPublicRuntimeKit();
          var runtimeContext = runtimeKit &&
            runtimeKit.context &&
            typeof runtimeKit.context.getContext === 'function'
            ? runtimeKit.context.getContext()
            : null;
          var selectedNote = getRuntimeClickedNoteFromSheetNote(note, runtimeContext);
          if (runtimeContext && selectedNote) {
            runtimeContext.clickedNote = selectedNote;
            dispatchRuntimeNoteSelectionStatus(selectedNote);
          }
          event.stopImmediatePropagation();
          return;
        }
        event.stopImmediatePropagation();
      },
      true
    );
  }

  function dispatchRuntimeNoteSelectionStatus(selectedNote) {
    window.dispatchEvent(
      new CustomEvent(${JSON.stringify(PUBLIC_RUNTIME_HOST_MESSAGE_EVENT)}, {
        detail: {
          type: ${JSON.stringify(PUBLIC_RUNTIME_PLAYBACK_NOTE_SELECTION_MESSAGE)},
          songId: songId,
          canPlayFromNote: Boolean(selectedNote),
          selectedNote: selectedNote || null
        }
      })
    );
  }

  function getRuntimeNearestSheetNote(clientX, clientY) {
    var sheet = document.querySelector(publicRuntimeLifecycleConfig.selectors.sheet);
    if (!sheet || !Number.isFinite(clientX) || !Number.isFinite(clientY)) {
      return null;
    }

    var notes = Array.prototype.slice.call(
      sheet.querySelectorAll(publicRuntimeLifecycleConfig.selectors.note)
    );
    var bestNote = null;
    var bestScore = Number.POSITIVE_INFINITY;
    var maxHorizontalDistance = 46;
    var maxVerticalDistance = 108;

    notes.forEach(function (candidate) {
      if (!candidate || typeof candidate.getBoundingClientRect !== 'function') {
        return;
      }

      var rect = candidate.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) {
        return;
      }

      var centerX = rect.left + rect.width / 2;
      var centerY = rect.top + rect.height / 2;
      var dx = Math.abs(clientX - centerX);
      var dy = Math.abs(clientY - centerY);
      if (dx > maxHorizontalDistance || dy > maxVerticalDistance) {
        return;
      }

      var score = dx * dx + dy * dy * 0.45;
      if (score < bestScore) {
        bestScore = score;
        bestNote = candidate;
      }
    });

    return bestNote;
  }

  function getRuntimeSheetFromPoint(clientX, clientY) {
    var sheet = document.querySelector(publicRuntimeLifecycleConfig.selectors.sheet);
    if (!sheet || !Number.isFinite(clientX) || !Number.isFinite(clientY)) {
      return null;
    }

    var rect = sheet.getBoundingClientRect();
    if (
      !rect ||
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      return null;
    }

    return sheet;
  }

  function updateRuntimeSelectableNoteCursor(clientX, clientY) {
    var sheet = getRuntimeSheetFromPoint(clientX, clientY);
    if (!sheet) {
      clearRuntimeSelectableNoteCursor();
      return;
    }

    var note = getRuntimeNearestSheetNote(clientX, clientY);
    if (!note) {
      clearRuntimeSelectableNoteCursor();
      return;
    }

    sheet.style.cursor = 'pointer';
    document.documentElement.style.cursor = 'pointer';
    if (document.body) {
      document.body.style.cursor = 'pointer';
    }
  }

  function clearRuntimeSelectableNoteCursor() {
    var sheet = document.querySelector(publicRuntimeLifecycleConfig.selectors.sheet);
    if (sheet) {
      sheet.style.cursor = '';
    }
    document.documentElement.style.cursor = '';
    if (document.body) {
      document.body.style.cursor = '';
    }
  }

  function getRuntimeClickedNoteFromSheetNote(note, runtimeContext) {
    var noteLine = Number(note.getAttribute('lastLine'));
    var noteColumn = Number(note.getAttribute('lastColumn'));
    if (
      Number.isFinite(noteLine) &&
      Number.isFinite(noteColumn) &&
      noteLine > 0 &&
      noteColumn > 0
    ) {
      return {
        line: noteLine,
        column: noteColumn
      };
    }

    var noteId = note.getAttribute('id');
    var tracks = runtimeContext && runtimeContext.mpn && runtimeContext.mpn.tracks;
    if (!noteId || !Array.isArray(tracks)) {
      return null;
    }

    for (var trackIndex = 0; trackIndex < tracks.length; trackIndex += 1) {
      var nodes = tracks[trackIndex] && tracks[trackIndex].nodes;
      if (!Array.isArray(nodes)) {
        continue;
      }

      for (var nodeIndex = 0; nodeIndex < nodes.length; nodeIndex += 1) {
        var node = nodes[nodeIndex];
        if (!node || node.id !== noteId) {
          continue;
        }

        noteLine = Number(node.lastLine);
        noteColumn = Number(node.lastColumn);
        if (
          Number.isFinite(noteLine) &&
          Number.isFinite(noteColumn) &&
          noteLine > 0 &&
          noteColumn > 0
        ) {
          return {
            line: noteLine,
            column: noteColumn
          };
        }
      }
    }

    return null;
  }

  var patchTimer = window.setInterval(function () {
    var runtimeSong = getPublicRuntimeSong();
    if (!runtimeSong || typeof runtimeSong.draw !== 'function') {
      return;
    }

    window.clearInterval(patchTimer);
    var originalDraw = runtimeSong.draw;
    runtimeSong.draw = function () {
      var result = originalDraw.apply(this, arguments);
      postSize();
      renderLetterTrack();
      return result;
    };
    installRuntimeLifecycleObservers();
    scheduleRuntimeInitialSync();
  }, publicRuntimeLifecycleConfig.timings.drawPatchPollMs);
`
}
