(function (global) {
  'use strict';

  const DEFAULT_STATE = {
    selectedDevice: 'eocr',
    mccbTripped: false,
    elbTripped: false,
    smpsOn: true,
    plcSignalOn: true,
    eocrOverload: false,
    vfdFrequencyHz: 45,
    vfdOcTripped: false,
    triggerElapsed: 0
  };

  function createPanelState() {
    const state = Object.assign({}, DEFAULT_STATE);
    const listeners = [];

    function notify() {
      const snapshot = getSnapshot();
      for (let i = 0; i < listeners.length; i++) {
        listeners[i](snapshot);
      }
    }

    function computeDerived() {
      const powerLive = !state.mccbTripped;
      const smps24vLive = powerLive && state.smpsOn;
      const relayCoilOn = smps24vLive && state.plcSignalOn;
      const mcCoilOn = relayCoilOn && !state.eocrOverload;
      const motor1Running = powerLive && mcCoilOn;
      const motor2Running = powerLive && !state.vfdOcTripped && state.vfdFrequencyHz > 0;
      const outletSafeLive = powerLive && !state.elbTripped;
      return {
        powerLive,
        smps24vLive,
        relayCoilOn,
        mcCoilOn,
        motor1Running,
        motor2Running,
        outletSafeLive
      };
    }

    function isDeviceEventActive(id) {
      if (id === 'mccb') return state.mccbTripped;
      if (id === 'elb') return state.elbTripped;
      if (id === 'eocr') return state.eocrOverload;
      if (id === 'smps') return !state.smpsOn;
      if (id === 'relay') return !state.plcSignalOn;
      if (id === 'mc') return !state.plcSignalOn || state.eocrOverload || !state.smpsOn || state.mccbTripped;
      if (id === 'vfd') return state.vfdOcTripped;
      return false;
    }

    function getDeviceStatusBadge(id) {
      const d = computeDerived();
      if (id === 'mccb') {
        return state.mccbTripped
          ? { tone: 'alert', text: '트립 차단 (TRIP)', code: 'OFF · 0V' }
          : { tone: 'on', text: '주전원 통전 (ON)', code: '480V 3Φ' };
      }
      if (!d.powerLive) {
        return { tone: 'off', text: '메인 전원 차단됨', code: 'NO POWER' };
      }
      if (id === 'elb') {
        return state.elbTripped
          ? { tone: 'alert', text: '누전 차단 (0.03s)', code: 'Δ35mA' }
          : { tone: 'on', text: '정상 감시 (0mA)', code: 'SAFE' };
      }
      if (id === 'eocr') {
        return state.eocrOverload
          ? { tone: 'alert', text: '과부하 트립 (15.2A)', code: '95-96 OPEN' }
          : { tone: 'on', text: '정상 감시 (10.0A)', code: '95-96 CLOSE' };
      }
      if (id === 'smps') {
        return !state.smpsOn
          ? { tone: 'alert', text: 'DC 24V 출력 끊김', code: 'DC 0V' }
          : { tone: 'on', text: 'DC 24V 정상 출력', code: 'DC OK' };
      }
      if (id === 'relay') {
        if (!d.smps24vLive) return { tone: 'off', text: '24V 전원 없음', code: '0V' };
        return !state.plcSignalOn
          ? { tone: 'off', text: 'PLC 신호 OFF', code: 'NO OPEN' }
          : { tone: 'on', text: '전자석 흡착 (ON)', code: 'COIL ON' };
      }
      if (id === 'mc') {
        return !d.mcCoilOn
          ? { tone: 'off', text: '접점 개방 (핀 돌출)', code: 'MOTOR OFF' }
          : { tone: 'on', text: '3상 흡착 (핀 들어감)', code: 'MOTOR ON' };
      }
      if (id === 'vfd') {
        return state.vfdOcTripped
          ? { tone: 'alert', text: 'OC 과전류 트립', code: 'ALARM OC' }
          : { tone: 'on', text: '가변속 운전 중', code: state.vfdFrequencyHz + '.0 Hz' };
      }
      return { tone: 'off', text: '대기', code: 'IDLE' };
    }

    function getSnapshot() {
      return {
        state: Object.assign({}, state),
        derived: computeDerived(),
        isEventActive: isDeviceEventActive(state.selectedDevice),
        statusBadge: getDeviceStatusBadge(state.selectedDevice)
      };
    }

    function selectDevice(id) {
      if (!id || state.selectedDevice === id) return;
      state.selectedDevice = id;
      state.triggerElapsed = isDeviceEventActive(id) ? 2.0 : 0;
      notify();
    }

    function toggleDeviceEvent(id) {
      const target = id || state.selectedDevice;
      if (target === 'mccb') state.mccbTripped = !state.mccbTripped;
      else if (target === 'elb') state.elbTripped = !state.elbTripped;
      else if (target === 'eocr') state.eocrOverload = !state.eocrOverload;
      else if (target === 'smps') state.smpsOn = !state.smpsOn;
      else if (target === 'relay') state.plcSignalOn = !state.plcSignalOn;
      else if (target === 'mc') {
        if (isDeviceEventActive('mc')) {
          state.mccbTripped = false;
          state.smpsOn = true;
          state.plcSignalOn = true;
          state.eocrOverload = false;
        } else {
          state.plcSignalOn = false;
        }
      } else if (target === 'vfd') {
        state.vfdOcTripped = !state.vfdOcTripped;
      }
      state.triggerElapsed = 0;
      notify();
    }

    function applyFaultPreset(preset) {
      resetAll(true);
      if (!preset) {
        notify();
        return;
      }
      if (preset.selectedDevice) state.selectedDevice = preset.selectedDevice;
      if (typeof preset.mccbTripped === 'boolean') state.mccbTripped = preset.mccbTripped;
      if (typeof preset.elbTripped === 'boolean') state.elbTripped = preset.elbTripped;
      if (typeof preset.smpsOn === 'boolean') state.smpsOn = preset.smpsOn;
      if (typeof preset.plcSignalOn === 'boolean') state.plcSignalOn = preset.plcSignalOn;
      if (typeof preset.eocrOverload === 'boolean') state.eocrOverload = preset.eocrOverload;
      if (typeof preset.vfdOcTripped === 'boolean') state.vfdOcTripped = preset.vfdOcTripped;
      if (typeof preset.vfdFrequencyHz === 'number') state.vfdFrequencyHz = preset.vfdFrequencyHz;
      state.triggerElapsed = 0;
      notify();
    }

    function setVfdFrequency(hz) {
      const clamped = Math.max(15, Math.min(60, Math.round(Number(hz) || 45)));
      if (state.vfdFrequencyHz === clamped) return;
      state.vfdFrequencyHz = clamped;
      notify();
    }

    function resetAll(silent) {
      state.mccbTripped = false;
      state.elbTripped = false;
      state.smpsOn = true;
      state.plcSignalOn = true;
      state.eocrOverload = false;
      state.vfdFrequencyHz = 45;
      state.vfdOcTripped = false;
      state.triggerElapsed = 0;
      if (!silent) notify();
    }

    function tick(dt) {
      state.triggerElapsed += dt;
    }

    function subscribe(fn) {
      if (typeof fn === 'function') listeners.push(fn);
      return function unsubscribe() {
        const idx = listeners.indexOf(fn);
        if (idx !== -1) listeners.splice(idx, 1);
      };
    }

    return {
      raw: state,
      getSnapshot,
      computeDerived,
      isDeviceEventActive,
      getDeviceStatusBadge,
      selectDevice,
      toggleDeviceEvent,
      applyFaultPreset,
      setVfdFrequency,
      resetAll,
      tick,
      subscribe
    };
  }

  global.createPanelState = createPanelState;
})(window);
