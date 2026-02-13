/* ==================================================
   script.js - English School (onepage) — LIMPO
   - Header scrolled (fundo branco + bordas)
   - Chat modal (abrir/fechar + overlay + ESC)
   - Form do chat envia para WhatsApp
   - Stats count animation (faixa institucional)
   - Metodologia parallax (CSS vars)
   - Cursos: reveal + shine + tilt + parallax
   - Depoimentos slider + autoplay
   - Depoimentos: contador animado (.tst__statNum)
================================================== */

"use strict";

(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const onReady = (fn) => {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn, { once: true });
    } else {
      fn();
    }
  };

  onReady(() => {
    /* ==================================================
       1) HEADER "SCROLLED"
    ================================================== */
    (() => {
      const header = $(".site-header");
      if (!header) return;

      const onScroll = () => {
        const y = window.scrollY || document.documentElement.scrollTop || 0;
        header.classList.toggle("scrolled", y > 10);
      };

      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    })();

    /* ==================================================
       2) CHAT MODAL — ÚNICO CONTROLADOR (definitivo)
    ================================================== */
    (() => {
      const modal = $("#chatModal");
      if (!modal) return;

      const form = $("#chatForm");
      const openBtnSelector = "[data-open-chat], .float-btn--chat";
      const closeSelector = '[data-close="true"]';

      // ATUALIZE AQUI (mesmo número do seu HTML)
      const WHATSAPP_BASE = "https://wa.me/5551992932891";

      const buildWhatsAppUrl = (text) => {
        const msg = encodeURIComponent(text);
        return `${WHATSAPP_BASE}?text=${msg}`;
      };

      const open = () => {
        modal.hidden = false;
        modal.setAttribute("aria-hidden", "false");
        document.documentElement.classList.add("modal-open");
        document.body.classList.add("modal-open");

        // animação do overlay/painel (CSS usa .is-open)
        requestAnimationFrame(() => modal.classList.add("is-open"));

        const first = $("input, textarea, button, [tabindex]:not([tabindex='-1'])", modal);
        first?.focus?.();
      };

      const close = () => {
        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");
        document.documentElement.classList.remove("modal-open");
        document.body.classList.remove("modal-open");

        // bate com suas transitions (~.25s)
        window.setTimeout(() => {
          modal.hidden = true;
        }, 260);
      };

      const isOpen = () => !modal.hidden;

      // ABRIR (delegação — pega clique no button e no img)
      document.addEventListener("click", (e) => {
        const btn = e.target.closest(openBtnSelector);
        if (!btn) return;
        e.preventDefault();
        open();
      });

      // FECHAR (overlay / botão X / elementos data-close)
      modal.addEventListener("click", (e) => {
        const t = e.target;

        if (t?.classList?.contains("chat-modal__overlay")) return close();
        if (t?.closest?.(closeSelector)) return close();
      });

      // ESC fecha
      window.addEventListener(
        "keydown",
        (e) => {
          if (e.key !== "Escape") return;
          if (!isOpen()) return;
          e.preventDefault();
          close();
        },
        true
      );

      // SUBMIT -> WhatsApp
      if (form) {
        form.addEventListener("submit", (e) => {
          e.preventDefault();

          const fd = new FormData(form);
          const name = String(fd.get("name") || "").trim();
          const message = String(fd.get("message") || "").trim();
          if (!name || !message) return;

          const text =
            `Olá! Meu nome é ${name}.\n` +
            `Vim pelo site da English School (Palhoça - Bela Vista) e gostaria de falar no chat:\n\n` +
            `${message}`;

          window.open(buildWhatsAppUrl(text), "_blank", "noopener,noreferrer");
          form.reset();
          close();
        });
      }
    })();

    /* ==================================================
       3) STATS COUNT (faixa institucional .stats)
    ================================================== */
    (() => {
      const section = $(".stats");
      const numbers = $$(".stat-number");
      if (!section || numbers.length === 0) return;

      let hasAnimated = false;

      const formatCompact = (value, suffix) => {
        // seu HTML usa data-suffix="k" com data-target="20000"
        if (suffix === "k") return `${Math.round(value / 1000)}`;
        return `${Math.round(value)}`;
      };

      const animateNumber = (el, duration = 1200) => {
        const target = Number(el.dataset.target || 0);
        const prefix = el.dataset.prefix || "";
        const suffix = el.dataset.suffix || "";

        const startTime = performance.now();

        const tick = (now) => {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic

          const current = target * eased;
          el.textContent = `${prefix}${formatCompact(current, suffix)}${suffix}`;

          if (progress < 1) requestAnimationFrame(tick);
          else el.textContent = `${prefix}${formatCompact(target, suffix)}${suffix}`;
        };

        requestAnimationFrame(tick);
      };

      const run = () => numbers.forEach((el) => animateNumber(el));

      const io = new IntersectionObserver(
        (entries) => {
          if (hasAnimated) return;
          if (entries.some((e) => e.isIntersecting)) {
            hasAnimated = true;
            run();
            io.disconnect();
          }
        },
        { threshold: 0.35 }
      );

      io.observe(section);
    })();

    /* ==================================================
       4) METODOLOGIA — parallax vars (--rx/--ry)
    ================================================== */
    (() => {
      const el = $("#metodoVisual");
      if (!el) return;

      const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

      el.addEventListener(
        "mousemove",
        (e) => {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          const y = (e.clientY - r.top) / r.height;

          const ry = clamp((x - 0.5) * 2, -1, 1);
          const rx = clamp((y - 0.5) * 2, -1, 1);

          el.style.setProperty("--ry", ry);
          el.style.setProperty("--rx", rx);
        },
        { passive: true }
      );

      el.addEventListener("mouseleave", () => {
        el.style.setProperty("--ry", 0);
        el.style.setProperty("--rx", 0);
      });
    })();

    /* ==================================================
       5) CURSOS — reveal + shine + tilt + parallax feature
    ================================================== */
    (() => {
      const cards = $$(".courses .course-card");
      const feature = $(".courses .courses-feature");
      const featureImg = $(".courses .courses-feature__media img");

      if (!cards.length && !feature) return;

      // Reveal + Shine 1x
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return;

            e.target.classList.add("is-inview");

            if (e.target.classList.contains("course-card")) {
              e.target.classList.add("is-shine");
              setTimeout(() => e.target.classList.remove("is-shine"), 1100);
            }

            io.unobserve(e.target);
          });
        },
        { threshold: 0.18 }
      );

      cards.forEach((el) => io.observe(el));
      if (feature) io.observe(feature);

      // Tilt (desktop)
      const canTilt =
        window.matchMedia("(pointer: fine)").matches &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (canTilt) {
        const maxDeg = 6;
        const maxLift = 10;

        const onMove = (ev, card) => {
          const r = card.getBoundingClientRect();
          const px = (ev.clientX - r.left) / r.width;
          const py = (ev.clientY - r.top) / r.height;

          const rx = (py - 0.5) * -maxDeg;
          const ry = (px - 0.5) * maxDeg;

          card.style.transform = `translateY(-${maxLift}px) rotateX(${rx}deg) rotateY(${ry}deg)`;
        };

        const reset = (card) => {
          card.style.transform = "";
        };

        cards.forEach((card) => {
          card.addEventListener("mousemove", (ev) => onMove(ev, card), { passive: true });
          card.addEventListener("mouseleave", () => reset(card), { passive: true });
        });
      }

      // Parallax sutil no feature
      if (
        feature &&
        featureImg &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        let ticking = false;

        const update = () => {
          const rect = feature.getBoundingClientRect();
          const vh = window.innerHeight || 800;

          const centerOffset = rect.top + rect.height / 2 - vh / 2;
          const progress = centerOffset / (vh * 0.7);
          const clamped = Math.max(-1, Math.min(1, progress));

          featureImg.style.transform = `translateY(${clamped * 14}px)`;
          ticking = false;
        };

        const onScroll = () => {
          if (ticking) return;
          ticking = true;
          requestAnimationFrame(update);
        };

        update();
        window.addEventListener("scroll", onScroll, { passive: true });
      }
    })();

    /* ==================================================
       6) DEPOIMENTOS — slider + autoplay
    ================================================== */
    (() => {
      const slider = $('[data-slider="testimonials"]');
      if (!slider) return;

      const track = slider.querySelector("[data-track]");
      const slides = Array.from(slider.querySelectorAll("[data-slide]"));
      const prevBtn = slider.querySelector("[data-prev]");
      const nextBtn = slider.querySelector("[data-next]");
      const dots = Array.from(slider.querySelectorAll("[data-dot]"));

      if (!track || !slides.length || !prevBtn || !nextBtn) return;

      let index = 0;
      let autoplayInterval = null;
      const AUTOPLAY_DELAY = 5000;

      function getSlidesPerView() {
        if (window.innerWidth <= 640) return 1;
        if (window.innerWidth <= 980) return 2;
        return 3;
      }

      function updateSlider() {
        const slidesPerView = getSlidesPerView();
        const slideWidth = slides[0].offsetWidth + 12; // gap 12
        const maxIndex = slides.length - slidesPerView;

        if (maxIndex < 0) index = 0;
        else {
          if (index > maxIndex) index = 0;
          if (index < 0) index = maxIndex;
        }

        track.style.transform = `translateX(-${index * slideWidth}px)`;

        dots.forEach((d) => d.classList.remove("is-active"));
        if (dots[index]) dots[index].classList.add("is-active");
      }

      const nextSlide = () => {
        index++;
        updateSlider();
      };

      const prevSlide = () => {
        index--;
        updateSlider();
      };

      const goToSlide = (i) => {
        index = i;
        updateSlider();
      };

      const startAutoplay = () => {
        stopAutoplay();
        autoplayInterval = setInterval(nextSlide, AUTOPLAY_DELAY);
      };

      const stopAutoplay = () => {
        if (autoplayInterval) clearInterval(autoplayInterval);
        autoplayInterval = null;
      };

      nextBtn.addEventListener("click", () => {
        stopAutoplay();
        nextSlide();
        startAutoplay();
      });

      prevBtn.addEventListener("click", () => {
        stopAutoplay();
        prevSlide();
        startAutoplay();
      });

      dots.forEach((dot) => {
        dot.addEventListener("click", () => {
          const i = Number(dot.dataset.dot || 0);
          goToSlide(i);
          startAutoplay();
        });
      });

      slider.addEventListener("mouseenter", stopAutoplay);
      slider.addEventListener("mouseleave", startAutoplay);
      window.addEventListener("resize", updateSlider);

      updateSlider();
      startAutoplay();
    })();

    /* ==================================================
       7) DEPOIMENTOS — contador animado (.tst__statNum)
    ================================================== */
    (() => {
      const els = $$(".tst__statNum");
      if (!els.length) return;

      const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

      const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

      const parseValue = (raw) => {
        const s = String(raw).trim();
        const match = s.match(/(-?\d+(?:[.,]\d+)?)/);
        if (!match) return null;

        const numberStr = match[1].replace(",", ".");
        const value = Number(numberStr);
        if (!Number.isFinite(value)) return null;

        const start = match.index ?? 0;
        const end = start + match[1].length;

        const prefix = s.slice(0, start);
        const suffix = s.slice(end);
        const isInt = Number.isInteger(value);

        return { value, prefix, suffix, isInt };
      };

      const formatNumber = (n, isInt) => {
        if (!Number.isFinite(n)) return "0";
        if (isInt) return Math.round(n).toLocaleString("pt-BR");
        return n.toFixed(1).replace(".", ",");
      };

      const animate = (el, { value, prefix, suffix, isInt }) => {
        const duration = 1100;
        const startTime = performance.now();
        const from = 0;
        const to = value;

        const tick = (now) => {
          const t = Math.min(1, (now - startTime) / duration);
          const current = from + (to - from) * easeOutCubic(t);
          el.textContent = `${prefix}${formatNumber(current, isInt)}${suffix}`;
          if (t < 1) requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
      };

      const runOnce = (el) => {
        if (el.dataset.countDone === "1") return;

        const parsed = parseValue(el.textContent);
        if (!parsed) return;

        el.dataset.countDone = "1";

        if (reducedMotion) {
          el.textContent = `${parsed.prefix}${formatNumber(parsed.value, parsed.isInt)}${parsed.suffix}`;
          return;
        }

        el.textContent = `${parsed.prefix}${formatNumber(0, true)}${parsed.suffix}`;
        animate(el, parsed);
      };

      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) runOnce(entry.target);
          });
        },
        { threshold: 0.45 }
      );

      els.forEach((el) => io.observe(el));
    })();
  });
})();
