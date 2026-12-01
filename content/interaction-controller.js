(() => {
  'use strict';

  const DRAG_THRESHOLD_PX = 5;

  class InteractionController {
    constructor(renderer, animationController, onPositionChange, behaviorScheduler = null) {
      this.renderer = renderer;
      this.animationController = animationController;
      this.onPositionChange = onPositionChange;
      this.behaviorScheduler = behaviorScheduler;

      this.isPointerDown = false;
      this.isDragging = false;
      this.startClientX = 0;
      this.startClientY = 0;
      this.startPetX = 0;
      this.startPetY = 0;
      this.activePointerId = null;

      this.handlePointerDown = this.handlePointerDown.bind(this);
      this.handlePointerMove = this.handlePointerMove.bind(this);
      this.handlePointerUp = this.handlePointerUp.bind(this);
      this.handleSelectStart = this.handleSelectStart.bind(this);
      this.handleResize = this.handleResize.bind(this);
    }

    attach() {
      const el = this.renderer.getPetElement();
      if (!el) {
        return;
      }
      el.addEventListener('pointerdown', this.handlePointerDown);
      window.addEventListener('resize', this.handleResize);
    }

    detach() {
      const el = this.renderer.getPetElement();
      if (el) {
        el.removeEventListener('pointerdown', this.handlePointerDown);
      }
      this.cleanupDragListeners();
      window.removeEventListener('resize', this.handleResize);
    }

    cleanupDragListeners() {
      window.removeEventListener('pointermove', this.handlePointerMove);
      window.removeEventListener('pointerup', this.handlePointerUp);
      window.removeEventListener('pointercancel', this.handlePointerUp);
      document.removeEventListener('selectstart', this.handleSelectStart);
    }

    handleSelectStart(e) {
      e.preventDefault();
    }

    handlePointerDown(e) {
      if (e.button !== 0) {
        return;
      }
      e.preventDefault();

      const el = this.renderer.getPetElement();
      if (!el) {
        return;
      }

      const currentPos = this.renderer.getPosition();
      this.isPointerDown = true;
      this.isDragging = false;
      this.activePointerId = e.pointerId;
      this.startClientX = e.clientX;
      this.startClientY = e.clientY;
      this.startPetX = currentPos.x;
      this.startPetY = currentPos.y;

      if (el.setPointerCapture) {
        try {
          el.setPointerCapture(e.pointerId);
        } catch (_) {
          // Ignore if pointer capture is unavailable
        }
      }

      window.addEventListener('pointermove', this.handlePointerMove);
      window.addEventListener('pointerup', this.handlePointerUp);
      window.addEventListener('pointercancel', this.handlePointerUp);
      document.addEventListener('selectstart', this.handleSelectStart);
    }

    handlePointerMove(e) {
      if (!this.isPointerDown || e.pointerId !== this.activePointerId) {
        return;
      }

      const dx = e.clientX - this.startClientX;
      const dy = e.clientY - this.startClientY;

      if (!this.isDragging && Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
        this.isDragging = true;
        const el = this.renderer.getPetElement();
        if (el) {
          el.classList.add('is-dragging');
        }
        if (this.behaviorScheduler && typeof this.behaviorScheduler.onDragStart === 'function') {
          this.behaviorScheduler.onDragStart();
        }
      }

      if (this.isDragging) {
        e.preventDefault();
        this.renderer.setPosition({
          x: this.startPetX + dx,
          y: this.startPetY + dy
        });
      }
    }

    handlePointerUp(e) {
      if (!this.isPointerDown || e.pointerId !== this.activePointerId) {
        return;
      }

      const el = this.renderer.getPetElement();
      if (el) {
        el.classList.remove('is-dragging');
        if (el.releasePointerCapture) {
          try {
            el.releasePointerCapture(e.pointerId);
          } catch (_) {
            // Ignore
          }
        }
      }

      this.cleanupDragListeners();

      if (this.isDragging) {
        if (this.behaviorScheduler && typeof this.behaviorScheduler.onDragEnd === 'function') {
          this.behaviorScheduler.onDragEnd();
        }
        const finalPos = this.renderer.getPosition();
        if (typeof this.onPositionChange === 'function') {
          this.onPositionChange(finalPos);
        }
      } else {
        if (this.behaviorScheduler && typeof this.behaviorScheduler.onUserInteract === 'function') {
          this.behaviorScheduler.onUserInteract();
        }
        this.animationController.triggerInteract();
      }

      this.isPointerDown = false;
      this.isDragging = false;
      this.activePointerId = null;
    }

    handleResize() {
      const current = this.renderer.getPosition();
      this.renderer.setPosition(current);
    }
  }

  globalThis.ChromeKittyInteractionController = InteractionController;
})();
