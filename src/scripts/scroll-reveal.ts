// ========================================
// SCROLL REVEAL CONTROLLER
// IntersectionObserver-based scroll animations
// ========================================

interface ScrollRevealOptions {
  threshold?: number
  rootMargin?: string
  once?: boolean
}

const DEFAULT_OPTIONS: ScrollRevealOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px',
  once: true,
}

class ScrollRevealController {
  private observer: IntersectionObserver | null = null
  private options: ScrollRevealOptions

  constructor(options: ScrollRevealOptions = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options }
    this.init()
  }

  private init(): void {
    // Check for reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.showAllElements()
      return
    }

    // Create IntersectionObserver
    this.observer = new IntersectionObserver(
      (entries) => this.handleIntersection(entries),
      {
        threshold: this.options.threshold,
        rootMargin: this.options.rootMargin,
      }
    )

    // Observe all reveal elements
    this.observeElements()
  }

  private handleIntersection(entries: IntersectionObserverEntry[]): void {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const element = entry.target as HTMLElement
        element.setAttribute('data-revealed', 'true')

        // Unobserve if once is true
        if (this.options.once && this.observer) {
          this.observer.unobserve(element)
        }
      } else if (!this.options.once) {
        const element = entry.target as HTMLElement
        element.setAttribute('data-revealed', 'false')
      }
    })
  }

  private observeElements(): void {
    if (!this.observer) return

    // Select all elements with reveal classes
    const revealSelectors = [
      '[class*="reveal-"]',
      '[data-reveal]',
    ].join(', ')

    const elements = document.querySelectorAll(revealSelectors)

    elements.forEach((element) => {
      // Skip if already revealed or if it's a child of a stagger parent
      if (element.getAttribute('data-revealed') === 'true') return
      if (element.closest('.reveal-stagger, .reveal-stagger-fast') &&
          !element.classList.contains('reveal-stagger') &&
          !element.classList.contains('reveal-stagger-fast')) {
        return
      }

      // Initialize as not revealed
      element.setAttribute('data-revealed', 'false')
      this.observer!.observe(element)
    })
  }

  private showAllElements(): void {
    const elements = document.querySelectorAll('[class*="reveal-"], [data-reveal]')
    elements.forEach((element) => {
      element.setAttribute('data-revealed', 'true')
    })
  }

  // Public method to observe new elements (e.g., after dynamic content load)
  public refresh(): void {
    this.observeElements()
  }

  // Cleanup
  public destroy(): void {
    if (this.observer) {
      this.observer.disconnect()
      this.observer = null
    }
  }
}

// Initialize scroll reveal
function initScrollReveal(): void {
  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      new ScrollRevealController()
    })
  } else {
    new ScrollRevealController()
  }
}

// Auto-initialize
initScrollReveal()

// Export for manual use
export { ScrollRevealController, initScrollReveal }
