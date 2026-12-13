// Keyboard and pointer input controller isolating UI clicks from fishing canvas actions.

export class InputController {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.holdingCast = false;
    this.leanDir = 0;
    this.keysDown = new Set();

    this.onKeyDown = this.handleKeyDown.bind(this);
    this.onKeyUp = this.handleKeyUp.bind(this);
    this.onPointerDown = this.handlePointerDown.bind(this);
    this.onPointerUp = this.handlePointerUp.bind(this);

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
  }

  handleKeyDown(ev) {
    if (ev.repeat && ev.code !== 'KeyA' && ev.code !== 'KeyD' && ev.code !== 'ArrowLeft' && ev.code !== 'ArrowRight') {
      if (ev.code === 'Space') ev.preventDefault();
      return;
    }

    this.keysDown.add(ev.code);
    this.updateLean();

    switch (ev.code) {
      case 'Space':
        ev.preventDefault();
        if (!this.holdingCast) {
          this.holdingCast = true;
          this.callbacks.onCastPress?.();
        }
        break;
      case 'Digit1':
        this.callbacks.onSpotSelect?.(0);
        break;
      case 'Digit2':
        this.callbacks.onSpotSelect?.(1);
        break;
      case 'Digit3':
        this.callbacks.onSpotSelect?.(2);
        break;
      case 'Digit4':
        this.callbacks.onSpotSelect?.(3);
        break;
      case 'KeyT':
        this.callbacks.onAdvanceTime?.();
        break;
      case 'KeyL':
        this.callbacks.onToggleLogbook?.('logbook');
        break;
      case 'KeyS':
        this.callbacks.onToggleLogbook?.('shop');
        break;
      case 'KeyM':
        this.callbacks.onToggleAudio?.();
        break;
      case 'KeyR':
        this.callbacks.onResetDay?.();
        break;
      case 'Escape':
        this.callbacks.onEscape?.();
        break;
      default:
        break;
    }
  }

  handleKeyUp(ev) {
    this.keysDown.delete(ev.code);
    this.updateLean();
    if (ev.code === 'Space' && this.holdingCast) {
      this.holdingCast = false;
      this.callbacks.onCastRelease?.();
    }
  }

  handlePointerDown(ev) {
    if (ev.button !== 0) return;
    if (ev.target !== this.canvas) return;
    if (!this.holdingCast) {
      this.holdingCast = true;
      this.callbacks.onCastPress?.();
    }
  }

  handlePointerUp() {
    if (this.holdingCast) {
      this.holdingCast = false;
      this.callbacks.onCastRelease?.();
    }
  }

  updateLean() {
    const left = this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft');
    const right = this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight');
    this.leanDir = (right ? 1 : 0) - (left ? 1 : 0);
  }

  releaseAll() {
    this.holdingCast = false;
    this.keysDown.clear();
    this.leanDir = 0;
  }

  destroy() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
  }
}
