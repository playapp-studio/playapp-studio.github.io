/**
 * PlayApp Technologies — Interactive Site Logic
 * Pure vanilla JS for instant static hosting on GitHub Pages
 */

(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // State
  let activeFilter = "All";
  let searchQuery = "";
  let sortMode = "popular";
  let activeSpotlightId = "arrow-escape";
  let modalGame = null;
  let modalShotIndex = 0;

  // Footer year
  const yearEl = $("#currentYear");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Toast helper
  let toastTimer = null;
  function showToast(message) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  async function copyText(text, label = "Copied to clipboard!") {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast(label);
    }
  }

  // Header scroll & back-to-top
  const header = $("#siteHeader");
  const backToTop = $("#backToTop");
  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      if (header) header.classList.toggle("scrolled", y > 24);
      if (backToTop) backToTop.classList.toggle("show", y > 480);
    },
    { passive: true }
  );
  if (backToTop) {
    backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  // Mobile menu
  const menuToggle = $("#menuToggle");
  const mobileNav = $("#mobileNav");
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    $$("a", mobileNav).forEach((link) => {
      link.addEventListener("click", () => {
        mobileNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // =========================================================================
  // Featured Spotlight Switcher
  // =========================================================================
  function renderSpotlightTabs() {
    const container = $("#spotlightTabs");
    if (!container) return;
    const featured = GAMES.filter((g) => g.featured).sort((a, b) => a.spotlightOrder - b.spotlightOrder);
    container.innerHTML = featured
      .map(
        (g) => `
        <button
          class="spotlight-tab ${g.id === activeSpotlightId ? "active" : ""}"
          role="tab"
          aria-selected="${g.id === activeSpotlightId}"
          data-spotlight="${g.id}"
        >
          <img src="${g.icon}" alt="" loading="lazy" />
          <span>${g.title.split(":")[0]}</span>
        </button>
      `
      )
      .join("");

    $$("[data-spotlight]", container).forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSpotlightId = btn.dataset.spotlight;
        renderSpotlightTabs();
        renderSpotlightCard();
      });
    });
  }

  function renderSpotlightCard() {
    const card = $("#spotlightCard");
    if (!card) return;
    const g = GAMES.find((item) => item.id === activeSpotlightId) || GAMES[0];
    card.style.setProperty("--spot-accent", g.accentSoft);

    const previewShots = g.screenshots.slice(0, 3);
    card.innerHTML = `
      <div>
        <div class="spotlight-head">
          <img src="${g.icon}" alt="${g.title} icon" />
          <div>
            <span class="pill-badge">${g.badge}</span>
            <h3>${g.title}</h3>
          </div>
        </div>
        <p class="spotlight-desc">${g.description}</p>
        <div class="spotlight-meta">
          <span class="meta-chip">🏷️ ${g.category}</span>
          <span class="meta-chip">⬇️ ${g.downloads}</span>
          ${g.rating ? `<span class="meta-chip" style="color:var(--gold);">★ ${g.rating.toFixed(1)} (${g.reviews})</span>` : ""}
          <span class="meta-chip">📴 Offline Ready</span>
          <span class="meta-chip">🆕 v${g.version}</span>
        </div>
        <ul class="spotlight-highlights">
          ${g.highlights.slice(0, 4).map((h) => `<li>${h}</li>`).join("")}
        </ul>
        <div class="spotlight-actions">
          <a href="${g.playUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-play">
            <svg><use href="#icon-play"/></svg>
            Get on Google Play
          </a>
          <button class="btn btn-ghost" data-open-game="${g.id}">
            <svg><use href="#icon-eye"/></svg>
            Preview Screenshots (${g.screenshots.length})
          </button>
        </div>
      </div>

      <div class="spotlight-shots">
        ${previewShots
          .map(
            (src, idx) => `
          <div class="spotlight-shot" data-open-game="${g.id}" data-shot-index="${idx}" title="Click to view full preview">
            <img src="${src}" alt="${g.title} gameplay screenshot ${idx + 1}" loading="lazy" />
          </div>
        `
          )
          .join("")}
      </div>
    `;

    bindOpenTriggers(card);
  }

  // =========================================================================
  // Full Catalog Rendering, Filtering, Search & Sort
  // =========================================================================
  function getFilteredGames() {
    const q = searchQuery.trim().toLowerCase();
    let list = GAMES.filter((g) => {
      const catMatch = activeFilter === "All" || g.category === activeFilter;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.shortDesc.toLowerCase().includes(q) ||
        g.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    list = [...list].sort((a, b) => {
      if (sortMode === "popular") return b.downloadsSort - a.downloadsSort;
      if (sortMode === "updated") return b.updatedSort.localeCompare(a.updatedSort);
      return a.title.localeCompare(b.title);
    });

    return list;
  }

  function renderGames() {
    const grid = $("#gamesGrid");
    const countEl = $("#gamesCount");
    if (!grid) return;

    const filtered = getFilteredGames();
    if (countEl) {
      countEl.textContent = `Showing ${filtered.length} of ${GAMES.length} games`;
    }

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <p style="font-size:1.1rem; margin:0 0 0.75rem;">No games matched “<strong>${escapeHtml(searchQuery)}</strong>”.</p>
          <button class="btn btn-ghost btn-sm" id="clearFiltersBtn">Reset Filters</button>
        </div>
      `;
      const resetBtn = $("#clearFiltersBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          activeFilter = "All";
          searchQuery = "";
          $("#gameSearch").value = "";
          $$(".filter-pill").forEach((p) => p.classList.toggle("active", p.dataset.filter === "All"));
          renderGames();
        });
      }
      return;
    }

    grid.innerHTML = filtered
      .map((g) => {
        const thumbs = g.screenshots.slice(0, 3);
        return `
        <article class="game-card" style="--card-accent:${g.accent}; --card-accent-soft:${g.accentSoft};">
          <div class="card-preview-strip" data-open-game="${g.id}" title="Preview ${escapeHtml(g.title)} screenshots">
            ${thumbs
              .map(
                (src, i) => `
              <div class="strip-thumb">
                <img src="${src}" alt="${escapeHtml(g.title)} screenshot ${i + 1}" loading="lazy" />
              </div>
            `
              )
              .join("")}
            <span class="strip-overlay-badge">${g.badge}</span>
            <span class="strip-preview-hint">📷 ${g.screenshots.length} Preview</span>
          </div>

          <div class="card-body">
            <div class="card-head">
              <img src="${g.icon}" alt="${escapeHtml(g.title)} icon" class="card-icon" loading="lazy" />
              <div class="card-title-wrap">
                <span class="card-cat">${g.category}</span>
                <h3 class="card-title">${g.title}</h3>
              </div>
            </div>

            <p class="card-desc">${g.shortDesc}</p>

            <div class="card-stats">
              <span class="mini-pill">⬇️ ${g.downloads}</span>
              ${g.rating ? `<span class="mini-pill rating">★ ${g.rating.toFixed(1)}</span>` : ""}
              <span class="mini-pill offline">Offline</span>
              <span class="mini-pill">v${g.version}</span>
            </div>

            <div class="card-actions">
              <button class="btn btn-ghost btn-sm" data-open-game="${g.id}">
                <svg><use href="#icon-eye"/></svg>
                Preview
              </button>
              <a
                href="${g.playUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-play btn-sm"
              >
                <svg><use href="#icon-play"/></svg>
                Play Store
              </a>
            </div>
          </div>
        </article>
      `;
      })
      .join("");

    bindOpenTriggers(grid);
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => {
      const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
      return map[ch];
    });
  }

  // Filter, search & sort listeners
  $$(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      activeFilter = pill.dataset.filter;
      $$(".filter-pill").forEach((p) => p.classList.toggle("active", p === pill));
      renderGames();
    });
  });

  const searchInput = $("#gameSearch");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderGames();
    });
  }

  const sortSelect = $("#gameSort");
  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      sortMode = e.target.value;
      renderGames();
    });
  }

  // =========================================================================
  // Game Preview Modal & Screenshot Gallery
  // =========================================================================
  const modal = $("#gameModal");
  const modalContent = $("#modalContent");
  const modalClose = $("#modalClose");
  const lightbox = $("#lightbox");
  const lightboxImg = $("#lightboxImg");
  const lightboxClose = $("#lightboxClose");

  function openGameModal(gameId, initialIndex = 0) {
    const g = GAMES.find((item) => item.id === gameId);
    if (!g || !modal || !modalContent) return;
    modalGame = g;
    modalShotIndex = Math.max(0, Math.min(initialIndex, g.screenshots.length - 1));
    renderModalContent();
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeGameModal() {
    if (!modal) return;
    modal.classList.remove("open");
    if (!lightbox.classList.contains("open")) {
      document.body.style.overflow = "";
    }
    modalGame = null;
  }

  function renderModalContent() {
    if (!modalGame) return;
    const g = modalGame;
    const activeSrc = g.screenshots[modalShotIndex] || g.icon;

    modalContent.innerHTML = `
      <div class="modal-grid">
        <div>
          <div class="gallery-main" id="galleryMain" title="Click to zoom screenshot">
            <img src="${activeSrc}" alt="${escapeHtml(g.title)} screenshot ${modalShotIndex + 1}" />
            ${
              g.screenshots.length > 1
                ? `
              <button class="gallery-nav gallery-prev" id="galleryPrev" aria-label="Previous screenshot">‹</button>
              <button class="gallery-nav gallery-next" id="galleryNext" aria-label="Next screenshot">›</button>
            `
                : ""
            }
          </div>
          <div class="gallery-thumbs">
            ${g.screenshots
              .map(
                (src, idx) => `
              <button
                class="gallery-thumb ${idx === modalShotIndex ? "active" : ""}"
                data-thumb-idx="${idx}"
                aria-label="Show screenshot ${idx + 1}"
              >
                <img src="${src}" alt="" loading="lazy" />
              </button>
            `
              )
              .join("")}
          </div>
        </div>

        <div>
          <div class="modal-header">
            <img src="${g.icon}" alt="${escapeHtml(g.title)} icon" />
            <div>
              <span class="pill-badge">${g.category} · ${g.badge}</span>
              <h3 id="modalTitle">${g.title}</h3>
            </div>
          </div>

          <p class="modal-desc">${g.description}</p>

          <div class="modal-specs">
            <div class="spec-box">
              <small>Downloads</small>
              <strong>${g.downloads}</strong>
            </div>
            <div class="spec-box">
              <small>Rating</small>
              <strong>${g.rating ? `★ ${g.rating.toFixed(1)} (${g.reviews})` : "New Launch"}</strong>
            </div>
            <div class="spec-box">
              <small>Age Rating</small>
              <strong>${g.ageRating}</strong>
            </div>
            <div class="spec-box">
              <small>Version</small>
              <strong>v${g.version}</strong>
            </div>
            <div class="spec-box">
              <small>Updated</small>
              <strong>${g.updated}</strong>
            </div>
            <div class="spec-box">
              <small>Requires</small>
              <strong>${g.android}</strong>
            </div>
          </div>

          <div class="modal-actions">
            <a href="${g.playUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-play">
              <svg><use href="#icon-play"/></svg>
              Download on Google Play
            </a>
            ${
              g.trailerId
                ? `
              <a
                href="https://www.youtube.com/watch?v=${g.trailerId}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-ghost btn-sm"
              >
                <svg><use href="#icon-video"/></svg>
                Watch Trailer
              </a>
            `
                : ""
            }
            <button class="btn btn-ghost btn-sm" id="copyGameLink">Copy Link</button>
          </div>

          <h4 class="modal-section-title">Key Highlights</h4>
          <ul class="modal-highlights">
            ${g.highlights.map((h) => `<li>${h}</li>`).join("")}
          </ul>

          <h4 class="modal-section-title">What’s New</h4>
          <div class="whats-new-box">${g.whatsNew}</div>

          <div class="data-safety-line">
            <strong>Monetization:</strong> ${g.monetization}<br />
            <strong>Safety:</strong> ${g.dataSafety}<br />
            <strong>Package:</strong> <code>${g.packageId}</code>
          </div>
        </div>
      </div>
    `;

    const prevBtn = $("#galleryPrev", modalContent);
    const nextBtn = $("#galleryNext", modalContent);
    if (prevBtn) {
      prevBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        modalShotIndex = (modalShotIndex - 1 + g.screenshots.length) % g.screenshots.length;
        renderModalContent();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        modalShotIndex = (modalShotIndex + 1) % g.screenshots.length;
        renderModalContent();
      });
    }

    $$("[data-thumb-idx]", modalContent).forEach((thumb) => {
      thumb.addEventListener("click", () => {
        modalShotIndex = Number(thumb.dataset.thumbIdx);
        renderModalContent();
      });
    });

    const galleryMain = $("#galleryMain", modalContent);
    if (galleryMain) {
      galleryMain.addEventListener("click", () => {
        lightboxImg.src = g.screenshots[modalShotIndex] || g.icon;
        lightbox.classList.add("open");
      });
    }

    const copyLinkBtn = $("#copyGameLink", modalContent);
    if (copyLinkBtn) {
      copyLinkBtn.addEventListener("click", () => copyText(g.playUrl, "Play Store link copied!"));
    }
  }

  function bindOpenTriggers(root = document) {
    $$("[data-open-game]", root).forEach((el) => {
      el.addEventListener("click", () => {
        const idx = el.dataset.shotIndex ? Number(el.dataset.shotIndex) : 0;
        openGameModal(el.dataset.openGame, idx);
      });
    });
  }

  bindOpenTriggers(document);

  // Footer quick-open links
  $$("[data-footer-open]").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      openGameModal(a.dataset.footerOpen, 0);
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeGameModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeGameModal();
    });
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    if (!modal.classList.contains("open")) {
      document.body.style.overflow = "";
    }
  }
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (lightbox.classList.contains("open")) closeLightbox();
      else if (modal.classList.contains("open")) closeGameModal();
    } else if (modal.classList.contains("open") && modalGame && modalGame.screenshots.length > 1) {
      if (e.key === "ArrowLeft") {
        modalShotIndex = (modalShotIndex - 1 + modalGame.screenshots.length) % modalGame.screenshots.length;
        renderModalContent();
      } else if (e.key === "ArrowRight") {
        modalShotIndex = (modalShotIndex + 1) % modalGame.screenshots.length;
        renderModalContent();
      }
    }
  });

  // =========================================================================
  // Contact Form (Static-Friendly Mailto Builder) & Copy Buttons
  // =========================================================================
  $$("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => copyText(btn.dataset.copy, `Copied: ${btn.dataset.copy}`));
  });

  const contactForm = $("#contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#contactName").value.trim();
      const email = $("#contactEmail").value.trim();
      const topic = $("#contactTopic").value;
      const message = $("#contactMessage").value.trim();

      const subject = encodeURIComponent(`[PlayApp Website] ${topic} — from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`);
      window.location.href = `mailto:${STUDIO_INFO.email}?subject=${subject}&body=${body}`;
      showToast("Opening your email client to send message!");
    });
  }

  // =========================================================================
  // Mini Playable Tic-Tac-Toe Demo (AI using smart strategy + 2P local)
  // =========================================================================
  const WIN_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  let tttBoard = Array(9).fill("");
  let tttTurn = "X";
  let tttMode = "ai";
  let tttOver = false;
  let tttScores = { X: 0, O: 0, D: 0 };

  const boardEl = $("#tttBoard");
  const statusEl = $("#tttStatus");

  function checkWinner(board) {
    for (const [a, b, c] of WIN_LINES) {
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return { winner: board[a], line: [a, b, c] };
      }
    }
    if (board.every(Boolean)) return { winner: "D", line: [] };
    return null;
  }

  function findBestMove(board) {
    // 1. Win if possible
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = "O";
        if (checkWinner(board)?.winner === "O") {
          board[i] = "";
          return i;
        }
        board[i] = "";
      }
    }
    // 2. Block player win
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = "X";
        if (checkWinner(board)?.winner === "X") {
          board[i] = "";
          return i;
        }
        board[i] = "";
      }
    }
    // 3. Center, then random corner, then random side
    if (!board[4]) return 4;
    const corners = [0, 2, 6, 8].filter((i) => !board[i]);
    if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
    const open = board.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    return open[Math.floor(Math.random() * open.length)];
  }

  function renderTTT(winLine = []) {
    if (!boardEl) return;
    boardEl.innerHTML = tttBoard
      .map((val, idx) => {
        const cls = ["ttt-cell", val ? val.toLowerCase() : "", winLine.includes(idx) ? "win" : ""].filter(Boolean).join(" ");
        return `<button class="${cls}" data-cell="${idx}" ${val || tttOver ? "disabled" : ""} aria-label="Cell ${idx + 1} ${val || "empty"}">${val}</button>`;
      })
      .join("");

    $$("[data-cell]", boardEl).forEach((btn) => {
      btn.addEventListener("click", () => handleTTTMove(Number(btn.dataset.cell)));
    });

    $("#scoreX").textContent = tttScores.X;
    $("#scoreO").textContent = tttScores.O;
    $("#scoreD").textContent = tttScores.D;
    $("#labelO").textContent = tttMode === "ai" ? "AI (O)" : "Player O";
  }

  function finalizeIfDone() {
    const res = checkWinner(tttBoard);
    if (!res) return false;
    tttOver = true;
    tttScores[res.winner]++;
    if (res.winner === "D") statusEl.textContent = "It's a Draw! Play again?";
    else if (tttMode === "ai") statusEl.textContent = res.winner === "X" ? "🎉 You win!" : "AI wins this round!";
    else statusEl.textContent = `🎉 Player ${res.winner} wins!`;
    renderTTT(res.line);
    return true;
  }

  function handleTTTMove(idx) {
    if (tttOver || tttBoard[idx]) return;
    tttBoard[idx] = tttTurn;
    if (finalizeIfDone()) return;

    tttTurn = tttTurn === "X" ? "O" : "X";
    renderTTT();

    if (tttMode === "ai" && tttTurn === "O") {
      statusEl.textContent = "AI is thinking…";
      setTimeout(() => {
        if (tttOver) return;
        const move = findBestMove(tttBoard);
        if (move !== undefined) tttBoard[move] = "O";
        if (finalizeIfDone()) return;
        tttTurn = "X";
        statusEl.textContent = "Your turn (X)";
        renderTTT();
      }, 300);
    } else {
      statusEl.textContent = tttMode === "ai" ? "Your turn (X)" : `Player ${tttTurn}'s turn`;
    }
  }

  function resetTTT() {
    tttBoard = Array(9).fill("");
    tttTurn = "X";
    tttOver = false;
    statusEl.textContent = tttMode === "ai" ? "Your turn (X)" : "Player X's turn";
    renderTTT();
  }

  $$("[data-ttt-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      tttMode = btn.dataset.tttMode;
      $$("[data-ttt-mode]").forEach((b) => b.classList.toggle("active", b === btn));
      resetTTT();
    });
  });

  const resetTTTBtn = $("#tttReset");
  if (resetTTTBtn) resetTTTBtn.addEventListener("click", resetTTT);

  // Scroll Reveal Observer (immediately reveals elements in/above viewport)
  const revealEls = $$(".reveal");
  function revealVisible() {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    revealEls.forEach((el) => {
      if (el.classList.contains("visible")) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 80) el.classList.add("visible");
    });
  }
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px 80px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
    window.addEventListener("scroll", revealVisible, { passive: true });
    revealVisible();
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  // Initial render
  renderSpotlightTabs();
  renderSpotlightCard();
  renderGames();
  renderTTT();
})();
