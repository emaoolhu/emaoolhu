(function() {
  "use strict";

  // ... (保留之前的 select, on, onscroll 等 helper functions) ...
  const select = (el, all = false) => { el = el.trim(); if (all) { return [...document.querySelectorAll(el)] } else { return document.querySelector(el) } }
  const on = (type, el, listener, all = false) => { let selectEl = select(el, all); if (selectEl) { if (all) { selectEl.forEach(e => e.addEventListener(type, listener)) } else { selectEl.addEventListener(type, listener) } } }
  const onscroll = (el, listener) => { el.addEventListener('scroll', listener) }

  /**
   * 作品集自動產生與排序邏輯
   */
  async function initPortfolio() {
    const container = select('#portfolio-grid');
    if (!container) return;

    // 設定搜尋範圍：從 99 倒數到 01 (確保數字大在上面)
    const MAX_ITEMS = 99; 
    
    // 定義類別與路徑
    const categories = [
      { prefix: 'dm', folder: 'assets/img/portfolio/', filter: 'filter-dm' },
      { prefix: 'web', folder: 'assets/img/portfolio/', filter: 'filter-web' },
      { prefix: 'ui', folder: 'assets/img/portfolio/', filter: 'filter-ui' },
      { prefix: 'mv', folder: 'assets/mv/', filter: 'filter-mv', isVideo: true }
    ];

    // 檢查檔案是否存在的 Helper
    const checkFile = (url) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(true);
        img.onerror = () => resolve(false);
        img.src = url;
      });
    };

    // 開始產生 HTML
    for (let i = MAX_ITEMS; i >= 1; i--) {
      let num = i < 10 ? '0' + i : i; // 補零成 01, 02...
      
      for (const cat of categories) {
        let fileName = `${cat.prefix}${num}`;
        let filePath = `${cat.folder}${fileName}`;

        if (cat.isVideo) {
          // 影片邏輯：檢查是否有對應的封面圖 (.jpg)
          const hasVideoCover = await checkFile(`${filePath}.jpg`);
          if (hasVideoCover) {
            const videoHtml = `
              <div class="col-lg-4 col-md-6 portfolio-item ${cat.filter}">
                <div class="portfolio-wrap">
                  <video 
        poster="${filePath}.jpg" 
        controls 
        playsinline
        preload="metadata"
        style="width:100%; display:block; position: relative; z-index: 10;">
        <source src="${filePath}.mp4" type="video/mp4">
        您的瀏覽器不支援影片標籤。
      </video>
    </div>
  </div>`;
            container.insertAdjacentHTML('beforeend', videoHtml);
          }
        } else {
          // 圖片邏輯：檢查 .jpg 是否存在
          const exists = await checkFile(`${filePath}.jpg`);
          if (exists) {
            const imgHtml = `
              <div class="col-lg-4 col-md-6 portfolio-item ${cat.filter}">
                <div class="portfolio-wrap">
                  <img src="${filePath}.jpg" class="img-fluid" alt="">
                  <div class="portfolio-info">
                    <div class="portfolio-links">
                      <a href="${filePath}.jpg" data-gallery="portfolioGallery" class="portfolio-lightbox"><i class="bx bx-plus"></i></a>
                    </div>
                  </div>
                </div>
              </div>`;
            container.insertAdjacentHTML('beforeend', imgHtml);
          }
        }
      }
    }

    // 重新初始化 Isotope 與 Lightbox (因為內容是動態生成的)
    refreshPlugins();
  }

  function refreshPlugins() {
    let portfolioContainer = select('.portfolio-container');
    if (portfolioContainer) {
      let portfolioIsotope = new Isotope(portfolioContainer, {
        itemSelector: '.portfolio-item',
        layoutMode: 'fitRows'
      });

      let portfolioFilters = select('#portfolio-flters li', true);
      on('click', '#portfolio-flters li', function(e) {
        e.preventDefault();
        portfolioFilters.forEach(el => el.classList.remove('filter-active'));
        this.classList.add('filter-active');
        portfolioIsotope.arrange({ filter: this.getAttribute('data-filter') });
        portfolioIsotope.on('arrangeComplete', () => AOS.refresh());
      }, true);

      // 重新綁定 Lightbox
      GLightbox({ selector: '.portfolio-lightbox' });
    }
  }

  // 修改原有的 window load 區塊
  window.addEventListener('load', () => {
    initPortfolio(); // 執行自動載入
    
    // Preloader
    let preloader = select('#preloader');
    if (preloader) preloader.remove();

    // AOS
    AOS.init({ duration: 1000, easing: "ease-in-out", once: true, mirror: false });
  });

  // ... (其餘 Swiper, Skills 等代碼保持不變) ...

})();