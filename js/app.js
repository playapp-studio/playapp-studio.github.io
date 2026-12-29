/**
 * PlayApp Technologies — Multi-Page Site Logic
 * Pure vanilla JS for instant static hosting on GitHub Pages
 */

(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Shared helpers
  const yearEl = $("#currentYear");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => {
      const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
      return map[ch];
    });
  }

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

  // Copy buttons
  $$("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => copyText(btn.dataset.copy, `Copied: ${btn.dataset.copy}`));
  });

  // Header scroll & back-to-top
  const header = $("#siteHeader");
  const backToTop = $("#backToTop");
  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      if (header && !header.dataset.fixedSolid) header.classList.toggle("scrolled", y > 24);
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

  // Lightbox (used on game.html)
  const lightbox = $("#lightbox");
  const lightboxImg = $("#lightboxImg");
  const lightboxClose = $("#lightboxClose");
  function openLightbox(src) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  }
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // =========================================================================
  // Home Page — Featured Spotlight Switcher (only runs on index.html)
  // =========================================================================
  const spotlightTabs = $("#spotlightTabs");
  const spotlightCard = $("#spotlightCard");
  if (spotlightTabs && spotlightCard) {
    let activeSpotlightId = "arrow-escape";

    function renderSpotlightTabs() {
      const featured = GAMES.filter((g) => g.featured).sort((a, b) => a.spotlightOrder - b.spotlightOrder);
      spotlightTabs.innerHTML = featured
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

      $$("[data-spotlight]", spotlightTabs).forEach((btn) => {
        btn.addEventListener("click", () => {
          activeSpotlightId = btn.dataset.spotlight;
          renderSpotlightTabs();
          renderSpotlightCard();
        });
      });
    }

    function renderSpotlightCard() {
      const g = GAMES.find((item) => item.id === activeSpotlightId) || GAMES[0];
      spotlightCard.style.setProperty("--spot-accent", g.accentSoft);
      const previewShots = g.screenshots.slice(0, 3);
      spotlightCard.innerHTML = `
        <div>
          <div class="spotlight-head">
            <img src="${g.icon}" alt="${escapeHtml(g.title)} icon" />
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
            <a href="game.html?id=${encodeURIComponent(g.id)}" class="btn btn-primary">
              View Game Details
            </a>
            <a href="${g.playUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-play">
              <svg><use href="#icon-play"/></svg>
              Get on Google Play
            </a>
          </div>
        </div>

        <div class="spotlight-shots">
          ${previewShots
            .map(
              (src, idx) => `
            <a href="game.html?id=${encodeURIComponent(g.id)}&shot=${idx}" class="spotlight-shot" title="View ${escapeHtml(g.title)} details">
              <img src="${src}" alt="${escapeHtml(g.title)} gameplay screenshot ${idx + 1}" loading="lazy" />
            </a>
          `
            )
            .join("")}
        </div>
      `;
    }

    renderSpotlightTabs();
    renderSpotlightCard();
  }

  // =========================================================================
  // Games Catalog Page (only runs on games.html)
  // =========================================================================
  const gamesGrid = $("#gamesGrid");
  if (gamesGrid) {
    let activeFilter = "All";
    let searchQuery = "";
    let sortMode = "popular";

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
      const countEl = $("#gamesCount");
      const filtered = getFilteredGames();
      if (countEl) countEl.textContent = `Showing ${filtered.length} of ${GAMES.length} games`;

      if (!filtered.length) {
        gamesGrid.innerHTML = `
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

      gamesGrid.innerHTML = filtered
        .map((g) => {
          const thumbs = g.screenshots.slice(0, 3);
          const detailUrl = `game.html?id=${encodeURIComponent(g.id)}`;
          return `
          <article class="game-card" style="--card-accent:${g.accent}; --card-accent-soft:${g.accentSoft};">
            <a href="${detailUrl}" class="card-preview-strip" title="Open ${escapeHtml(g.title)} details">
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
              <span class="strip-preview-hint">📷 ${g.screenshots.length} Photos</span>
            </a>

            <div class="card-body">
              <div class="card-head">
                <img src="${g.icon}" alt="${escapeHtml(g.title)} icon" class="card-icon" loading="lazy" />
                <div class="card-title-wrap">
                  <span class="card-cat">${g.category}</span>
                  <h2 class="card-title"><a href="${detailUrl}">${g.title}</a></h2>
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
                <a href="${detailUrl}" class="btn btn-ghost btn-sm">
                  <svg><use href="#icon-eye"/></svg>
                  Details
                </a>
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
    }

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

    renderGames();
  }

  // =========================================================================
  // Dedicated Game Details Page (only runs on game.html)
  // =========================================================================
  const gameDetailRoot = $("#gameDetailRoot");
  if (gameDetailRoot) {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const initialShot = parseInt(params.get("shot") || "0", 10);
    const idx = GAMES.findIndex((item) => item.id === id);

    if (idx === -1) {
      document.title = "Game Not Found — PlayApp Technologies";
      gameDetailRoot.innerHTML = `
        <div class="game-detail-card" style="text-align:center; padding:3.5rem 1.5rem;">
          <h1 style="font-family:var(--font-display); margin:0 0 0.75rem;">Game Not Found</h1>
          <p style="color:var(--text-secondary); margin:0 0 1.5rem;">
            We couldn’t find that game. Browse all 11 PlayApp Technologies titles below.
          </p>
          <a href="games.html" class="btn btn-primary">Browse All 11 Games</a>
        </div>
      `;
    } else {
      const g = GAMES[idx];
      const prevGame = GAMES[(idx - 1 + GAMES.length) % GAMES.length];
      const nextGame = GAMES[(idx + 1) % GAMES.length];
      let shotIndex = Number.isNaN(initialShot) ? 0 : Math.max(0, Math.min(initialShot, g.screenshots.length - 1));

      document.title = `${g.title} — PlayApp Technologies`;
      const metaDesc = $('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute("content", g.shortDesc);

      function renderDetail() {
        const activeSrc = g.screenshots[shotIndex] || g.icon;
        gameDetailRoot.innerHTML = `
          <div class="game-detail-card" style="--detail-accent:${g.accentSoft};">
            <div class="game-detail-grid">
              <div>
                <div class="gallery-main" id="galleryMain" title="Click to zoom screenshot">
                  <img src="${activeSrc}" alt="${escapeHtml(g.title)} screenshot ${shotIndex + 1}" />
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
                      (src, i) => `
                    <button
                      class="gallery-thumb ${i === shotIndex ? "active" : ""}"
                      data-thumb-idx="${i}"
                      aria-label="Show screenshot ${i + 1}"
                    >
                      <img src="${src}" alt="" loading="lazy" />
                    </button>
                  `
                    )
                    .join("")}
                </div>
              </div>

              <div>
                <div class="game-detail-header">
                  <img src="${g.icon}" alt="${escapeHtml(g.title)} icon" />
                  <div>
                    <span class="pill-badge">${g.category} · ${g.badge}</span>
                    <h1>${g.title}</h1>
                  </div>
                </div>

                <p class="game-detail-desc">${g.description}</p>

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
                  <button class="btn btn-ghost btn-sm" id="copyGameLink">Copy Play Store Link</button>
                </div>

                <h2 class="modal-section-title">Key Highlights</h2>
                <ul class="modal-highlights">
                  ${g.highlights.map((h) => `<li>${h}</li>`).join("")}
                </ul>

                <h2 class="modal-section-title">What’s New</h2>
                <div class="whats-new-box">${g.whatsNew}</div>

                <div class="game-detail-meta-footer">
                  <strong>Released:</strong> ${g.released} &nbsp;·&nbsp;
                  <strong>Monetization:</strong> ${g.monetization}<br />
                  <strong>Data Safety:</strong> ${g.dataSafety}<br />
                  <strong>Package ID:</strong> <code>${g.packageId}</code>
                </div>
              </div>
            </div>
          </div>

          <div class="game-pager" aria-label="Adjacent games">
            <a href="game.html?id=${encodeURIComponent(prevGame.id)}" class="pager-link">
              <img src="${prevGame.icon}" alt="" />
              <div>
                <small>← Previous Game</small>
                <strong>${prevGame.title}</strong>
              </div>
            </a>
            <a href="game.html?id=${encodeURIComponent(nextGame.id)}" class="pager-link" style="text-align:right; flex-direction:row-reverse;">
              <img src="${nextGame.icon}" alt="" />
              <div>
                <small>Next Game →</small>
                <strong>${nextGame.title}</strong>
              </div>
            </a>
          </div>
        `;

        const prevBtn = $("#galleryPrev", gameDetailRoot);
        const nextBtn = $("#galleryNext", gameDetailRoot);
        if (prevBtn) {
          prevBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            shotIndex = (shotIndex - 1 + g.screenshots.length) % g.screenshots.length;
            renderDetail();
          });
        }
        if (nextBtn) {
          nextBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            shotIndex = (shotIndex + 1) % g.screenshots.length;
            renderDetail();
          });
        }

        $$("[data-thumb-idx]", gameDetailRoot).forEach((thumb) => {
          thumb.addEventListener("click", () => {
            shotIndex = Number(thumb.dataset.thumbIdx);
            renderDetail();
          });
        });

        const galleryMain = $("#galleryMain", gameDetailRoot);
        if (galleryMain) {
          galleryMain.addEventListener("click", () => openLightbox(g.screenshots[shotIndex] || g.icon));
        }

        const copyBtn = $("#copyGameLink", gameDetailRoot);
        if (copyBtn) {
          copyBtn.addEventListener("click", () => copyText(g.playUrl, "Play Store link copied!"));
        }
      }

      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && lightbox && lightbox.classList.contains("open")) {
          closeLightbox();
        } else if (g.screenshots.length > 1) {
          if (e.key === "ArrowLeft") {
            shotIndex = (shotIndex - 1 + g.screenshots.length) % g.screenshots.length;
            renderDetail();
          } else if (e.key === "ArrowRight") {
            shotIndex = (shotIndex + 1) % g.screenshots.length;
            renderDetail();
          }
        }
      });

      renderDetail();
    }
  } else {
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lightbox && lightbox.classList.contains("open")) {
        closeLightbox();
      }
    });
  }

  // =========================================================================
  // Contact Form (only runs on contact.html)
  // =========================================================================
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
  // Mini Playable Tic-Tac-Toe Demo (only runs on play-demo.html)
  // =========================================================================
  const boardEl = $("#tttBoard");
  const statusEl = $("#tttStatus");
  if (boardEl && statusEl) {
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
      if (!board[4]) return 4;
      const corners = [0, 2, 6, 8].filter((i) => !board[i]);
      if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
      const open = board.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
      return open[Math.floor(Math.random() * open.length)];
    }

    function renderTTT(winLine = []) {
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

    renderTTT();
  }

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
})();
