/**
 * Virtual MELSEC Q06UDEH <-> BRILS Cobot PLC I/O State Machine
 * Supports DI (PLC -> Robot) and DO (Robot -> PLC) + Auto-Handshake + Conveyor Sensor.
 */

export const DI_DEFS = [
  { pin: 0, plcAddr: 'Y20', name: 'Start Trigger', desc: '사이클 시작 지령' },
  { pin: 1, plcAddr: 'Y21', name: 'EMG Safe (B접점)', desc: 'ON=정상, OFF=비상정지' },
  { pin: 2, plcAddr: 'Y22', name: 'Recipe B 선택', desc: 'OFF=품종A, ON=품종B' },
  { pin: 3, plcAddr: 'Y23', name: 'Done Ack', desc: '완료 확인 핸드셰이크' },
  { pin: 4, plcAddr: 'Y24', name: 'Conveyor Sensor', desc: '컨베이어 포토센서 감지' }
];

export const DO_DEFS = [
  { pin: 0, plcAddr: 'X00', name: 'Robot Busy', desc: '로봇 작업 중' },
  { pin: 1, plcAddr: 'X01', name: 'Cycle Done', desc: '사이클 완료 보고' },
  { pin: 2, plcAddr: 'X02', name: 'Robot Alarm', desc: '이상/타임아웃 알람' },
  { pin: 3, plcAddr: 'X03', name: 'Conveyor Run', desc: '컨베이어 모터 구동' }
];

export class VirtualPlcIO {
  constructor() {
    this.di = [false, true, false, false, false]; // DI_1 (EMG b-contact) defaults true (safe)
    this.do = [false, false, false, false];
    this.autoHandshake = true;
    this.listeners = new Set();
    this._autoTimers = [];
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    for (const fn of this.listeners) fn(this.snapshot());
  }

  snapshot() {
    return {
      di: [...this.di],
      do: [...this.do],
      autoHandshake: this.autoHandshake
    };
  }

  getDI(pin) {
    return Boolean(this.di[pin]);
  }

  setDI(pin, val) {
    if (pin < 0 || pin >= this.di.length) return;
    this.di[pin] = Boolean(val);
    this.emit();
  }

  toggleDI(pin) {
    this.setDI(pin, !this.di[pin]);
  }

  getDO(pin) {
    return Boolean(this.do[pin]);
  }

  setDO(pin, val) {
    if (pin < 0 || pin >= this.do.length) return;
    const next = Boolean(val);
    this.do[pin] = next;

    // Auto-handshake helper: when robot raises DO_1 (Done), PLC automatically pulses DI_3 (Ack)
    if (this.autoHandshake && pin === 1 && next) {
      const t = setTimeout(() => {
        this.setDI(3, true);
      }, 450);
      this._autoTimers.push(t);
    }
    if (this.autoHandshake && pin === 1 && !next) {
      const t = setTimeout(() => {
        this.setDI(3, false);
      }, 250);
      this._autoTimers.push(t);
    }

    this.emit();
  }

  setAutoHandshake(enabled) {
    this.autoHandshake = Boolean(enabled);
    this.emit();
  }

  reset() {
    for (const t of this._autoTimers) clearTimeout(t);
    this._autoTimers = [];
    this.di = [false, true, false, false, false];
    this.do = [false, false, false, false];
    this.emit();
  }
}
