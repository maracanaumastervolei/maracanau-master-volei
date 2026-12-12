class AutoCarousel {
  constructor({ getItems, render, shouldHold = () => false, preload = () => {}, intervalMs = APP_CONFIG.carouselIntervalMs }) {
    this.getItems = getItems;
    this.renderSlide = render;
    this.shouldHold = shouldHold;
    this.preload = preload;
    this.intervalMs = intervalMs;
    this.index = 0;
    this.timerId = null;
  }

  get items() {
    return this.getItems() || [];
  }

  normalizeIndex() {
    const total = this.items.length;
    if (!total) {
      this.index = 0;
      return;
    }
    this.index = ((this.index % total) + total) % total;
  }

  render() {
    this.normalizeIndex();
    const items = this.items;
    this.renderSlide(items[this.index] || null, this.index, items);
    if (items.length > 1) this.preload(items[(this.index + 1) % items.length]);
  }

  goTo(index) {
    this.index = index;
    this.render();
    this.restart();
  }

  next() {
    this.goTo(this.index + 1);
  }

  prev() {
    this.goTo(this.index - 1);
  }

  tick() {
    if (document.hidden || this.items.length < 2) return;
    if (this.shouldHold(this.items[this.index])) return;
    this.index += 1;
    this.render();
  }

  restart() {
    this.stop();
    if (this.items.length > 1) this.timerId = window.setInterval(() => this.tick(), this.intervalMs);
  }

  stop() {
    if (this.timerId) window.clearInterval(this.timerId);
    this.timerId = null;
  }

  refresh() {
    this.render();
    this.restart();
  }
}
