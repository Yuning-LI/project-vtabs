import {
  PUBLIC_RUNTIME_HOST_MESSAGE_EVENT,
  PUBLIC_RUNTIME_METRONOME_STATUS_MESSAGE
} from '../publicRuntimeMessageTypes.ts'

const PUBLIC_RUNTIME_METRONOME_BRIDGE_CONFIG = {
  ids: {
    beat: 'metronome-beat',
    bpm: 'metronome-bpm',
    modal: 'metronome-modal',
    playButton: 'metronome-play',
    sheet: 'sheet',
    timeSignature: 'metronome-time-signature'
  },
  selectors: {
    archivedPlayWrapper: '.center-align',
    content: '.modal-content',
    inputField: '.input-field',
    row: '.row',
    timeSignatureLabel: 'label[for="metronome-time-signature"]'
  },
  attributes: {
    docked: 'data-vtabs-public-docked',
    shellManaged: 'data-vtabs-shell-managed',
    publicMetronome: 'data-vtabs-public-metronome'
  },
  classes: {
    action: 'vtabs-public-metronome-action',
    beat: 'vtabs-public-metronome-chip',
    field: 'vtabs-public-metronome-field',
    title: 'vtabs-public-metronome-title',
    toolbar: 'vtabs-public-metronome-toolbar'
  }
} as const

const PUBLIC_RUNTIME_METRONOME_BPM_LABELS = {
  '40': '40 Grave',
  '46': '46 Largo',
  '56': '56 Adagio',
  '60': '60 Larghetto',
  '66': '66 Andante',
  '69': '69 Andantino',
  '88': '88 Moderato',
  '108': '108 Allegretto',
  '132': '132 Allegro',
  '160': '160 Vivace',
  '184': '184 Presto',
  '208': '208 Prestissimo'
} as const

// The default public metronome is a React/WebAudio shell panel. This bridge
// keeps the old runtime Metronome reachable only for status/fallback contracts.
export function buildPublicRuntimeMetronomeBridgeScript() {
  return `
  var publicMetronomeBridgeConfig = ${JSON.stringify(PUBLIC_RUNTIME_METRONOME_BRIDGE_CONFIG)};
  var publicMetronomeBpmLabels = ${JSON.stringify(PUBLIC_RUNTIME_METRONOME_BPM_LABELS)};
  var publicMetronomeLastBeat = '';

  function syncPublicMetronomeButtonLabel() {
    var playButton = document.getElementById(publicMetronomeBridgeConfig.ids.playButton);
    if (!playButton) {
      return;
    }

    var runtimeMetronome = getPublicRuntimeMetronome();
    if (runtimeMetronome && runtimeMetronome.tick >= 0) {
      playButton.textContent = 'Stop';
      return;
    }

    playButton.textContent = 'Start';
  }

  function setPublicMetronomeBeat(value) {
    publicMetronomeLastBeat = value ? String(value) : '';
    var beat = document.getElementById(publicMetronomeBridgeConfig.ids.beat);
    if (!beat) {
      postPublicMetronomeStatus();
      return;
    }

    beat.textContent = publicMetronomeLastBeat;
    postPublicMetronomeStatus();
  }

  function getPublicMetronomeSelectValue(id) {
    var control = document.getElementById(id);
    return control && control.value ? String(control.value) : null;
  }

  function setPublicMetronomeSelectValue(id, value) {
    var control = document.getElementById(id);
    if (!control || value === null || value === undefined || value === '') {
      return;
    }

    var normalizedValue = String(value);
    if (control.querySelector && !control.querySelector('option[value="' + normalizedValue + '"]')) {
      return;
    }

    control.value = normalizedValue;
    control.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function isPublicRuntimeMetronomeRunning() {
    var runtimeMetronome = getPublicRuntimeMetronome();
    return Boolean(runtimeMetronome && Number(runtimeMetronome.tick) >= 0);
  }

  function postPublicMetronomeStatus() {
    window.dispatchEvent(
      new CustomEvent(${JSON.stringify(PUBLIC_RUNTIME_HOST_MESSAGE_EVENT)}, {
        detail: {
          type: ${JSON.stringify(PUBLIC_RUNTIME_METRONOME_STATUS_MESSAGE)},
          songId: songId,
          isRunning: isPublicRuntimeMetronomeRunning(),
          beat: publicMetronomeLastBeat || null,
          bpm: getPublicMetronomeSelectValue(publicMetronomeBridgeConfig.ids.bpm),
          timeSignature: getPublicMetronomeSelectValue(publicMetronomeBridgeConfig.ids.timeSignature)
        }
      })
    );
  }

  function stopPublicRuntimeMetronomeIntervals() {
    var runtimeMetronome = getPublicRuntimeMetronome();
    if (!runtimeMetronome) {
      return;
    }

    try {
      if (typeof runtimeMetronome.stopTick === 'function') {
        runtimeMetronome.stopTick();
      } else {
        runtimeMetronome.tick = -1;
      }
    } catch (error) {
      runtimeMetronome.tick = -1;
    }

    if (Array.isArray(runtimeMetronome.__vtabsPublicIntervalIds)) {
      runtimeMetronome.__vtabsPublicIntervalIds.forEach(function (intervalId) {
        window.clearInterval(intervalId);
      });
      runtimeMetronome.__vtabsPublicIntervalIds.length = 0;
    }
    setPublicMetronomeBeat('');
    postPublicMetronomeStatus();
  }

  function installPublicMetronomeIntervalGuard(runtimeMetronome) {
    if (
      !runtimeMetronome ||
      runtimeMetronome.__vtabsPublicIntervalGuardInstalled === true ||
      typeof runtimeMetronome.play !== 'function'
    ) {
      return;
    }

    var originalPlay = runtimeMetronome.play;
    runtimeMetronome.__vtabsPublicIntervalIds = runtimeMetronome.__vtabsPublicIntervalIds || [];
    runtimeMetronome.play = function guardedPublicMetronomePlay() {
      var originalSetInterval = window.setInterval;
      window.setInterval = function guardedPublicMetronomeSetInterval(handler, timeout) {
        var intervalId = originalSetInterval.apply(window, arguments);
        if (handler === runtimeMetronome.update || timeout === 100) {
          runtimeMetronome.__vtabsPublicIntervalIds.push(intervalId);
        }
        return intervalId;
      };

      try {
        return originalPlay.apply(runtimeMetronome, arguments);
      } finally {
        window.setInterval = originalSetInterval;
      }
    };
    runtimeMetronome.__vtabsPublicIntervalGuardInstalled = true;
  }

  function localizePublicMetronome() {
    if (!hasPublicMetronome || textMode !== 'english') {
      return;
    }

    var timeSignatureLabel = document.querySelector(publicMetronomeBridgeConfig.selectors.timeSignatureLabel);
    if (timeSignatureLabel) {
      timeSignatureLabel.textContent = 'Time Signature';
    }

    Array.prototype.slice
      .call(document.querySelectorAll('#' + publicMetronomeBridgeConfig.ids.bpm + ' option'))
      .forEach(function (option) {
        var value = option.getAttribute('value') || '';
        if (publicMetronomeBpmLabels[value]) {
          option.textContent = publicMetronomeBpmLabels[value];
        }
      });

    syncPublicMetronomeButtonLabel();
  }

  function findMetronomeField(content, inputId) {
    return (
      Array.prototype.slice
        .call(content.querySelectorAll(publicMetronomeBridgeConfig.selectors.inputField))
        .find(function (node) {
          return Boolean(node.querySelector('#' + inputId));
        }) || null
    );
  }

  function showPublicMetronomeModal(modal) {
    modal.style.display = 'block';
    modal.style.visibility = 'visible';
    modal.style.opacity = '1';
    modal.removeAttribute('aria-hidden');
  }

  function preparePublicMetronomeExecutionLayer(modal) {
    // Keep the legacy modal mounted for runtime fallback/status, but never let
    // it become the visible public metronome UI.
    if (!modal) {
      return;
    }

    modal.setAttribute(publicMetronomeBridgeConfig.attributes.shellManaged, '1');
    modal.style.display = 'block';
    modal.style.visibility = 'hidden';
    modal.style.opacity = '0';
    modal.style.pointerEvents = 'none';
    modal.style.position = 'absolute';
    modal.style.left = '-10000px';
    modal.style.top = '-10000px';
    modal.removeAttribute('aria-hidden');
  }

  function mountPublicMetronomePanel() {
    if (!hasPublicMetronome) {
      return;
    }

    var modal = document.getElementById(publicMetronomeBridgeConfig.ids.modal);
    var sheet = document.getElementById(publicMetronomeBridgeConfig.ids.sheet);
    if (!modal || !sheet || !sheet.parentNode) {
      return;
    }

    preparePublicMetronomeExecutionLayer(modal);

    if (!modal.getAttribute(publicMetronomeBridgeConfig.attributes.docked)) {
      modal.setAttribute(publicMetronomeBridgeConfig.attributes.docked, '1');

      var content = modal.querySelector(publicMetronomeBridgeConfig.selectors.content);
      if (content) {
        var timeSignatureField = findMetronomeField(content, publicMetronomeBridgeConfig.ids.timeSignature);
        var bpmField = findMetronomeField(content, publicMetronomeBridgeConfig.ids.bpm);
        var playButton = content.querySelector('#' + publicMetronomeBridgeConfig.ids.playButton);
        if (timeSignatureField) {
          timeSignatureField.classList.add(publicMetronomeBridgeConfig.classes.field);
        }
        if (bpmField) {
          bpmField.classList.add(publicMetronomeBridgeConfig.classes.field);
        }

        var toolbar = document.createElement('div');
        toolbar.className = publicMetronomeBridgeConfig.classes.toolbar;

        var title = document.createElement('div');
        title.className = publicMetronomeBridgeConfig.classes.title;

        var titleText = document.createElement('h2');
        titleText.textContent = 'Metronome';
        title.appendChild(titleText);

        var beat = document.createElement('p');
        beat.id = publicMetronomeBridgeConfig.ids.beat;
        beat.className = publicMetronomeBridgeConfig.classes.beat;
        beat.setAttribute('aria-live', 'polite');
        title.appendChild(beat);

        toolbar.appendChild(title);

        if (timeSignatureField) {
          toolbar.appendChild(timeSignatureField);
        }

        if (bpmField) {
          toolbar.appendChild(bpmField);
        }

        if (playButton) {
          var playAction = document.createElement('div');
          playAction.className = publicMetronomeBridgeConfig.classes.action;
          playAction.appendChild(playButton);
          toolbar.appendChild(playAction);
        }

        var archivedBeat = content.querySelector('#' + publicMetronomeBridgeConfig.ids.beat);
        if (archivedBeat && archivedBeat !== beat) {
          archivedBeat.remove();
        }

        var row = content.querySelector(publicMetronomeBridgeConfig.selectors.row);
        if (row) {
          row.remove();
        }

        var archivedPlayWrapper = content.querySelector(publicMetronomeBridgeConfig.selectors.archivedPlayWrapper);
        if (archivedPlayWrapper) {
          archivedPlayWrapper.remove();
        }

        content.insertBefore(toolbar, content.firstChild);
      }
    }

    document.documentElement.setAttribute(publicMetronomeBridgeConfig.attributes.publicMetronome, '1');
    localizePublicMetronome();

    var runtimeMetronome = getPublicRuntimeMetronome();
    if (runtimeMetronome) {
      installPublicMetronomeIntervalGuard(runtimeMetronome);
      runtimeMetronome.onstart = function () {
        syncPublicMetronomeButtonLabel();
        postPublicMetronomeStatus();
      };
      runtimeMetronome.onstop = function () {
        setPublicMetronomeBeat('');
        syncPublicMetronomeButtonLabel();
        postPublicMetronomeStatus();
      };
      runtimeMetronome.onbeat = function (value) {
        setPublicMetronomeBeat(value);
      };
      syncPublicMetronomeButtonLabel();
    }
    postPublicMetronomeStatus();
  }

  function handlePublicMetronomeControl(data) {
    if (!hasPublicMetronome) {
      return;
    }

    mountPublicMetronomePanel();
    setPublicMetronomeSelectValue(publicMetronomeBridgeConfig.ids.timeSignature, data && data.timeSignature);
    setPublicMetronomeSelectValue(publicMetronomeBridgeConfig.ids.bpm, data && data.bpm);

    var playButton = document.getElementById(publicMetronomeBridgeConfig.ids.playButton);
    var action = data && data.action ? data.action : 'sync';
    var isRunning = isPublicRuntimeMetronomeRunning();

    if (action === 'start' && !isRunning && playButton) {
      playButton.dispatchEvent(new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        view: window
      }));
      window.setTimeout(postPublicMetronomeStatus, 40);
      window.setTimeout(postPublicMetronomeStatus, 180);
      return;
    }

    if (action === 'stop' && isRunning && playButton) {
      playButton.dispatchEvent(new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        view: window
      }));
      window.setTimeout(postPublicMetronomeStatus, 40);
      window.setTimeout(postPublicMetronomeStatus, 180);
      return;
    }

    if (action === 'toggle' && playButton) {
      playButton.dispatchEvent(new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        view: window
      }));
      window.setTimeout(postPublicMetronomeStatus, 40);
      window.setTimeout(postPublicMetronomeStatus, 180);
      return;
    }

    postPublicMetronomeStatus();
  }

  window.__VTABS_PUBLIC_RUNTIME_STOP_METRONOME__ = stopPublicRuntimeMetronomeIntervals;
`
}
