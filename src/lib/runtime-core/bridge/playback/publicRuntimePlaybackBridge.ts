import {
  PUBLIC_RUNTIME_HOST_MESSAGE_EVENT,
  PUBLIC_RUNTIME_PLAYBACK_NOTE_SELECTION_MESSAGE,
  PUBLIC_RUNTIME_PLAYBACK_PANEL_STATUS_MESSAGE,
  PUBLIC_RUNTIME_PLAYBACK_STATUS_MESSAGE
} from '../publicRuntimeMessageTypes.ts'

const PUBLIC_RUNTIME_PLAYBACK_BRIDGE_CONFIG = {
  storageKeys: {
    chords: 'song_play_chord',
    countIn: 'song_play_count_in',
    drums: 'song_play_drum',
    highlightNote: 'song_highlight_note',
    locateNote: 'song_locate_note',
    loop: 'song_play_loop',
    melody: 'song_play_note',
    playbackMetronome: 'song_play_metronome',
    transpose: 'song_play_transpose'
  },
  ids: {
    countInControl: 'play_count_in',
    countInRow: 'play-count-in-row',
    microphoneControl: 'play_microphone',
    noSoundButton: 'nosound-btn',
    noSoundModal: 'nosound-modal',
    playButton: 'play-btn',
    playButtonLabel: 'play-btn-label',
    playModal: 'play-modal',
    playTrigger: 'play-li',
    transposeControl: 'play_transpose'
  },
  selectors: {
    containerMount: '[data-public-runtime-dom-mount="true"]',
    countDownArea: '.count-down-area',
    inputField: '.input-field',
    modalContent: '.modal-content',
    modalContentRow: '.modal-content .row',
    modalFooter: '.modal-footer',
    noSoundCloseButton: '#nosound-modal .modal-footer .modal-close',
    noSoundParagraphs: '.modal-content p',
    noSoundTitles: '.modal-content .card-title',
    overlay: '.lean-overlay',
    playbackActions: '.op-play, .op-replay, .op-resume',
    playbackCloseButton: '.vtabs-public-playback-close',
    playFromNoteAction: '.op-play.start-play-3',
    resumeAction: '.op-resume.start-play-2',
    restartAction: '.op-replay.start-play-2',
    sheet: '#sheet',
    sheetNote: '#sheet .note',
    startAction: '.op-replay.start-play-1',
    transposeOptions: '#play_transpose option'
  },
  attributes: {
    containerPanel: 'data-public-runtime-container-panel',
    countInHooked: 'data-vtabs-play-count-in-hooked',
    noteSelectionHooked: 'data-vtabs-play-note-selection-hooked',
    playbackHooked: 'data-vtabs-playback-hooked',
    publicPlayback: 'data-vtabs-public-playback',
    shellManaged: 'data-vtabs-shell-managed',
    transposeHooked: 'data-vtabs-play-transpose-hooked'
  },
  classes: {
    playbackCloseButton:
      'modal-action modal-close waves-effect waves-green btn-flat vtabs-public-playback-close',
    spinner: 'icon-spinner',
    startPlayInitial: 'start-play-1',
    stop: 'icon-stop2'
  },
  supportedSoundfontNotes: {
    acoustic_bass: [36, 38, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53],
    drums: [36, 38, 44, 49]
  }
} as const

const PUBLIC_RUNTIME_PLAYBACK_CONTROL_ORDER = [
  'play_speed',
  'play_transpose',
  'play_note',
  'play_chord',
  'play_metronome',
  'play_count_in',
  'play_loop',
  'play_drum',
  'locate_note',
  'highlight_note'
] as const

const PUBLIC_RUNTIME_PLAYBACK_CONTROL_LABELS = {
  play_speed: 'Tempo',
  play_loop: 'Loop',
  play_note: 'Melody',
  play_metronome: 'Metronome',
  play_drum: 'Drums',
  play_chord: 'Chords',
  play_count_in: 'Count-in',
  play_transpose: 'Transpose',
  locate_note: 'Follow note',
  highlight_note: 'Highlight note'
} as const

const PUBLIC_RUNTIME_PLAYBACK_TOGGLE_CONTROLS = [
  'play_loop',
  'play_metronome',
  'play_drum',
  'locate_note',
  'highlight_note'
] as const

const PUBLIC_RUNTIME_PLAYBACK_OPTION_LABELS = [
  ['play_note', 'acoustic_grand_piano', 'On'],
  ['play_note', 'off', 'Off'],
  ['play_chord', 'default', 'Auto'],
  ['play_chord', 'on', 'On'],
  ['play_chord', 'off', 'Off'],
  ['play_count_in', 'off', 'Off'],
  ['play_count_in', 'on', '3 beats']
] as const

const PUBLIC_RUNTIME_PLAYBACK_ACTION_LABELS = [
  ['startAction', 'Start'],
  ['restartAction', 'Restart'],
  ['resumeAction', 'Continue'],
  ['playFromNoteAction', 'Play from note']
] as const

const PUBLIC_RUNTIME_METRONOME_I18N_LABELS = {
  time_signature: 'Time signature',
  start: 'Start',
  stop: 'Stop',
  grave: 'Grave',
  largo: 'Largo',
  larglletto: 'Larghetto',
  larghetto: 'Larghetto',
  adagio: 'Adagio',
  andante: 'Andante',
  andantino: 'Andantino',
  moderato: 'Moderato',
  allegretto: 'Allegretto',
  allegro: 'Allegro',
  vivace: 'Vivace',
  presto: 'Presto',
  prestissimo: 'Prestissimo'
} as const

const PUBLIC_RUNTIME_PLAYBACK_PANEL_RESET_PROPERTIES = [
  'position',
  'top',
  'left',
  'right',
  'bottom',
  'width',
  'max-height',
  'height',
  'transform'
] as const

const PUBLIC_RUNTIME_PLAYBACK_MODAL_CONTENT_RESET_PROPERTIES = [
  'position',
  'top',
  'bottom',
  'height',
  'max-height',
  'overflow'
] as const

const PUBLIC_RUNTIME_PLAYBACK_MODAL_FOOTER_RESET_PROPERTIES = [
  'position',
  'top',
  'bottom',
  'height'
] as const

// Public pages render playback controls in React. This bridge keeps the old
// runtime MidiPlayer/modal DOM as a hidden execution adapter and fallback.
export function buildPublicRuntimePlaybackBridgeScript() {
  return `
  var publicPlaybackBridgeConfig = ${JSON.stringify(PUBLIC_RUNTIME_PLAYBACK_BRIDGE_CONFIG)};
  var publicPlaybackControlOrder = ${JSON.stringify(PUBLIC_RUNTIME_PLAYBACK_CONTROL_ORDER)};
  var publicPlaybackControlLabels = ${JSON.stringify(PUBLIC_RUNTIME_PLAYBACK_CONTROL_LABELS)};
  var publicPlaybackToggleControls = ${JSON.stringify(PUBLIC_RUNTIME_PLAYBACK_TOGGLE_CONTROLS)};
  var publicPlaybackOptionLabels = ${JSON.stringify(PUBLIC_RUNTIME_PLAYBACK_OPTION_LABELS)};
  var publicPlaybackActionLabels = ${JSON.stringify(PUBLIC_RUNTIME_PLAYBACK_ACTION_LABELS)};
  var publicRuntimeMetronomeI18nLabels = ${JSON.stringify(PUBLIC_RUNTIME_METRONOME_I18N_LABELS)};
  var publicPlaybackPanelResetProperties = ${JSON.stringify(PUBLIC_RUNTIME_PLAYBACK_PANEL_RESET_PROPERTIES)};
  var publicPlaybackModalContentResetProperties = ${JSON.stringify(PUBLIC_RUNTIME_PLAYBACK_MODAL_CONTENT_RESET_PROPERTIES)};
  var publicPlaybackModalFooterResetProperties = ${JSON.stringify(PUBLIC_RUNTIME_PLAYBACK_MODAL_FOOTER_RESET_PROPERTIES)};
  var playbackStatusObserver = null;
  var playbackPanelObserver = null;
  var observedPlaybackButton = null;
  var observedPlaybackPanel = null;
  var publicPlaybackSessionStarted = false;
  var publicPlaybackPaused = false;
  var publicPlaybackResumeIntentUntil = 0;
  var publicPlaybackResumeAvailable = false;
  var publicPlaybackStatusLockUntil = 0;
  var publicPlaybackPanelRequestId = 0;
  var publicPlaybackShellPanelOpen = false;
  var publicPlaybackPendingSettings = null;
  var publicPlaybackActiveMidiPlayer = null;
  var publicPlaybackActiveAudioNodes = [];
  var publicPlaybackPageLifecycleCleanupInstalled = false;
  var publicPlaybackSuppressLegacyAudioUntil = 0;
  var publicPlaybackBridgeInstanceId = 'vtabs-public-playback-' + Date.now() + '-' + Math.random().toString(36).slice(2);
  var postPublicPlaybackStatusThrottled = createPublicRuntimeThrottledTask(function () {
    normalizePublicPlaybackPanelButtonState(document.getElementById(publicPlaybackBridgeConfig.ids.playModal));
    postPublicPlaybackStatus();
  }, 120);
  var postPublicPlaybackPanelStatusThrottled = createPublicRuntimeThrottledTask(postPublicPlaybackPanelStatus, 120);

  function setLabelText(inputId, text) {
    var label = document.querySelector('label[for="' + inputId + '"]');
    if (label) {
      label.textContent = text;
    }
  }

  function setOptionText(selectId, value, text) {
    var option = document.querySelector('#' + selectId + ' option[value="' + value + '"]');
    if (option) {
      option.textContent = text;
    }
  }

  function localizePlaybackToggle(selectId) {
    setOptionText(selectId, 'on', 'On');
    setOptionText(selectId, 'off', 'Off');
  }

  function normalizeStoredPlaybackToggle(value) {
    return value === 'on' ? 'on' : 'off';
  }

  function normalizeStoredPlaybackTranspose(value) {
    if (value === null || value === undefined || value === '') {
      return null;
    }

    var normalized = String(value);
    return /^-?\\d+$/.test(normalized) ? normalized : null;
  }

  function getStoredPlaybackTranspose() {
    try {
      var runtimeKit = getPublicRuntimeKit();
      if (!runtimeKit || !runtimeKit.storage || typeof runtimeKit.storage.readFromStorage !== 'function') {
        return null;
      }

      return normalizeStoredPlaybackTranspose(
        runtimeKit.storage.readFromStorage(publicPlaybackBridgeConfig.storageKeys.transpose)
      );
    } catch (error) {
      return null;
    }
  }

  function setStoredPlaybackTranspose(value) {
    try {
      var runtimeKit = getPublicRuntimeKit();
      if (!runtimeKit || !runtimeKit.storage || typeof runtimeKit.storage.writeToStorage !== 'function') {
        return;
      }

      runtimeKit.storage.writeToStorage(publicPlaybackBridgeConfig.storageKeys.transpose, String(value));
    } catch (error) {
      // Keep playback usable even if storage is unavailable.
    }
  }

  function getStoredPlaybackCountIn() {
    try {
      var runtimeKit = getPublicRuntimeKit();
      if (!runtimeKit || !runtimeKit.storage || typeof runtimeKit.storage.readFromStorage !== 'function') {
        return 'off';
      }

      return normalizeStoredPlaybackToggle(
        runtimeKit.storage.readFromStorage(publicPlaybackBridgeConfig.storageKeys.countIn)
      );
    } catch (error) {
      return 'off';
    }
  }

  function setStoredPlaybackCountIn(value) {
    try {
      var runtimeKit = getPublicRuntimeKit();
      if (!runtimeKit || !runtimeKit.storage || typeof runtimeKit.storage.writeToStorage !== 'function') {
        return;
      }

      runtimeKit.storage.writeToStorage(
        publicPlaybackBridgeConfig.storageKeys.countIn,
        normalizeStoredPlaybackToggle(value)
      );
    } catch (error) {
      // Keep playback usable even if storage is unavailable.
    }
  }

  function setStoredPlaybackValue(key, value) {
    try {
      var runtimeKit = getPublicRuntimeKit();
      if (!runtimeKit || !runtimeKit.storage || typeof runtimeKit.storage.writeToStorage !== 'function') {
        return;
      }

      runtimeKit.storage.writeToStorage(key, String(value));
    } catch (error) {
      // Keep playback usable even if storage is unavailable.
    }
  }

  function setPublicPlaybackSelectValue(id, value, options) {
    var control = document.getElementById(id);
    if (!control || value === null || value === undefined || value === '') {
      return false;
    }

    var normalizedValue = String(value);
    if (control.querySelector && !control.querySelector('option[value="' + normalizedValue + '"]')) {
      return false;
    }

    control.value = normalizedValue;
    if (!options || options.dispatchChange !== false) {
      control.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return true;
  }

  function setPublicPlaybackTempoValue(value) {
    var control = document.getElementById('play_speed');
    if (!control || value === null || value === undefined || value === '') {
      return false;
    }

    var normalizedValue = String(value);
    if (control.querySelector && !control.querySelector('option[value="' + normalizedValue + '"]')) {
      var option = document.createElement('option');
      option.value = normalizedValue;
      option.textContent = normalizedValue;
      control.appendChild(option);
    }

    return setPublicPlaybackSelectValue('play_speed', normalizedValue, { dispatchChange: false });
  }

  function applyPublicPlaybackSettings(settings) {
    // Shell-owned settings are mirrored into the legacy execution layer without
    // treating the old modal as the visible source of truth.
    if (!settings || typeof settings !== 'object') {
      return;
    }

    publicPlaybackPendingSettings = {
      tempo: settings.tempo,
      transpose: settings.transpose,
      countIn: settings.countIn,
      chords: settings.chords,
      drums: settings.drums,
      followNote: settings.followNote,
      highlightNote: settings.highlightNote,
      loop: settings.loop,
      melody: settings.melody,
      playbackMetronome: settings.playbackMetronome
    };

    if (settings.tempo !== null && settings.tempo !== undefined) {
      setPublicPlaybackTempoValue(settings.tempo);
    }
    if (settings.transpose !== null && settings.transpose !== undefined) {
      setStoredPlaybackTranspose(settings.transpose);
      setPublicPlaybackSelectValue(publicPlaybackBridgeConfig.ids.transposeControl, settings.transpose, { dispatchChange: false });
    }
    if (settings.countIn === 'on' || settings.countIn === 'off') {
      setStoredPlaybackCountIn(settings.countIn);
      setPublicPlaybackSelectValue(publicPlaybackBridgeConfig.ids.countInControl, settings.countIn, { dispatchChange: false });
    }
    if (settings.chords === 'auto' || settings.chords === 'on' || settings.chords === 'off') {
      var chordValue = settings.chords === 'auto' ? 'default' : settings.chords;
      setStoredPlaybackValue(publicPlaybackBridgeConfig.storageKeys.chords, chordValue);
      setPublicPlaybackSelectValue('play_chord', chordValue, { dispatchChange: false });
    }
    if (settings.drums === 'on' || settings.drums === 'off') {
      setStoredPlaybackValue(publicPlaybackBridgeConfig.storageKeys.drums, settings.drums);
      setPublicPlaybackSelectValue('play_drum', settings.drums, { dispatchChange: false });
    }
    if (settings.loop === 'on' || settings.loop === 'off') {
      setStoredPlaybackValue(publicPlaybackBridgeConfig.storageKeys.loop, settings.loop);
      setPublicPlaybackSelectValue('play_loop', settings.loop, { dispatchChange: false });
    }
    if (settings.melody === 'on' || settings.melody === 'off') {
      var melodyValue = settings.melody === 'on' ? 'acoustic_grand_piano' : 'off';
      setStoredPlaybackValue(publicPlaybackBridgeConfig.storageKeys.melody, melodyValue);
      setPublicPlaybackSelectValue('play_note', melodyValue, { dispatchChange: false });
    }
    if (settings.playbackMetronome === 'on' || settings.playbackMetronome === 'off') {
      setStoredPlaybackValue(publicPlaybackBridgeConfig.storageKeys.playbackMetronome, settings.playbackMetronome);
      setPublicPlaybackSelectValue('play_metronome', settings.playbackMetronome, { dispatchChange: false });
    }
    if (settings.followNote === 'on' || settings.followNote === 'off') {
      setStoredPlaybackValue(publicPlaybackBridgeConfig.storageKeys.locateNote, settings.followNote);
      setPublicPlaybackSelectValue('locate_note', settings.followNote, { dispatchChange: false });
    }
    if (settings.highlightNote === 'on' || settings.highlightNote === 'off') {
      setStoredPlaybackValue(publicPlaybackBridgeConfig.storageKeys.highlightNote, settings.highlightNote);
      setPublicPlaybackSelectValue('highlight_note', settings.highlightNote, { dispatchChange: false });
    }
  }

  function replayPublicPlaybackPendingSettings() {
    if (publicPlaybackPendingSettings) {
      applyPublicPlaybackSettings(publicPlaybackPendingSettings);
    }
  }

  function getPublicPlaybackCountInValue() {
    var control = document.getElementById(publicPlaybackBridgeConfig.ids.countInControl);
    if (control && control.value) {
      return normalizeStoredPlaybackToggle(control.value);
    }

    return getStoredPlaybackCountIn();
  }

  function isPublicPlaybackCountInEnabled() {
    return getPublicPlaybackCountInValue() === 'on';
  }

  function formatSemitoneLabel(value) {
    var numberValue = Number(value);
    if (!Number.isFinite(numberValue) || numberValue === 0) {
      return 'Off';
    }

    var magnitude = Math.abs(numberValue);
    return (numberValue > 0 ? '+' : '-') + String(magnitude) + ' semitone' + (magnitude === 1 ? '' : 's');
  }

  function syncPublicPlaybackTransposeControl() {
    var playTranspose = document.getElementById(publicPlaybackBridgeConfig.ids.transposeControl);
    if (!playTranspose) {
      return;
    }

    var storedValue = getStoredPlaybackTranspose();
    if (
      storedValue !== null &&
      storedValue !== undefined &&
      playTranspose.querySelector('option[value="' + storedValue + '"]')
    ) {
      playTranspose.value = storedValue;
    }

    if (playTranspose.getAttribute(publicPlaybackBridgeConfig.attributes.transposeHooked) !== '1') {
      playTranspose.setAttribute(publicPlaybackBridgeConfig.attributes.transposeHooked, '1');
      playTranspose.addEventListener('change', function () {
        setStoredPlaybackTranspose(playTranspose.value);
      });
    }
  }

  function normalizePublicPlaybackTempoOptions() {
    var tempoControl = document.getElementById('play_speed');
    if (!tempoControl) {
      return;
    }

    Array.prototype.slice.call(tempoControl.querySelectorAll('option')).forEach(function (option) {
      var value = option.getAttribute('value') || '';
      var text = String(option.textContent || '').trim();
      if (!text || /undefined/i.test(text)) {
        option.textContent = value;
      }
    });
  }

  function syncPublicPlaybackCountInControl(playModal) {
    if (!playModal) {
      return;
    }

    var row = playModal.querySelector(publicPlaybackBridgeConfig.selectors.modalContentRow);
    if (!row) {
      return;
    }

    var wrapper = document.getElementById(publicPlaybackBridgeConfig.ids.countInRow);
    if (!wrapper) {
      wrapper = document.createElement('div');
      wrapper.id = publicPlaybackBridgeConfig.ids.countInRow;
      wrapper.className = 'input-field col select-div s4 m3';
      wrapper.innerHTML =
        '<label class="active" for="' + publicPlaybackBridgeConfig.ids.countInControl + '">Count-in</label>' +
        '<select id="' +
        publicPlaybackBridgeConfig.ids.countInControl +
        '" class="browser-select browser-default">' +
        '<option value="off">Off</option>' +
        '<option value="on">3 beats</option>' +
        '</select>';
      row.appendChild(wrapper);
    }

    var control = document.getElementById(publicPlaybackBridgeConfig.ids.countInControl);
    if (!control) {
      return;
    }

    control.value = getStoredPlaybackCountIn();

    if (control.getAttribute(publicPlaybackBridgeConfig.attributes.countInHooked) !== '1') {
      control.setAttribute(publicPlaybackBridgeConfig.attributes.countInHooked, '1');
      control.addEventListener('change', function () {
        setStoredPlaybackCountIn(control.value);
      });
    }
  }

  function reorderPublicPlaybackControls(playModal) {
    if (!playModal) {
      return;
    }

    var row = playModal.querySelector(publicPlaybackBridgeConfig.selectors.modalContentRow);
    if (!row) {
      return;
    }

    publicPlaybackControlOrder.forEach(function (controlId) {
      var control = document.getElementById(controlId);
      var field = control && control.closest
        ? control.closest(publicPlaybackBridgeConfig.selectors.inputField)
        : null;
      if (field) {
        row.appendChild(field);
      }
    });
  }

  function installPublicPlaybackCountInOverride() {
    var RuntimeMidiPlayer = getPublicRuntimeMidiPlayerConstructor();
    if (!hasPublicPlayback || typeof RuntimeMidiPlayer !== 'function') {
      return;
    }

    var prototype = RuntimeMidiPlayer && RuntimeMidiPlayer.prototype;
    if (!prototype || prototype.__vtabsCountInHooked === true || typeof prototype.count !== 'function') {
      return;
    }

    var originalCount = prototype.count;
    prototype.count = function () {
      if (!isPublicPlaybackCountInEnabled()) {
        if (this && this.context && typeof this.context.onReady === 'function') {
          this.context.onReady();
        }
        return;
      }

      return originalCount.apply(this, arguments);
    };
    prototype.__vtabsCountInHooked = true;
  }

  function forceEnglishPublicPlaybackLocale() {
    if (!hasPublicPlayback || typeof window.I18n !== 'object') {
      return;
    }

    try {
      if (typeof window.I18n.register === 'function') {
        window.I18n.register('en', {
          midi_player_ui: {
            load_soundfont: 'Loading soundfonts...',
            play: 'Listen',
            restart: 'Restart',
            resume: 'Continue',
            start: 'Start',
            stop: 'Stop'
          },
          metronome: publicRuntimeMetronomeI18nLabels
        });
      }
      if (typeof window.I18n.setLocale === 'function') {
        window.I18n.setLocale('en');
      }
    } catch (error) {
      // Keep playback usable even if the integrated i18n helper changes.
    }
  }

  function setElementText(selector, text) {
    var element = document.querySelector(selector);
    if (element) {
      element.textContent = text;
    }
  }

  function localizeNoSoundHelp() {
    var noSoundButton = document.getElementById(publicPlaybackBridgeConfig.ids.noSoundButton);
    if (noSoundButton) {
      noSoundButton.setAttribute('aria-hidden', 'true');
      noSoundButton.style.display = 'none';
    }

    var noSoundModal = document.getElementById(publicPlaybackBridgeConfig.ids.noSoundModal);
    if (!noSoundModal) {
      return;
    }

    noSoundModal.setAttribute('aria-label', 'Audio troubleshooting');
    var titles = noSoundModal.querySelectorAll(publicPlaybackBridgeConfig.selectors.noSoundTitles);
    var paragraphs = noSoundModal.querySelectorAll(publicPlaybackBridgeConfig.selectors.noSoundParagraphs);
    if (titles[0]) {
      titles[0].textContent = 'No Sound';
    }
    if (paragraphs[0]) {
      paragraphs[0].textContent = 'Check silent mode, raise the device volume, or try headphones.';
    }
    if (titles[1]) {
      titles[1].textContent = 'Audio Delay';
    }
    if (paragraphs[1]) {
      paragraphs[1].textContent = 'Bluetooth headphones can add delay. Try wired headphones or speaker playback.';
    }
    if (titles[2]) {
      titles[2].textContent = 'Still Not Working?';
    }
    if (paragraphs[2]) {
      paragraphs[2].textContent = 'Close this panel and try playback again after changing device audio settings.';
    }
    setElementText(publicPlaybackBridgeConfig.selectors.noSoundCloseButton, 'OK');
  }

  function getPublicPlaybackStatus() {
    if (publicPlaybackPaused) {
      return 'idle';
    }

    var playButton = document.getElementById(publicPlaybackBridgeConfig.ids.playButton);
    if (!playButton || !playButton.classList) {
      return 'idle';
    }
    if (playButton.classList.contains(publicPlaybackBridgeConfig.classes.stop)) {
      return 'playing';
    }
    if (playButton.classList.contains(publicPlaybackBridgeConfig.classes.spinner)) {
      return 'loading';
    }
    return 'idle';
  }

  function markPublicPlaybackResumeIntent() {
    publicPlaybackSuppressLegacyAudioUntil = 0;
    publicPlaybackPaused = false;
    publicPlaybackResumeIntentUntil = Date.now() + 4000;
  }

  function isPublicPlaybackStartAllowed() {
    return !publicPlaybackPaused || Date.now() < publicPlaybackResumeIntentUntil;
  }

  function preservePublicPlaybackPausedState() {
    if (!publicPlaybackPaused) {
      return;
    }

    publicPlaybackResumeAvailable = true;
    publicPlaybackSessionStarted = false;
    publicPlaybackStatusLockUntil = 0;
    stopActivePublicPlaybackPlayer(null, { resetProgress: false, notifyStop: false });
    postPublicPlaybackStatusValue('idle');
  }

  function preparePublicPlaybackForRuntimeRedraw() {
    if (!hasPublicPlayback) {
      return;
    }
    if (
      publicPlaybackShellPanelOpen ||
      publicPlaybackSessionStarted ||
      publicPlaybackPaused ||
      publicPlaybackResumeAvailable ||
      getPublicPlaybackStatus() === 'playing'
    ) {
      publicPlaybackSuppressLegacyAudioUntil = Date.now() + 2600;
      stopTrackedPublicPlaybackAudioNodes();
    }
    if (publicPlaybackPaused) {
      preservePublicPlaybackPausedState();
      return;
    }
    if (getPublicPlaybackStatus() !== 'playing') {
      return;
    }

    var runtimeSong = getPublicRuntimeSong();
    var midiPlayer = runtimeSong && runtimeSong.midiPlayer;
    var engine = midiPlayer && midiPlayer.engine;
    if (engine) {
      if (engine.timeScheduler && typeof engine.timeScheduler.stop === 'function') {
        try {
          engine.timeScheduler.stop(true);
        } catch (error) {
          // Redraw can continue; tracked audio cleanup below is the important part.
        }
      }
      if (typeof engine.pause === 'function') {
        try {
          engine.pause();
        } catch (error) {
          // Keep redraw usable even if the legacy scheduler is already stopped.
        }
      }
    }
    stopTrackedPublicPlaybackAudioNodes();
  }

  function isPublicPlaybackLoading() {
    var playButton = document.getElementById(publicPlaybackBridgeConfig.ids.playButton);
    return Boolean(
      playButton &&
        playButton.classList &&
        playButton.classList.contains(publicPlaybackBridgeConfig.classes.spinner)
    );
  }

  function postPublicPlaybackStatus() {
    var status = getPublicPlaybackStatus();
    if (
      publicPlaybackSessionStarted &&
      status === 'idle' &&
      Date.now() < publicPlaybackStatusLockUntil &&
      isPublicPlaybackLoading()
    ) {
      status = 'loading';
    }
    if (status === 'idle') {
      publicPlaybackSessionStarted = false;
      publicPlaybackStatusLockUntil = 0;
    }
    if (status === 'playing') {
      publicPlaybackSessionStarted = true;
    }

    dispatchPublicRuntimePlaybackHostMessage({
      type: ${JSON.stringify(PUBLIC_RUNTIME_PLAYBACK_STATUS_MESSAGE)},
      songId: songId,
      status: status
    });
  }

  function postPublicPlaybackStatusValue(status) {
    dispatchPublicRuntimePlaybackHostMessage({
      type: ${JSON.stringify(PUBLIC_RUNTIME_PLAYBACK_STATUS_MESSAGE)},
      songId: songId,
      status: status
    });
  }

  function isPublicPlaybackPanelOpen() {
    var playModal = document.getElementById(publicPlaybackBridgeConfig.ids.playModal);
    if (!playModal) {
      return false;
    }

    var computed = window.getComputedStyle(playModal);
    return (
      computed.display !== 'none' &&
      computed.visibility !== 'hidden' &&
      playModal.getBoundingClientRect().height > 0
    );
  }

  function isPublicRuntimeContainerHost() {
    return Boolean(document.querySelector(publicPlaybackBridgeConfig.selectors.containerMount));
  }

  function removePublicPlaybackStyleProperties(element, properties) {
    if (!element || !element.style) {
      return;
    }

    properties.forEach(function (propertyName) {
      element.style.removeProperty(propertyName);
    });
  }

  function openPublicPlaybackPanelFallback(playModal) {
    // Only for explicit runtime fallback/diagnostics. The normal public UI is
    // PublicRuntimePlaybackPanel outside the runtime container.
    if (!playModal) {
      return;
    }

    playModal.setAttribute(publicPlaybackBridgeConfig.attributes.containerPanel, 'open');
    playModal.style.display = 'block';
    playModal.style.opacity = '1';
    removePublicPlaybackStyleProperties(playModal, publicPlaybackPanelResetProperties);
    removePublicPlaybackStyleProperties(
      playModal.querySelector(publicPlaybackBridgeConfig.selectors.modalContent),
      publicPlaybackModalContentResetProperties
    );
    removePublicPlaybackStyleProperties(
      playModal.querySelector(publicPlaybackBridgeConfig.selectors.modalFooter),
      publicPlaybackModalFooterResetProperties
    );
    restorePublicContainerPageScroll();
  }

  function constrainPublicPlaybackPanelIfContainer(playModal) {
    if (!isPublicRuntimeContainerHost()) {
      return;
    }

    openPublicPlaybackPanelFallback(playModal);
    restorePublicContainerPageScroll();
  }

  function closePublicPlaybackPanelFallback(playModal) {
    if (!playModal) {
      return;
    }

    playModal.removeAttribute(publicPlaybackBridgeConfig.attributes.containerPanel);
    restorePublicContainerPageScroll();
  }

  function restorePublicContainerPageScroll() {
    if (!isPublicRuntimeContainerHost()) {
      return;
    }

    if (document.body && document.body.style && document.body.style.overflow === 'hidden') {
      document.body.style.removeProperty('overflow');
    }
    if (
      document.documentElement &&
      document.documentElement.style &&
      document.documentElement.style.overflow === 'hidden'
    ) {
      document.documentElement.style.removeProperty('overflow');
    }

    Array.prototype.slice.call(document.querySelectorAll(publicPlaybackBridgeConfig.selectors.overlay)).forEach(function (overlay) {
      if (overlay && overlay.style) {
        overlay.style.display = 'none';
        overlay.style.opacity = '0';
      }
    });
  }

  function schedulePublicContainerPageScrollRestore() {
    if (!isPublicRuntimeContainerHost()) {
      return;
    }

    [0, 40, 140, 320].forEach(function (delay) {
      window.setTimeout(restorePublicContainerPageScroll, delay);
    });
  }

  function closePublicContainerPlaybackPanel(playModal) {
    publicPlaybackPanelRequestId += 1;

    if (!playModal) {
      postPublicPlaybackPanelStatus();
      restorePublicContainerPageScroll();
      return;
    }

    playModal.style.display = 'none';
    playModal.style.opacity = '0';
    closePublicPlaybackPanelFallback(playModal);
    restorePublicContainerPageScroll();
    postPublicPlaybackPanelStatus();
  }

  function setPublicPlaybackActionVisible(element, isVisible) {
    if (!element || !element.style) {
      return;
    }

    element.style.display = isVisible ? '' : 'none';
  }

  function normalizePublicPlaybackPanelButtonState(playModal) {
    if (!playModal) {
      return;
    }

    var playButton = document.getElementById(publicPlaybackBridgeConfig.ids.playButton);
    var isPlaying = Boolean(
      playButton && playButton.classList && playButton.classList.contains(publicPlaybackBridgeConfig.classes.stop)
    );
    var isLoading = Boolean(
      playButton && playButton.classList && playButton.classList.contains(publicPlaybackBridgeConfig.classes.spinner)
    );
    var runtimeSong = getPublicRuntimeSong();
    var midiPlayer = runtimeSong && runtimeSong.midiPlayer;
    var engine = midiPlayer && midiPlayer.engine;
    var context = midiPlayer && midiPlayer.context;
    var hasPlayProgress = Boolean(engine && engine.playTime) || publicPlaybackResumeAvailable;
    var hasPlayLine = Boolean(context && context.playLine);

    setPublicPlaybackActionVisible(
      playModal.querySelector(publicPlaybackBridgeConfig.selectors.startAction),
      !isPlaying && !isLoading && !hasPlayProgress
    );
    setPublicPlaybackActionVisible(
      playModal.querySelector(publicPlaybackBridgeConfig.selectors.restartAction),
      isPlaying || hasPlayProgress
    );
    setPublicPlaybackActionVisible(
      playModal.querySelector(publicPlaybackBridgeConfig.selectors.resumeAction),
      isPlaying || hasPlayProgress
    );
    setPublicPlaybackActionVisible(
      playModal.querySelector(publicPlaybackBridgeConfig.selectors.playFromNoteAction),
      !isPlaying && !isLoading && hasPlayLine
    );
  }

  function postPublicPlaybackPanelStatus() {
    var selectedNote = getPublicPlaybackSelectedNote();
    dispatchPublicRuntimePlaybackHostMessage({
      type: ${JSON.stringify(PUBLIC_RUNTIME_PLAYBACK_PANEL_STATUS_MESSAGE)},
      songId: songId,
      isOpen: publicPlaybackShellPanelOpen || isPublicPlaybackPanelOpen(),
      canPlayFromNote: Boolean(selectedNote),
      selectedNote: selectedNote
    });
  }

  function postPublicPlaybackNoteSelectionStatus() {
    var selectedNote = getPublicPlaybackSelectedNote();
    dispatchPublicRuntimePlaybackHostMessage({
      type: ${JSON.stringify(PUBLIC_RUNTIME_PLAYBACK_NOTE_SELECTION_MESSAGE)},
      songId: songId,
      canPlayFromNote: Boolean(selectedNote),
      selectedNote: selectedNote
    });
  }

  function getPublicPlaybackSelectedNote() {
    try {
      var runtimeKit = getPublicRuntimeKit();
      var runtimeContext = runtimeKit &&
        runtimeKit.context &&
        typeof runtimeKit.context.getContext === 'function'
        ? runtimeKit.context.getContext()
        : null;
      var clickedNote = runtimeContext && runtimeContext.clickedNote;
      var line = Number(clickedNote && clickedNote.line);
      var column = Number(clickedNote && clickedNote.column);
      if (!Number.isFinite(line) || !Number.isFinite(column) || line <= 0 || column <= 0) {
        return null;
      }

      return {
        line: line,
        column: column
      };
    } catch (error) {
      return null;
    }
  }

  function applyPublicPlaybackSelectedNoteToRuntimePlayer() {
    var selectedNote = getPublicPlaybackSelectedNote();
    if (!selectedNote) {
      postPublicPlaybackNoteSelectionStatus();
      return false;
    }

    var runtimeSong = getPublicRuntimeSong();
    var midiPlayer = runtimeSong && runtimeSong.midiPlayer;
    if (!midiPlayer) {
      return false;
    }

    midiPlayer.playLine = selectedNote.line;
    midiPlayer.playColumn = selectedNote.column;
    midiPlayer.context = midiPlayer.context || {};
    midiPlayer.context.playLine = selectedNote.line;
    midiPlayer.context.playColumn = selectedNote.column;
    return true;
  }

  function clickPublicPlaybackActionSelector(selector) {
    var action = selector ? document.querySelector(selector) : null;
    if (!action) {
      return false;
    }

    action.dispatchEvent(new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      view: window
    }));
    return true;
  }

  function handlePublicPlaybackAction(action) {
    if (!hasPublicPlayback) {
      return;
    }

    if (action === 'pause') {
      pausePublicPlayback();
      return;
    }

    publicPlaybackSuppressLegacyAudioUntil = 0;
    markPublicPlaybackResumeIntent();
    localizePublicPlayback();
    resumePublicPlaybackAudioContextFromGesture();
    disablePublicPlaybackAutoScroll();

    var selector = '';
    switch (action) {
      case 'restart':
        selector = publicPlaybackBridgeConfig.selectors.restartAction;
        break;
      case 'resume':
        selector = publicPlaybackBridgeConfig.selectors.resumeAction;
        break;
      case 'from-note':
        if (!applyPublicPlaybackSelectedNoteToRuntimePlayer()) {
          return;
        }
        selector = publicPlaybackBridgeConfig.selectors.playFromNoteAction;
        break;
      default:
        selector = publicPlaybackBridgeConfig.selectors.startAction;
        break;
    }

    if (!clickPublicPlaybackActionSelector(selector) && action !== 'start') {
      clickPublicPlaybackActionSelector(publicPlaybackBridgeConfig.selectors.startAction);
    }

    [40, 160, 500, 1200].forEach(function (delay) {
      window.setTimeout(function () {
        publicPlaybackShellPanelOpen = false;
        closePublicContainerPlaybackPanel(document.getElementById(publicPlaybackBridgeConfig.ids.playModal));
        postPublicPlaybackStatus();
        postPublicPlaybackPanelStatus();
      }, delay);
    });
  }

  function dispatchPublicRuntimePlaybackHostMessage(detail) {
    window.dispatchEvent(
      new CustomEvent(${JSON.stringify(PUBLIC_RUNTIME_HOST_MESSAGE_EVENT)}, {
        detail: detail
      })
    );
  }

  function installPublicPlaybackStartHooks() {
    if (!hasPublicPlayback) {
      return;
    }

    Array.prototype.slice
      .call(document.querySelectorAll(publicPlaybackBridgeConfig.selectors.playbackActions))
      .forEach(function (button) {
        if (!button || button.getAttribute(publicPlaybackBridgeConfig.attributes.playbackHooked) === '1') {
          return;
        }
        button.setAttribute(publicPlaybackBridgeConfig.attributes.playbackHooked, '1');
        button.addEventListener('click', function () {
          markPublicPlaybackResumeIntent();
          var shouldResetProgress = !(
            button.matches &&
            button.matches(publicPlaybackBridgeConfig.selectors.resumeAction)
          );
          resumePublicPlaybackAudioContextFromGesture();
          stopActivePublicPlaybackPlayer(null, { resetProgress: shouldResetProgress, notifyStop: false });
          if (!shouldResetProgress) {
            publicPlaybackResumeAvailable = true;
          }
          disablePublicPlaybackAutoScroll();
          pausePublicPlaybackScheduler();
        }, true);
        button.addEventListener('click', function () {
          if (button.classList && button.classList.contains(publicPlaybackBridgeConfig.classes.startPlayInitial)) {
            publicPlaybackResumeAvailable = false;
          }
          publicPlaybackSessionStarted = true;
          publicPlaybackStatusLockUntil = Date.now() + 4500;
          if (isPublicRuntimeContainerHost()) {
            [0, 40, 140].forEach(function (delay) {
              window.setTimeout(function () {
                closePublicContainerPlaybackPanel(
                  document.getElementById(publicPlaybackBridgeConfig.ids.playModal)
                );
              }, delay);
            });
          }
          window.setTimeout(function () {
            postPublicPlaybackStatusValue('loading');
          }, 20);
          window.setTimeout(function () {
            normalizePublicPlaybackPanelButtonState(
              document.getElementById(publicPlaybackBridgeConfig.ids.playModal)
            );
            postPublicPlaybackStatus();
          }, 120);
          window.setTimeout(function () {
            if (!publicPlaybackSessionStarted) {
              postPublicPlaybackStatus();
            }
          }, 2600);
        });
      });
  }

  function installPublicPlaybackNoteSelectionObserver() {
    if (!hasPublicPlayback) {
      return;
    }

    var sheet = document.querySelector(publicPlaybackBridgeConfig.selectors.sheet);
    if (!sheet || sheet.getAttribute(publicPlaybackBridgeConfig.attributes.noteSelectionHooked) === '1') {
      return;
    }

    sheet.setAttribute(publicPlaybackBridgeConfig.attributes.noteSelectionHooked, '1');
    sheet.addEventListener('click', function (event) {
      var target = event.target;
      if (!target || !target.closest || !target.closest(publicPlaybackBridgeConfig.selectors.sheetNote)) {
        return;
      }

      [0, 40, 120].forEach(function (delay) {
        window.setTimeout(postPublicPlaybackNoteSelectionStatus, delay);
      });
    });
  }

  function disablePublicPlaybackAutoScroll() {
    var runtimeSong = getPublicRuntimeSong();
    var midiPlayer = runtimeSong && runtimeSong.midiPlayer;
    if (!midiPlayer) {
      return;
    }

    if (midiPlayer.context) {
      midiPlayer.context.playScroll = function () {
        return false;
      };
    }
    if (midiPlayer.engine) {
      midiPlayer.engine.enableScroll = false;
    }
  }

  function pausePublicPlaybackScheduler() {
    var runtimeSong = getPublicRuntimeSong();
    var midiPlayer = runtimeSong && runtimeSong.midiPlayer;
    var engine = midiPlayer && midiPlayer.engine;
    if (!engine) {
      return;
    }

    if (typeof engine.pause === 'function') {
      engine.pause();
      return;
    }
    if (engine.timeScheduler && typeof engine.timeScheduler.stop === 'function') {
      engine.timeScheduler.stop(true);
    }
  }

  function removeTrackedPublicPlaybackAudioNode(node) {
    var index = publicPlaybackActiveAudioNodes.indexOf(node);
    if (index >= 0) {
      publicPlaybackActiveAudioNodes.splice(index, 1);
    }
  }

  function trackPublicPlaybackAudioNode(node) {
    if (!node || publicPlaybackActiveAudioNodes.indexOf(node) >= 0) {
      return;
    }

    publicPlaybackActiveAudioNodes.push(node);
    try {
      var previousOnEnded = typeof node.onended === 'function' ? node.onended : null;
      node.onended = function () {
        removeTrackedPublicPlaybackAudioNode(node);
        if (previousOnEnded) {
          previousOnEnded.apply(this, arguments);
        }
      };
    } catch (error) {
      // Some browser audio nodes expose read-only event properties.
    }
  }

  function stopTrackedPublicPlaybackAudioNodes() {
    var nodes = publicPlaybackActiveAudioNodes.splice(0);
    nodes.forEach(function (node) {
      if (!node) {
        return;
      }
      try {
        if (typeof node.stop === 'function') {
          node.stop(0);
        } else if (typeof node.noteOff === 'function') {
          node.noteOff(0);
        }
      } catch (error) {
        // Already-stopped AudioBufferSourceNodes throw; cleanup is still complete.
      }
      try {
        if (typeof node.disconnect === 'function') {
          node.disconnect();
        }
      } catch (error) {
        // Disconnect is best-effort for nodes already torn down by the browser.
      }
    });
  }

  function installPublicPlaybackAudioNodeTracker() {
    var runtimeMidiContext = getPublicRuntimeGlobal('MidiContext');
    if (
      runtimeMidiContext &&
      runtimeMidiContext.__vtabsPublicPlaybackAudioNodeTrackerHooked !== true &&
      typeof runtimeMidiContext.playAudio === 'function'
    ) {
      var originalPlayAudio = runtimeMidiContext.playAudio;
      runtimeMidiContext.playAudio = function (node) {
        trackPublicPlaybackAudioNode(node);
        return originalPlayAudio.apply(this, arguments);
      };
      runtimeMidiContext.__vtabsPublicPlaybackAudioNodeTrackerHooked = true;
    }

    var runtimeMidiSoundFont = getPublicRuntimeGlobal('MidiSoundFont');
    if (
      runtimeMidiSoundFont &&
      runtimeMidiSoundFont.__vtabsPublicPlaybackSoundFontTrackerHooked !== true &&
      typeof runtimeMidiSoundFont.playNote === 'function'
    ) {
      var originalPlayNote = runtimeMidiSoundFont.playNote;
      runtimeMidiSoundFont.playNote = function () {
        var node = originalPlayNote.apply(this, arguments);
        trackPublicPlaybackAudioNode(node);
        return node;
      };
      runtimeMidiSoundFont.__vtabsPublicPlaybackSoundFontTrackerHooked = true;
    }
  }

  function isPublicPlaybackSoundfontNoteSupported(instrumentName, noteNumber) {
    if (!instrumentName || noteNumber === null || noteNumber === undefined) {
      return true;
    }

    var supportedNotes = publicPlaybackBridgeConfig.supportedSoundfontNotes[instrumentName];
    if (!supportedNotes) {
      return true;
    }

    return supportedNotes.indexOf(Number(noteNumber)) >= 0;
  }

  function filterPublicPlaybackSoundfontRequests(soundfonts) {
    if (!Array.isArray(soundfonts)) {
      return soundfonts;
    }

    return soundfonts.filter(function (soundfont) {
      if (!soundfont || !soundfont.instrumentName) {
        return true;
      }

      return isPublicPlaybackSoundfontNoteSupported(
        soundfont.instrumentName,
        soundfont.noteNumber
      );
    });
  }

  function installPublicPlaybackSoundfontGuard() {
    var runtimeMidiSoundFont = getPublicRuntimeGlobal('MidiSoundFont');
    if (!hasPublicPlayback || !runtimeMidiSoundFont) {
      return;
    }

    if (
      runtimeMidiSoundFont.__vtabsPublicPlaybackSoundfontDownloadGuardHooked !== true &&
      typeof runtimeMidiSoundFont.downloadSoundfonts === 'function'
    ) {
      var originalDownloadSoundfonts = runtimeMidiSoundFont.downloadSoundfonts;
      runtimeMidiSoundFont.downloadSoundfonts = function (soundfonts, onsuccess, onerror, onprogress) {
        var filteredSoundfonts = filterPublicPlaybackSoundfontRequests(soundfonts);
        return originalDownloadSoundfonts.call(
          this,
          filteredSoundfonts,
          onsuccess,
          onerror,
          onprogress
        );
      };
      runtimeMidiSoundFont.__vtabsPublicPlaybackSoundfontDownloadGuardHooked = true;
    }

    if (
      runtimeMidiSoundFont.__vtabsPublicPlaybackMissingSoundGuardHooked !== true &&
      typeof runtimeMidiSoundFont.playNote === 'function'
    ) {
      var originalPlayNote = runtimeMidiSoundFont.playNote;
      runtimeMidiSoundFont.playNote = function (instrumentName, noteNumber) {
        if (!isPublicPlaybackSoundfontNoteSupported(instrumentName, noteNumber)) {
          return null;
        }

        return originalPlayNote.apply(this, arguments);
      };
      runtimeMidiSoundFont.__vtabsPublicPlaybackMissingSoundGuardHooked = true;
    }
  }

  function resumePublicPlaybackAudioContextFromGesture() {
    try {
      var runtimeMidiContext = getPublicRuntimeGlobal('MidiContext');
      var audioContext = null;
      if (
        runtimeMidiContext &&
        typeof runtimeMidiContext.__vtabsPublicRuntimeResumeAudioContext === 'function'
      ) {
        audioContext = runtimeMidiContext.__vtabsPublicRuntimeResumeAudioContext();
      } else {
        audioContext = runtimeMidiContext &&
          typeof runtimeMidiContext.getAudioContext === 'function'
          ? runtimeMidiContext.getAudioContext()
          : runtimeMidiContext && runtimeMidiContext.audioContext;
      }
      if (audioContext && audioContext.state === 'suspended' && typeof audioContext.resume === 'function') {
        var resumeResult = audioContext.resume();
        if (resumeResult && typeof resumeResult.catch === 'function') {
          resumeResult.catch(function () {
            // Chrome may still reject resume() if the legacy runtime touched it before a gesture.
          });
        }
      }
    } catch (error) {
      // Best-effort only. Playback controls still route through the original runtime.
    }
  }

  function ensurePublicPlaybackSchedulerAudioContext(player) {
    try {
      var runtimeMidiContext = getPublicRuntimeGlobal('MidiContext');
      var audioContext = runtimeMidiContext && runtimeMidiContext.audioContext;
      var scheduler = player && player.engine && player.engine.timeScheduler;
      if (!audioContext || !scheduler) {
        return;
      }

      scheduler.context = audioContext;
      scheduler.playbackTime = audioContext.currentTime;
    } catch (error) {
      // The original runtime can still start playback without this scheduler normalization.
    }
  }

  function stopPublicPlaybackPlayer(player, options) {
    if (!player) {
      return false;
    }

    var resetProgress = !options || options.resetProgress !== false;
    var notifyStop = Boolean(options && options.notifyStop);
    var stopped = false;

    try {
      var engine = player.engine;
      if (engine) {
        if (resetProgress && typeof engine.stop === 'function') {
          engine.stop();
          stopped = true;
        } else if (typeof engine.pause === 'function') {
          engine.pause();
          stopped = true;
        } else if (
          engine.timeScheduler &&
          typeof engine.timeScheduler.stop === 'function'
        ) {
          engine.timeScheduler.stop(true);
          stopped = true;
        }
      }
    } catch (error) {
      // Keep cleanup idempotent; UI status normalization runs separately.
    }
    stopTrackedPublicPlaybackAudioNodes();

    try {
      if (notifyStop && player.context && typeof player.context.onStop === 'function') {
        player.context.onStop();
      }
    } catch (error) {
      // Ignore legacy runtime callback failures during forced cleanup.
    }

    if (publicPlaybackActiveMidiPlayer === player && resetProgress) {
      publicPlaybackActiveMidiPlayer = null;
    }

    return stopped;
  }

  function stopActivePublicPlaybackPlayer(exceptPlayer, options) {
    var stopped = false;
    var runtimeSong = getPublicRuntimeSong();
    var currentPlayer = runtimeSong && runtimeSong.midiPlayer;
    var candidates = [publicPlaybackActiveMidiPlayer, currentPlayer];

    candidates.forEach(function (player) {
      if (!player || player === exceptPlayer) {
        return;
      }
      stopped = stopPublicPlaybackPlayer(player, options) || stopped;
    });
    if (!exceptPlayer) {
      stopTrackedPublicPlaybackAudioNodes();
    }

    return stopped;
  }

  function installPublicPlaybackRefreshGuard() {
    var RuntimeMidiPlayer = getPublicRuntimeMidiPlayerConstructor();
    var prototype = RuntimeMidiPlayer && RuntimeMidiPlayer.prototype;
    if (!hasPublicPlayback || !prototype || typeof prototype.refresh !== 'function') {
      return;
    }
    if (prototype.__vtabsPublicPlaybackRefreshGuardHooked === true) {
      return;
    }

    var originalRefresh = prototype.refresh;
    prototype.refresh = function () {
      if (typeof window.$ !== 'function') {
        return undefined;
      }

      if (shouldSuppressPublicPlaybackLegacyAudio()) {
        stopActivePublicPlaybackPlayer(this, { resetProgress: false, notifyStop: false });
        stopTrackedPublicPlaybackAudioNodes();
        publicPlaybackResumeAvailable = false;
        publicPlaybackSessionStarted = false;
        postPublicPlaybackStatusValue('idle');
        return undefined;
      }

      return originalRefresh.apply(this, arguments);
    };
    prototype.__vtabsPublicPlaybackRefreshGuardHooked = true;
  }

  function installPublicPlaybackLegacyTickGuard() {
    var runtimeMidiContext = getPublicRuntimeGlobal('MidiContext');
    if (
      !hasPublicPlayback ||
      !runtimeMidiContext ||
      typeof runtimeMidiContext.tick !== 'function' ||
      runtimeMidiContext.__vtabsPublicPlaybackTickGuardHooked === true
    ) {
      return;
    }

    var originalTick = runtimeMidiContext.tick;
    runtimeMidiContext.tick = function () {
      if (shouldSuppressPublicPlaybackLegacyAudio()) {
        return null;
      }

      return originalTick.apply(this, arguments);
    };
    runtimeMidiContext.__vtabsPublicPlaybackTickGuardHooked = true;
  }

  function shouldSuppressPublicPlaybackLegacyAudio() {
    return Date.now() < publicPlaybackSuppressLegacyAudioUntil;
  }

  function installPublicPlaybackSinglePlayerGuard() {
    var RuntimeMidiPlayer = getPublicRuntimeMidiPlayerConstructor();
    var prototype = RuntimeMidiPlayer && RuntimeMidiPlayer.prototype;
    if (!hasPublicPlayback || !prototype) {
      return;
    }

    var originals = prototype.__vtabsSinglePlayerGuardOriginals;
    if (!originals) {
      originals = {
        play: typeof prototype.play === 'function' ? prototype.play : null,
        resume: typeof prototype.resume === 'function' ? prototype.resume : null,
        stop: typeof prototype.stop === 'function' ? prototype.stop : null
      };
      prototype.__vtabsSinglePlayerGuardOriginals = originals;
    }

    var originalPlay = originals.play;
    var originalResume = originals.resume;
    var originalStop = originals.stop;

    if (originalPlay) {
      prototype.play = function () {
        if (!isPublicPlaybackStartAllowed()) {
          preservePublicPlaybackPausedState();
          return undefined;
        }
        markPublicPlaybackResumeIntent();
        var shouldResetProgress = !(
          this &&
          this.context &&
          this.kPlayMethod &&
          this.context.playMethod === this.kPlayMethod.resume
        );
        resumePublicPlaybackAudioContextFromGesture();
        ensurePublicPlaybackSchedulerAudioContext(this);
        stopActivePublicPlaybackPlayer(this, { resetProgress: shouldResetProgress, notifyStop: false });
        stopTrackedPublicPlaybackAudioNodes();
        if (!shouldResetProgress) {
          publicPlaybackResumeAvailable = true;
        }
        publicPlaybackActiveMidiPlayer = this;
        return originalPlay.apply(this, arguments);
      };
      prototype.play.__vtabsPublicPlaybackWrapper = true;
    }

    if (originalResume) {
      prototype.resume = function () {
        if (!isPublicPlaybackStartAllowed()) {
          preservePublicPlaybackPausedState();
          return undefined;
        }
        markPublicPlaybackResumeIntent();
        resumePublicPlaybackAudioContextFromGesture();
        ensurePublicPlaybackSchedulerAudioContext(this);
        stopActivePublicPlaybackPlayer(this, { resetProgress: false, notifyStop: false });
        stopTrackedPublicPlaybackAudioNodes();
        publicPlaybackActiveMidiPlayer = this;
        return originalResume.apply(this, arguments);
      };
      prototype.resume.__vtabsPublicPlaybackWrapper = true;
    }

    if (originalStop) {
      prototype.stop = function () {
        var result = originalStop.apply(this, arguments);
        stopPublicPlaybackPlayer(this, { resetProgress: false, notifyStop: false });
        publicPlaybackResumeAvailable = true;
        return result;
      };
      prototype.stop.__vtabsPublicPlaybackWrapper = true;
    }

    prototype.__vtabsSinglePlayerGuardHooked = publicPlaybackBridgeInstanceId;
  }

  function releasePublicPlaybackAudioContextForPageExit(event) {
    try {
      var runtimeMidiContext = getPublicRuntimeGlobal('MidiContext');
      var audioContext = runtimeMidiContext && runtimeMidiContext.audioContext;
      if (!audioContext || audioContext.state === 'closed') {
        return;
      }

      var releaseResult = event && event.persisted && typeof audioContext.suspend === 'function'
        ? audioContext.suspend()
        : typeof audioContext.close === 'function'
          ? audioContext.close()
          : null;
      if (releaseResult && typeof releaseResult.catch === 'function') {
        releaseResult.catch(function () {
          // Page exit cleanup must not block navigation.
        });
      }
      if (!event || !event.persisted) {
        runtimeMidiContext.audioContext = null;
      }
    } catch (error) {
      // Browser teardown is best-effort.
    }
  }

  function cleanupPublicPlaybackBeforePageExit(event) {
    cancelPublicPlaybackCountdown();
    stopActivePublicPlaybackPlayer(null, { resetProgress: true, notifyStop: false });
    releasePublicPlaybackAudioContextForPageExit(event);
  }

  function installPublicPlaybackPageLifecycleCleanup() {
    if (publicPlaybackPageLifecycleCleanupInstalled) {
      return;
    }

    publicPlaybackPageLifecycleCleanupInstalled = true;
    window.addEventListener('pagehide', cleanupPublicPlaybackBeforePageExit, { capture: true });
    window.addEventListener('beforeunload', cleanupPublicPlaybackBeforePageExit, { capture: true });
  }

  function installPublicPlaybackContainerModalOverride() {
    if (!isPublicRuntimeContainerHost()) {
      return;
    }

    var $ = getPublicRuntimeQuery();
    if (!$ || !$.fn || $.fn.__vtabsPublicPlaybackModalOverride === true) {
      return;
    }

    var originalOpenModal = $.fn.openModal;
    var originalCloseModal = $.fn.closeModal;

    if (typeof originalOpenModal === 'function') {
      $.fn.openModal = function () {
        var playModal = this && this[0];
        if (playModal && playModal.id === publicPlaybackBridgeConfig.ids.playModal && isPublicRuntimeContainerHost()) {
          openPublicPlaybackPanelFallback(playModal);
          postPublicPlaybackPanelStatus();
          return this;
        }

        return originalOpenModal.apply(this, arguments);
      };
    }

    if (typeof originalCloseModal === 'function') {
      $.fn.closeModal = function () {
        var playModal = this && this[0];
        if (playModal && playModal.id === publicPlaybackBridgeConfig.ids.playModal && isPublicRuntimeContainerHost()) {
          closePublicContainerPlaybackPanel(playModal);
          return this;
        }

        return originalCloseModal.apply(this, arguments);
      };
    }

    $.fn.__vtabsPublicPlaybackModalOverride = true;
  }

  function installPublicPlaybackStatusObserver() {
    if (!hasPublicPlayback) {
      return;
    }

    var playButton = document.getElementById(publicPlaybackBridgeConfig.ids.playButton);
    if (!playButton) {
      postPublicPlaybackStatus();
      return;
    }

    if (playbackStatusObserver && observedPlaybackButton === playButton) {
      postPublicPlaybackStatus();
      return;
    }

    if (playbackStatusObserver) {
      playbackStatusObserver.disconnect();
    }

    observedPlaybackButton = playButton;
    playbackStatusObserver = new MutationObserver(function () {
      postPublicPlaybackStatusThrottled();
    });
    playbackStatusObserver.observe(playButton, {
      attributes: true,
      attributeFilter: ['class', 'title']
    });
    postPublicPlaybackStatus();
  }

  function installPublicPlaybackPanelObserver() {
    if (!hasPublicPlayback) {
      return;
    }

    var playModal = document.getElementById(publicPlaybackBridgeConfig.ids.playModal);
    if (!playModal) {
      postPublicPlaybackPanelStatusThrottled();
      return;
    }

    if (playbackPanelObserver && observedPlaybackPanel === playModal) {
      postPublicPlaybackPanelStatus();
      return;
    }

    if (playbackPanelObserver) {
      playbackPanelObserver.disconnect();
    }

    observedPlaybackPanel = playModal;
    playbackPanelObserver = new MutationObserver(function () {
      postPublicPlaybackPanelStatus();
    });
    playbackPanelObserver.observe(playModal, {
      attributes: true,
      attributeFilter: ['class', 'style']
    });
    postPublicPlaybackPanelStatus();
  }

  function cancelPublicPlaybackCountdown() {
    var runtimeCountDown = getPublicRuntimeCountDown();
    if (typeof runtimeCountDown !== 'object' || !runtimeCountDown || !runtimeCountDown.context) {
      return false;
    }

    var context = runtimeCountDown.context;
    if (!context.countDownInterval) {
      return false;
    }

    window.clearInterval(context.countDownInterval);
    context.countDownInterval = null;
    var countDownArea = document.querySelector(publicPlaybackBridgeConfig.selectors.countDownArea);
    if (countDownArea && countDownArea.style) {
      countDownArea.style.display = 'none';
    }
    return true;
  }

  function localizePublicPlayback() {
    if (!hasPublicPlayback || textMode !== 'english') {
      return;
    }

    forceEnglishPublicPlaybackLocale();
    installPublicPlaybackContainerModalOverride();
    disablePublicPlaybackAutoScroll();

    var playModal = document.getElementById(publicPlaybackBridgeConfig.ids.playModal);
    if (!playModal) {
      return;
    }

    document.documentElement.setAttribute(publicPlaybackBridgeConfig.attributes.publicPlayback, '1');
    // Shell-managed means hidden execution layer, not user-facing panel.
    playModal.setAttribute(publicPlaybackBridgeConfig.attributes.shellManaged, '1');
    playModal.setAttribute('role', 'dialog');
    playModal.setAttribute('aria-label', 'Playback controls');

    var playLabel = document.getElementById(publicPlaybackBridgeConfig.ids.playButtonLabel);
    if (playLabel && String(playLabel.textContent || '').trim() === '播放') {
      playLabel.textContent = 'Listen';
    }
    if (playLabel && String(playLabel.textContent || '').trim() === '加载音色库') {
      playLabel.textContent = 'Loading soundfonts...';
    }

    Object.keys(publicPlaybackControlLabels).forEach(function (controlId) {
      setLabelText(controlId, publicPlaybackControlLabels[controlId]);
    });

    publicPlaybackToggleControls.forEach(localizePlaybackToggle);
    publicPlaybackOptionLabels.forEach(function (optionLabel) {
      setOptionText(optionLabel[0], optionLabel[1], optionLabel[2]);
    });
    normalizePublicPlaybackTempoOptions();

    var microphone = document.getElementById(publicPlaybackBridgeConfig.ids.microphoneControl);
    var microphoneField = microphone && microphone.closest
      ? microphone.closest(publicPlaybackBridgeConfig.selectors.inputField)
      : null;
    if (microphoneField) {
      microphoneField.setAttribute('aria-hidden', 'true');
      microphoneField.style.display = 'none';
    }

    syncPublicPlaybackCountInControl(playModal);
    reorderPublicPlaybackControls(playModal);

    Array.prototype.slice.call(document.querySelectorAll(publicPlaybackBridgeConfig.selectors.transposeOptions)).forEach(function (option) {
      var value = option.getAttribute('value') || '';
      option.textContent = formatSemitoneLabel(value);
    });

    syncPublicPlaybackTransposeControl();

    publicPlaybackActionLabels.forEach(function (actionLabel) {
      var action = playModal.querySelector(publicPlaybackBridgeConfig.selectors[actionLabel[0]]);
      if (action) {
        action.textContent = actionLabel[1];
      }
    });
    normalizePublicPlaybackPanelButtonState(playModal);
    localizeNoSoundHelp();

    var footer = playModal.querySelector(publicPlaybackBridgeConfig.selectors.modalFooter);
    if (footer && !footer.querySelector(publicPlaybackBridgeConfig.selectors.playbackCloseButton)) {
      var closeButton = document.createElement('a');
      closeButton.href = 'javascript:void(0)';
      closeButton.className = publicPlaybackBridgeConfig.classes.playbackCloseButton;
      closeButton.textContent = 'Close';
      closeButton.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        if (isPublicRuntimeContainerHost()) {
          closePublicContainerPlaybackPanel(playModal);
          return;
        }
        var $ = getPublicRuntimeQuery();
        if ($ && $.fn && $.fn.closeModal) {
          $(playModal).closeModal({ out_duration: 80 });
          window.setTimeout(postPublicPlaybackPanelStatus, 90);
          return;
        }
        playModal.style.display = 'none';
        postPublicPlaybackPanelStatus();
      });
      footer.insertBefore(closeButton, footer.firstChild);
    }

    installPublicPlaybackStatusObserver();
    installPublicPlaybackPanelObserver();
    installPublicPlaybackStartHooks();
    installPublicPlaybackNoteSelectionObserver();
    installPublicPlaybackCountInOverride();
    installPublicPlaybackSoundfontGuard();
    installPublicPlaybackSinglePlayerGuard();
    installPublicPlaybackRefreshGuard();
    installPublicPlaybackLegacyTickGuard();
    installPublicPlaybackPageLifecycleCleanup();
    replayPublicPlaybackPendingSettings();
  }

  function closePublicPlaybackPanel() {
    if (!hasPublicPlayback) {
      return;
    }

    publicPlaybackPanelRequestId += 1;
    publicPlaybackShellPanelOpen = false;
    var playModal = document.getElementById(publicPlaybackBridgeConfig.ids.playModal);
    if (!playModal) {
      postPublicPlaybackPanelStatus();
      return;
    }

    if (isPublicRuntimeContainerHost()) {
      closePublicContainerPlaybackPanel(playModal);
      return;
    }

    var $ = getPublicRuntimeQuery();
    if ($ && $.fn && $.fn.closeModal && isPublicPlaybackPanelOpen()) {
      $(playModal).closeModal({ out_duration: 80 });
      [40, 120].forEach(function (delay) {
        window.setTimeout(function () {
          restorePublicContainerPageScroll();
          postPublicPlaybackPanelStatus();
        }, delay);
      });
      return;
    }

    playModal.style.display = 'none';
    closePublicPlaybackPanelFallback(playModal);
    restorePublicContainerPageScroll();
    postPublicPlaybackPanelStatus();
  }

  function openPublicPlaybackTools() {
    if (!hasPublicPlayback) {
      return;
    }

    var playbackPanelOpenRequestId = publicPlaybackPanelRequestId + 1;
    publicPlaybackPanelRequestId = playbackPanelOpenRequestId;
    publicPlaybackShellPanelOpen = true;
    localizePublicPlayback();

    var playButton = document.getElementById(publicPlaybackBridgeConfig.ids.playButton);
    var playModal = document.getElementById(publicPlaybackBridgeConfig.ids.playModal);
    if (!playButton || !playModal) {
      postPublicPlaybackPanelStatus();
      return;
    }

    if (playButton.classList && playButton.classList.contains(publicPlaybackBridgeConfig.classes.stop)) {
      var $ = getPublicRuntimeQuery();
      if ($ && $.fn && $.fn.openModal) {
        $(playModal).openModal({ opacity: 0, in_duration: 120, out_duration: 80 });
      } else {
        playModal.style.display = 'block';
      }
      schedulePublicContainerPageScrollRestore();
      window.setTimeout(function () {
        if (playbackPanelOpenRequestId !== publicPlaybackPanelRequestId) {
          return;
        }
        publicPlaybackShellPanelOpen = true;
        if (!isPublicPlaybackPanelOpen()) {
          openPublicPlaybackPanelFallback(playModal);
        }
        constrainPublicPlaybackPanelIfContainer(playModal);
        schedulePublicContainerPageScrollRestore();
        normalizePublicPlaybackPanelButtonState(playModal);
      }, 30);
      window.setTimeout(localizePublicPlayback, 80);
      [40, 120].forEach(function (delay) {
        window.setTimeout(postPublicPlaybackPanelStatus, delay);
      });
      return;
    }

    if (playButton.classList && playButton.classList.contains(publicPlaybackBridgeConfig.classes.spinner)) {
      postPublicPlaybackPanelStatus();
      window.setTimeout(localizePublicPlayback, 300);
      return;
    }

    disablePublicPlaybackAutoScroll();
    var playTrigger = document.getElementById(publicPlaybackBridgeConfig.ids.playTrigger) || playButton;
    playTrigger.dispatchEvent(new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      view: window
    }));

    [120, 500, 1200, 2200, 4500, 8000].forEach(function (delay) {
      window.setTimeout(function () {
        if (playbackPanelOpenRequestId !== publicPlaybackPanelRequestId) {
          return;
        }
        publicPlaybackShellPanelOpen = true;
        localizePublicPlayback();
        if (isPublicPlaybackLoading()) {
          postPublicPlaybackStatus();
          postPublicPlaybackPanelStatus();
          return;
        }
        if (!isPublicPlaybackPanelOpen()) {
          openPublicPlaybackPanelFallback(playModal);
        }
        constrainPublicPlaybackPanelIfContainer(playModal);
        schedulePublicContainerPageScrollRestore();
        normalizePublicPlaybackPanelButtonState(playModal);
        if (!publicPlaybackSessionStarted) {
          postPublicPlaybackStatus();
        }
        postPublicPlaybackPanelStatus();
      }, delay);
    });
  }

  function stopPublicPlayback() {
    if (!hasPublicPlayback) {
      return;
    }

    var playButton = document.getElementById(publicPlaybackBridgeConfig.ids.playButton);
    if (!playButton || !playButton.classList) {
      postPublicPlaybackStatus();
      return;
    }

    publicPlaybackResumeAvailable = playButton.classList.contains(publicPlaybackBridgeConfig.classes.stop);
    publicPlaybackSessionStarted = false;
    publicPlaybackPaused = false;
    publicPlaybackResumeIntentUntil = 0;
    publicPlaybackStatusLockUntil = 0;
    publicPlaybackPanelRequestId += 1;
    stopActivePublicPlaybackPlayer(null, { resetProgress: false, notifyStop: false });

    if (!playButton.classList.contains(publicPlaybackBridgeConfig.classes.stop)) {
      if (cancelPublicPlaybackCountdown()) {
        postPublicPlaybackStatusValue('idle');
      } else {
        postPublicPlaybackStatus();
      }
      var pendingModal = document.getElementById(publicPlaybackBridgeConfig.ids.playModal);
      if (pendingModal) {
        pendingModal.style.display = 'none';
        closePublicPlaybackPanelFallback(pendingModal);
        restorePublicContainerPageScroll();
        postPublicPlaybackPanelStatus();
      }
      return;
    }

    playButton.dispatchEvent(new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      view: window
    }));
    stopActivePublicPlaybackPlayer(null, { resetProgress: false, notifyStop: false });

    var playModal = document.getElementById(publicPlaybackBridgeConfig.ids.playModal);
    var $ = getPublicRuntimeQuery();
    if (playModal && $ && $.fn && $.fn.closeModal) {
      $(playModal).closeModal({ out_duration: 80 });
    } else if (playModal) {
      playModal.style.display = 'none';
    }
    closePublicPlaybackPanelFallback(playModal);
    restorePublicContainerPageScroll();

    [40, 160, 500].forEach(function (delay) {
      window.setTimeout(function () {
        postPublicPlaybackStatus();
        postPublicPlaybackPanelStatus();
      }, delay);
    });
  }

  function pausePublicPlayback() {
    if (!hasPublicPlayback) {
      return;
    }

    publicPlaybackResumeAvailable = true;
    publicPlaybackSessionStarted = false;
    publicPlaybackPaused = true;
    publicPlaybackResumeIntentUntil = 0;
    publicPlaybackStatusLockUntil = 0;
    stopActivePublicPlaybackPlayer(null, { resetProgress: false, notifyStop: false });
    postPublicPlaybackStatusValue('idle');
    postPublicPlaybackPanelStatus();
  }

  function installPublicPlaybackBridge() {
    if (!hasPublicPlayback) {
      return;
    }

    document.documentElement.setAttribute(publicPlaybackBridgeConfig.attributes.publicPlayback, '1');
    localizePublicPlayback();
    installPublicPlaybackAudioNodeTracker();
    installPublicPlaybackSoundfontGuard();
    installPublicPlaybackStartHooks();
    installPublicPlaybackNoteSelectionObserver();
    installPublicPlaybackCountInOverride();
    installPublicPlaybackSinglePlayerGuard();
    installPublicPlaybackRefreshGuard();
    installPublicPlaybackLegacyTickGuard();
    installPublicPlaybackPageLifecycleCleanup();
    installPublicPlaybackStatusObserver();
    installPublicPlaybackPanelObserver();
    postPublicPlaybackStatus();
    postPublicPlaybackPanelStatus();
    postPublicPlaybackNoteSelectionStatus();
  }
`
}
