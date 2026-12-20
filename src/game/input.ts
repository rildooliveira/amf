import { GAMEPAD_CONFIG, InputMode } from './config';

export interface InputState {
  moveX: number;
  moveY: number;
  rawStickX: number;
  rawStickY: number;
  isSprinting: boolean;
  radialHeld: boolean;
  fishingHold: boolean;
  useItemHeld: boolean;
  activeMode: InputMode;
  isGamepadConnected: boolean;
  justPressed: {
    confirm: boolean;
    cancel: boolean;
    start: boolean;
    toggleLanguage: boolean;
    toggleSafeArea: boolean;
    menuUp: boolean;
    menuDown: boolean;
    menuLeft: boolean;
    menuRight: boolean;
    // Stage 02: Farming & Actions
    useItem: boolean;
    harvestOrInteract: boolean;
    simulateNextDay: boolean;
    hotbarPrev: boolean;
    hotbarNext: boolean;
    selectSlotIndex: number | null;
    // Stage 04: Livro-Caixa (Ledger Book), Eat Crop, Radial Wheel release
    toggleLedger: boolean;
    toggleWorldMap: boolean;
    toggleCalendar: boolean;
    eatItem: boolean;
    tabPrev: boolean;
    tabNext: boolean;
    radialReleased: boolean;
    // Stage 08A/08B: Debug shortcuts ([F2] +200 Affinity, [F3] +Skill XP)
    debugAddAffinity: boolean;
    debugAddSkillXp: boolean;
    dismountHorse: boolean;
    uprootCrop: boolean;
    toggleBuilderMode: boolean;
  };
}

interface PrevGamepadButtons {
  a: boolean;
  b: boolean;
  x: boolean;
  y: boolean;
  lb: boolean;
  rb: boolean;
  lt: boolean;
  view: boolean;
  menu: boolean;
  dpadUp: boolean;
  dpadDown: boolean;
  dpadLeft: boolean;
  dpadRight: boolean;
}

export class InputManager {
  private keysDown = new Set<string>();
  private prevRadialHeld = false;

  private queuedActions = {
    confirm: false,
    cancel: false,
    start: false,
    toggleLanguage: false,
    toggleSafeArea: false,
    menuUp: false,
    menuDown: false,
    menuLeft: false,
    menuRight: false,
    useItem: false,
    harvestOrInteract: false,
    simulateNextDay: false,
    hotbarPrev: false,
    hotbarNext: false,
    selectSlotIndex: null as number | null,
    toggleLedger: false,
    toggleWorldMap: false,
    toggleCalendar: false,
    eatItem: false,
    tabPrev: false,
    tabNext: false,
    debugAddAffinity: false,
    debugAddSkillXp: false,
    dismountHorse: false,
    uprootCrop: false,
    toggleBuilderMode: false,
  };

  private prevGamepad: PrevGamepadButtons = {
    a: false,
    b: false,
    x: false,
    y: false,
    lb: false,
    rb: false,
    lt: false,
    view: false,
    menu: false,
    dpadUp: false,
    dpadDown: false,
    dpadLeft: false,
    dpadRight: false,
  };

  private stickRepeatTimer = 0;
  private lastStickDir: 'none' | 'up' | 'down' | 'left' | 'right' = 'none';

  private activeMode: InputMode = 'keyboard';
  private isGamepadConnected = false;

  public state: InputState = {
    moveX: 0,
    moveY: 0,
    rawStickX: 0,
    rawStickY: 0,
    isSprinting: false,
    radialHeld: false,
    fishingHold: false,
    useItemHeld: false,
    activeMode: 'keyboard',
    isGamepadConnected: false,
    justPressed: {
      confirm: false,
      cancel: false,
      start: false,
      toggleLanguage: false,
      toggleSafeArea: false,
      menuUp: false,
      menuDown: false,
      menuLeft: false,
      menuRight: false,
      useItem: false,
      harvestOrInteract: false,
      simulateNextDay: false,
      hotbarPrev: false,
      hotbarNext: false,
      selectSlotIndex: null,
      toggleLedger: false,
      toggleWorldMap: false,
      toggleCalendar: false,
      eatItem: false,
      tabPrev: false,
      tabNext: false,
      radialReleased: false,
      debugAddAffinity: false,
      debugAddSkillXp: false,
      dismountHorse: false,
      uprootCrop: false,
      toggleBuilderMode: false,
    },
  };

  constructor() {
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handleWheel = this.handleWheel.bind(this);
    this.handleWindowBlur = this.handleWindowBlur.bind(this);
    this.handleGamepadConnected = this.handleGamepadConnected.bind(this);
    this.handleGamepadDisconnected = this.handleGamepadDisconnected.bind(this);

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('wheel', this.handleWheel, { passive: true });
    window.addEventListener('blur', this.handleWindowBlur);
    window.addEventListener('gamepadconnected', this.handleGamepadConnected);
    window.addEventListener('gamepaddisconnected', this.handleGamepadDisconnected);

    this.detectInitialGamepad();
  }

  private detectInitialGamepad(): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (pad && pad.connected) {
        this.isGamepadConnected = true;
        this.activeMode = 'gamepad';
        break;
      }
    }
  }

  private handleGamepadConnected(): void {
    this.isGamepadConnected = true;
    this.activeMode = 'gamepad';
  }

  private handleGamepadDisconnected(): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const stillConnected = Array.from(pads).some((p) => p && p.connected);
    this.isGamepadConnected = stillConnected;
    if (!stillConnected) {
      this.activeMode = 'keyboard';
    }
  }

  private handleWindowBlur(): void {
    this.keysDown.clear();
  }

  private handleWheel(e: WheelEvent): void {
    if (Math.abs(e.deltaY) < 2) return;
    this.activeMode = 'keyboard';
    if (e.deltaY > 0) {
      this.queuedActions.hotbarNext = true;
    } else {
      this.queuedActions.hotbarPrev = true;
    }
  }

  private handleKeyDown(e: KeyboardEvent): void {
    const code = e.code;

    // Allow native PC keyboard typing inside text inputs (e.g., Character Creator Name field)
    const activeEl = document.activeElement;
    if (activeEl instanceof HTMLInputElement || activeEl instanceof HTMLTextAreaElement) {
      if (code === 'Escape' || code === 'Enter') {
        e.preventDefault();
        activeEl.blur();
      }
      return;
    }

    // Prevent browser default behavior on game keys (F1 help, Tab focus, Space/Arrow scroll)
    if (
      code === 'F1' ||
      code === 'F2' ||
      code === 'F3' ||
      code === 'Tab' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Space'
    ) {
      e.preventDefault();
    }

    const wasDown = this.keysDown.has(code);
    this.keysDown.add(code);
    this.activeMode = 'keyboard';

    if (wasDown) return;

    if (code === 'F1') {
      this.queuedActions.toggleSafeArea = true;
    } else if (code === 'F2') {
      this.queuedActions.debugAddAffinity = true;
    } else if (code === 'F3') {
      this.queuedActions.debugAddSkillXp = true;
    } else if (code === 'KeyL') {
      this.queuedActions.toggleLanguage = true;
    } else if (code === 'Enter') {
      this.queuedActions.confirm = true;
    } else if (code === 'Space') {
      this.queuedActions.confirm = true;
      this.queuedActions.useItem = true;
    } else if (code === 'KeyE') {
      this.queuedActions.harvestOrInteract = true;
      this.queuedActions.tabNext = true;
    } else if (code === 'KeyQ') {
      this.queuedActions.tabPrev = true;
    } else if (code === 'KeyT') {
      this.queuedActions.simulateNextDay = true;
    } else if (code === 'KeyI' || code === 'Tab') {
      this.queuedActions.toggleLedger = true;
    } else if (code === 'KeyM') {
      this.queuedActions.toggleWorldMap = true;
    } else if (code === 'KeyC') {
      this.queuedActions.toggleCalendar = true;
    } else if (code === 'KeyX') {
      this.queuedActions.useItem = true;
      this.queuedActions.eatItem = true;
    } else if (code === 'KeyF') {
      this.queuedActions.dismountHorse = true;
    } else if (code === 'KeyR') {
      this.queuedActions.uprootCrop = true;
    } else if (code === 'KeyB') {
      this.queuedActions.toggleBuilderMode = true;
    } else if (code === 'Escape') {
      this.queuedActions.cancel = true;
    } else if (code === 'Digit1' || code === 'Numpad1') {
      this.queuedActions.selectSlotIndex = 0;
    } else if (code === 'Digit2' || code === 'Numpad2') {
      this.queuedActions.selectSlotIndex = 1;
    } else if (code === 'Digit3' || code === 'Numpad3') {
      this.queuedActions.selectSlotIndex = 2;
    } else if (code === 'Digit4' || code === 'Numpad4') {
      this.queuedActions.selectSlotIndex = 3;
    } else if (code === 'Digit5' || code === 'Numpad5') {
      this.queuedActions.selectSlotIndex = 4;
    } else if (code === 'Digit6' || code === 'Numpad6') {
      this.queuedActions.selectSlotIndex = 5;
    } else if (code === 'Digit0' || code === 'Numpad0' || code === 'Backquote') {
      this.queuedActions.selectSlotIndex = -1;
    } else if (code === 'ArrowUp' || code === 'KeyW') {
      this.queuedActions.menuUp = true;
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      this.queuedActions.menuDown = true;
    } else if (code === 'ArrowLeft' || code === 'KeyA') {
      this.queuedActions.menuLeft = true;
    } else if (code === 'ArrowRight' || code === 'KeyD') {
      this.queuedActions.menuRight = true;
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.keysDown.delete(e.code);
  }

  private getActiveGamepad(): Gamepad | null {
    if (!navigator.getGamepads) return null;
    const pads = navigator.getGamepads();
    for (const pad of pads) {
      if (pad && pad.connected) {
        return pad;
      }
    }
    return null;
  }

  private isButtonPressed(pad: Gamepad, index: number, threshold = 0.5): boolean {
    const btn = pad.buttons[index];
    if (!btn) return false;
    return btn.pressed || btn.value >= threshold;
  }

  public update(dt: number): InputState {
    // Reset frame edge-triggered actions and consume queued keyboard/wheel events
    const jp = this.state.justPressed;
    jp.confirm = this.queuedActions.confirm;
    jp.cancel = this.queuedActions.cancel;
    jp.start = this.queuedActions.start;
    jp.toggleLanguage = this.queuedActions.toggleLanguage;
    jp.toggleSafeArea = this.queuedActions.toggleSafeArea;
    jp.menuUp = this.queuedActions.menuUp;
    jp.menuDown = this.queuedActions.menuDown;
    jp.menuLeft = this.queuedActions.menuLeft;
    jp.menuRight = this.queuedActions.menuRight;
    jp.useItem = this.queuedActions.useItem;
    jp.harvestOrInteract = this.queuedActions.harvestOrInteract;
    jp.simulateNextDay = this.queuedActions.simulateNextDay;
    jp.hotbarPrev = this.queuedActions.hotbarPrev;
    jp.hotbarNext = this.queuedActions.hotbarNext;
    jp.selectSlotIndex = this.queuedActions.selectSlotIndex;
    jp.toggleLedger = this.queuedActions.toggleLedger;
    jp.toggleWorldMap = this.queuedActions.toggleWorldMap;
    jp.toggleCalendar = this.queuedActions.toggleCalendar;
    jp.eatItem = this.queuedActions.eatItem;
    jp.tabPrev = this.queuedActions.tabPrev;
    jp.tabNext = this.queuedActions.tabNext;
    jp.radialReleased = false;
    jp.debugAddAffinity = this.queuedActions.debugAddAffinity;
    jp.debugAddSkillXp = this.queuedActions.debugAddSkillXp;
    jp.dismountHorse = this.queuedActions.dismountHorse;
    jp.uprootCrop = this.queuedActions.uprootCrop;
    jp.toggleBuilderMode = this.queuedActions.toggleBuilderMode;

    this.queuedActions.confirm = false;
    this.queuedActions.cancel = false;
    this.queuedActions.start = false;
    this.queuedActions.toggleLanguage = false;
    this.queuedActions.toggleSafeArea = false;
    this.queuedActions.menuUp = false;
    this.queuedActions.menuDown = false;
    this.queuedActions.menuLeft = false;
    this.queuedActions.menuRight = false;
    this.queuedActions.useItem = false;
    this.queuedActions.harvestOrInteract = false;
    this.queuedActions.simulateNextDay = false;
    this.queuedActions.hotbarPrev = false;
    this.queuedActions.hotbarNext = false;
    this.queuedActions.selectSlotIndex = null;
    this.queuedActions.toggleLedger = false;
    this.queuedActions.toggleWorldMap = false;
    this.queuedActions.toggleCalendar = false;
    this.queuedActions.eatItem = false;
    this.queuedActions.tabPrev = false;
    this.queuedActions.tabNext = false;
    this.queuedActions.debugAddAffinity = false;
    this.queuedActions.debugAddSkillXp = false;
    this.queuedActions.dismountHorse = false;
    this.queuedActions.uprootCrop = false;
    this.queuedActions.toggleBuilderMode = false;

    // 1. Keyboard directional movement & held keys
    let kbX = 0;
    let kbY = 0;
    if (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft')) kbX -= 1;
    if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight')) kbX += 1;
    if (this.keysDown.has('KeyW') || this.keysDown.has('ArrowUp')) kbY -= 1;
    if (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown')) kbY += 1;

    if (kbX !== 0 && kbY !== 0) {
      const inv = 1 / Math.SQRT2;
      kbX *= inv;
      kbY *= inv;
    }

    const kbSprint = this.keysDown.has('ShiftLeft') || this.keysDown.has('ShiftRight');
    const kbRadialHeld = this.keysDown.has('KeyQ');
    const kbFishingHold = this.keysDown.has('Space');
    const kbUseItemHeld = this.keysDown.has('Space') || this.keysDown.has('KeyX');

    // 2. Gamepad (Xbox standard layout) polling
    const pad = this.getActiveGamepad();
    this.isGamepadConnected = pad !== null;

    let gpX = 0;
    let gpY = 0;
    let rawStickX = 0;
    let rawStickY = 0;
    let gpSprint = false;
    let gpRadialHeld = false;
    let gpFishingHold = false;
    let gpUseItemHeld = false;

    if (pad) {
      const B = GAMEPAD_CONFIG.BUTTONS;
      const deadzone = GAMEPAD_CONFIG.STICK_DEADZONE;

      // Left analog stick with radial deadzone and smooth rescaling
      rawStickX = pad.axes[0] ?? 0;
      rawStickY = pad.axes[1] ?? 0;
      const rawMag = Math.hypot(rawStickX, rawStickY);

      if (rawMag > deadzone) {
        const scaledMag = Math.min(1, (rawMag - deadzone) / (1 - deadzone));
        gpX = (rawStickX / rawMag) * scaledMag;
        gpY = (rawStickY / rawMag) * scaledMag;
        this.activeMode = 'gamepad';
      }

      // D-Pad 8-directional movement (overrides stick when pressed)
      const dUp = this.isButtonPressed(pad, B.DPAD_UP);
      const dDown = this.isButtonPressed(pad, B.DPAD_DOWN);
      const dLeft = this.isButtonPressed(pad, B.DPAD_LEFT);
      const dRight = this.isButtonPressed(pad, B.DPAD_RIGHT);

      let dpadX = 0;
      let dpadY = 0;
      if (dLeft) dpadX -= 1;
      if (dRight) dpadX += 1;
      if (dUp) dpadY -= 1;
      if (dDown) dpadY += 1;

      if (dpadX !== 0 || dpadY !== 0) {
        if (dpadX !== 0 && dpadY !== 0) {
          const inv = 1 / Math.SQRT2;
          dpadX *= inv;
          dpadY *= inv;
        }
        gpX = dpadX;
        gpY = dpadY;
        this.activeMode = 'gamepad';
      }

      // Left Trigger (LT) held for Radial Tool Wheel
      const ltBtn = pad.buttons[B.LT];
      if (ltBtn && (ltBtn.pressed || ltBtn.value > GAMEPAD_CONFIG.TRIGGER_THRESHOLD)) {
        gpRadialHeld = true;
        this.activeMode = 'gamepad';
      }

      // Right Trigger (RT) for Sprint
      const rtBtn = pad.buttons[B.RT];
      if (rtBtn && (rtBtn.pressed || rtBtn.value > GAMEPAD_CONFIG.TRIGGER_THRESHOLD)) {
        gpSprint = true;
        this.activeMode = 'gamepad';
      }

      // Edge-triggered Xbox buttons
      const aPressed = this.isButtonPressed(pad, B.A);
      const bPressed = this.isButtonPressed(pad, B.B);
      const xPressed = this.isButtonPressed(pad, B.X);
      const yPressed = this.isButtonPressed(pad, B.Y);
      const lbPressed = this.isButtonPressed(pad, B.LB);
      const rbPressed = this.isButtonPressed(pad, B.RB);
      const viewPressed = this.isButtonPressed(pad, B.VIEW);
      const menuPressed = this.isButtonPressed(pad, B.MENU);

      gpFishingHold = aPressed;
      gpUseItemHeld = xPressed;
      if (aPressed && !this.prevGamepad.a) {
        jp.confirm = true;
        jp.harvestOrInteract = true;
        this.activeMode = 'gamepad';
      }
      if (bPressed && !this.prevGamepad.b) {
        jp.cancel = true;
        this.activeMode = 'gamepad';
      }
      if (xPressed && !this.prevGamepad.x) {
        jp.useItem = true;
        jp.eatItem = true;
        this.activeMode = 'gamepad';
      }
      if (yPressed && !this.prevGamepad.y) {
        jp.toggleLedger = true;
        this.activeMode = 'gamepad';
      }
      if (lbPressed && !this.prevGamepad.lb) {
        jp.hotbarPrev = true;
        jp.tabPrev = true;
        this.activeMode = 'gamepad';
      }
      if (rbPressed && !this.prevGamepad.rb) {
        jp.hotbarNext = true;
        jp.tabNext = true;
        this.activeMode = 'gamepad';
      }
      if (viewPressed && !this.prevGamepad.view) {
        jp.toggleWorldMap = true;
        jp.toggleLanguage = true;
        this.activeMode = 'gamepad';
      }
      if (menuPressed && !this.prevGamepad.menu) {
        jp.start = true;
        this.activeMode = 'gamepad';
      }

      // D-Pad menu edges
      if (dUp && !this.prevGamepad.dpadUp) jp.menuUp = true;
      if (dDown && !this.prevGamepad.dpadDown) jp.menuDown = true;
      if (dLeft && !this.prevGamepad.dpadLeft) jp.menuLeft = true;
      if (dRight && !this.prevGamepad.dpadRight) jp.menuRight = true;

      // Left stick discrete menu navigation with repeat delay
      const thresh = GAMEPAD_CONFIG.MENU_AXIS_THRESHOLD;
      let stickDir: 'none' | 'up' | 'down' | 'left' | 'right' = 'none';
      if (Math.abs(rawStickX) > Math.abs(rawStickY)) {
        if (rawStickX < -thresh) stickDir = 'left';
        else if (rawStickX > thresh) stickDir = 'right';
      } else {
        if (rawStickY < -thresh) stickDir = 'up';
        else if (rawStickY > thresh) stickDir = 'down';
      }

      if (stickDir === 'none') {
        this.lastStickDir = 'none';
        this.stickRepeatTimer = 0;
      } else if (stickDir !== this.lastStickDir) {
        this.lastStickDir = stickDir;
        this.stickRepeatTimer = GAMEPAD_CONFIG.MENU_REPEAT_DELAY;
        if (stickDir === 'up') jp.menuUp = true;
        if (stickDir === 'down') jp.menuDown = true;
        if (stickDir === 'left') jp.menuLeft = true;
        if (stickDir === 'right') jp.menuRight = true;
      } else {
        this.stickRepeatTimer -= dt;
        if (this.stickRepeatTimer <= 0) {
          this.stickRepeatTimer = GAMEPAD_CONFIG.MENU_REPEAT_DELAY;
          if (stickDir === 'up') jp.menuUp = true;
          if (stickDir === 'down') jp.menuDown = true;
          if (stickDir === 'left') jp.menuLeft = true;
          if (stickDir === 'right') jp.menuRight = true;
        }
      }

      this.prevGamepad = {
        a: aPressed,
        b: bPressed,
        x: xPressed,
        y: yPressed,
        lb: lbPressed,
        rb: rbPressed,
        lt: gpRadialHeld,
        view: viewPressed,
        menu: menuPressed,
        dpadUp: dUp,
        dpadDown: dDown,
        dpadLeft: dLeft,
        dpadRight: dRight,
      };
    } else {
      this.prevGamepad = {
        a: false,
        b: false,
        x: false,
        y: false,
        lb: false,
        rb: false,
        lt: false,
        view: false,
        menu: false,
        dpadUp: false,
        dpadDown: false,
        dpadLeft: false,
        dpadRight: false,
      };
      this.lastStickDir = 'none';
      this.stickRepeatTimer = 0;
    }

    const radialHeld = kbRadialHeld || gpRadialHeld;
    if (this.prevRadialHeld && !radialHeld) {
      jp.radialReleased = true;
    }
    this.prevRadialHeld = radialHeld;

    // Merge movement smoothly
    let moveX = Math.abs(gpX) > 0.01 ? gpX : kbX;
    let moveY = Math.abs(gpY) > 0.01 ? gpY : kbY;

    const mag = Math.hypot(moveX, moveY);
    if (mag > 1) {
      moveX /= mag;
      moveY /= mag;
    }

    this.state.moveX = moveX;
    this.state.moveY = moveY;
    this.state.rawStickX = rawStickX;
    this.state.rawStickY = rawStickY;
    this.state.isSprinting = kbSprint || gpSprint;
    this.state.radialHeld = radialHeld;
    this.state.fishingHold = kbFishingHold || gpFishingHold;
    this.state.useItemHeld = kbUseItemHeld || gpUseItemHeld;
    this.state.activeMode = this.activeMode;
    this.state.isGamepadConnected = this.isGamepadConnected;

    return this.state;
  }

  public destroy(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('wheel', this.handleWheel);
    window.removeEventListener('blur', this.handleWindowBlur);
    window.removeEventListener('gamepadconnected', this.handleGamepadConnected);
    window.removeEventListener('gamepaddisconnected', this.handleGamepadDisconnected);
  }
}
