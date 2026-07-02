// ============================================================
//   书店 Web 版 — SPA 主逻辑
// ============================================================

(function () {
  'use strict';

  // ---- 应用状态 ----
  const state = {
    currentTab: 'home',       // 底部 tab: home | category | user
    currentPage: 'home',      // 当前显示的页面
    pageHistory: [],          // 页面栈（用于返回）
    banners: [],
    hotBooks: [],
    newBooks: [],
    currentBanner: 0,
    bannerTimer: null,
    categories: [],
    activeCategory: 0,
    categoryBooks: [],
    catPageIndex: 0,
    catHasMore: true,
    catLoading: false,
    keyword: '',
    searchHistory: [],
    searchBooks: [],
    searchPageIndex: 0,
    searchHasMore: false,
    searchLoading: false,
    searching: false,
    detailBook: null,
    lightboxImages: [],
    lightboxIndex: 0
  };

  // ---- DOM 引用 ----
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  // ---- 页面切换 ----
  function showPage(name) {
    $$('.page').forEach(p => p.classList.remove('active'));
    const page = $(`#page-${name}`);
    if (page) page.classList.add('active');
    state.currentPage = name;

    // 控制导航栏
    const navBar = $('#nav-bar');
    const navTitle = $('#nav-title');
    const backBtn = $('#back-btn');

    if (name === 'detail') {
      navBar.style.display = 'flex';
      navTitle.textContent = '图书详情';
      backBtn.style.display = 'block';
    } else if (name === 'search') {
      navBar.style.display = 'none';  // 搜索页有自己的搜索栏
    } else {
      navBar.style.display = 'flex';
      backBtn.style.display = 'none';
      if (name === 'home') navTitle.textContent = '书店';
      else if (name === 'category') navTitle.textContent = '分类';
      else if (name === 'user') navTitle.textContent = '我的';
    }

    // 高亮底部 tab
    const tabMap = { home: 0, category: 1, user: 2 };
    if (tabMap[name] !== undefined) {
      state.currentTab = name;
      $$('.tab-item').forEach((el, i) => el.classList.toggle('active', i === tabMap[name]));
    } else {
      // detail/search 不高亮任何 tab
      $$('.tab-item').forEach(el => el.classList.remove('active'));
    }
  }

  function navigateTo(pageName, params) {
    state.pageHistory.push({ page: state.currentPage, params });
    showPage(pageName);
    if (params) onPageLoad(pageName, params);
  }

  function goBack() {
    if (state.pageHistory.length > 0) {
      const prev = state.pageHistory.pop();
      showPage(prev.page);
      if (prev.params) onPageLoad(prev.page, prev.params);
    }
  }

  // ---- 页面加载 ----
  function onPageLoad(page, params) {
    switch (page) {
      case 'home': loadHomeData(); break;
      case 'category': loadCategories(); break;
      case 'detail': loadBookDetail(params.id); break;
      case 'search': setupSearch(); break;
    }
  }

  // ============================================================
  //  首页
  // ============================================================
  function loadHomeData() {
    Promise.all([
      getBooks({ sortBy: 'sales', sortOrder: 'desc', pageSize: 10 }),
      getBooks({ sortBy: 'createdAt', sortOrder: 'desc', pageSize: 10 })
    ]).then(([hot, news]) => {
      state.banners = hot.list.slice(0, 3);
      state.hotBooks = hot.list;
      state.newBooks = news.list;
      renderHome();
      startBanner();
    });
  }

  function renderHome() {
    // 轮播图
    const track = $('#banner-track');
    const dots = $('#banner-dots');
    if (state.banners.length === 0) {
      $('#banner').style.display = 'none';
    } else {
      $('#banner').style.display = 'block';
      track.innerHTML = state.banners.map((b, i) => `
        <div class="banner-slide" data-id="${b._id}">
          ${b.coverUrl
            ? `<img class="banner-img" src="${b.coverUrl}" alt="${b.title}" />`
            : `<div class="banner-img cover-placeholder">📖</div>`}
          <div class="banner-title">${b.title}</div>
        </div>
      `).join('');
      dots.innerHTML = state.banners.map((_, i) => `
        <span class="banner-dot ${i === 0 ? 'active' : ''}"></span>
      `).join('');
    }

    // 热门推荐
    const hotScroll = $('#hot-scroll');
    hotScroll.innerHTML = state.hotBooks.map(b => `
      <div class="hot-item" data-id="${b._id}">
        ${b.coverUrl
          ? `<img class="hot-cover" src="${b.coverUrl}" alt="${b.title}" />`
          : `<div class="hot-cover cover-placeholder">📖</div>`}
        <span class="hot-title">${b.title}</span>
        <span class="price">${(b.price / 100).toFixed(2)}</span>
      </div>
    `).join('');

    // 新书列表
    const newList = $('#new-list');
    newList.innerHTML = state.newBooks.map(b => renderBookCard(b)).join('');
  }

  function renderBookCard(book) {
    return `
      <div class="book-card" data-id="${book._id}">
        ${book.coverUrl
          ? `<img class="card-cover" src="${book.coverUrl}" alt="${book.title}" />`
          : `<div class="card-cover cover-placeholder">📖</div>`}
        <div class="card-info">
          <span class="card-title">${book.title}</span>
          <span class="card-author ellipsis">${book.author}</span>
          <div class="card-price-row">
            <span class="price">${(book.price / 100).toFixed(2)}</span>
            ${book.originalPrice && book.originalPrice > book.price
              ? `<span class="price-original">${(book.originalPrice / 100).toFixed(2)}</span>`
              : ''}
          </div>
        </div>
      </div>
    `;
  }

  // 轮播自动播放
  function startBanner() {
    stopBanner();
    if (state.banners.length <= 1) return;
    state.bannerTimer = setInterval(() => {
      state.currentBanner = (state.currentBanner + 1) % state.banners.length;
      updateBanner();
    }, 3000);
  }

  function stopBanner() {
    if (state.bannerTimer) { clearInterval(state.bannerTimer); state.bannerTimer = null; }
  }

  function updateBanner() {
    const track = $('#banner-track');
    if (track) track.style.transform = `translateX(-${state.currentBanner * 100}%)`;
    const dots = $$('#banner-dots .banner-dot');
    dots.forEach((d, i) => d.classList.toggle('active', i === state.currentBanner));
  }

  // ============================================================
  //  分类页
  // ============================================================
  function loadCategories() {
    getCategories().then(cats => {
      state.categories = cats;
      state.activeCategory = 0;
      state.categoryBooks = [];
      state.catPageIndex = 0;
      state.catHasMore = true;
      renderCategories();
      loadCategoryBooks();
    });
  }

  function renderCategories() {
    const left = $('#category-left');
    left.innerHTML = state.categories.map((c, i) => `
      <div class="cate-item ${i === state.activeCategory ? 'active' : ''}" data-index="${i}">
        <span class="cate-line"></span>
        ${c.name}
      </div>
    `).join('');
  }

  function loadCategoryBooks() {
    if (state.catLoading) return;
    state.catLoading = true;

    const cat = state.categories[state.activeCategory];
    if (!cat) { state.catLoading = false; return; }

    const isRefresh = state.catPageIndex === 0;
    getBooks({ categoryId: cat._id, pageIndex: isRefresh ? 0 : state.catPageIndex + 1, pageSize: 20 })
      .then(res => {
        state.categoryBooks = isRefresh ? res.list : [...state.categoryBooks, ...res.list];
        state.catPageIndex = isRefresh ? 0 : state.catPageIndex + 1;
        state.catHasMore = res.hasMore;
        state.catLoading = false;
        renderCategoryBooks();
      })
      .catch(() => { state.catLoading = false; });
  }

  function renderCategoryBooks() {
    const right = $('#category-right');
    const booksHtml = state.categoryBooks.map(b => `
      <div class="book-grid-item" data-id="${b._id}">
        ${b.coverUrl
          ? `<img class="grid-cover" src="${b.coverUrl}" alt="${b.title}" />`
          : `<div class="grid-cover cover-placeholder">📖</div>`}
        <span class="grid-title">${b.title}</span>
        <span class="price">${(b.price / 100).toFixed(2)}</span>
      </div>
    `).join('');

    right.innerHTML = `
      <div class="book-grid">${booksHtml}</div>
      ${state.catLoading ? '<div class="load-more">加载中...</div>' : ''}
      ${!state.catHasMore && state.categoryBooks.length > 0 ? '<div class="load-more">没有更多了</div>' : ''}
      ${!state.catLoading && state.categoryBooks.length === 0 ? '<div class="empty"><span class="empty-icon">📚</span><span class="empty-text">暂无图书</span></div>' : ''}
    `;
  }

  // ============================================================
  //  搜索页
  // ============================================================
  function setupSearch() {
    state.searchHistory = JSON.parse(localStorage.getItem('searchHistory') || '[]');
    renderSearchHistory();
    $('#search-input').value = '';
    $('#search-input').focus();
  }

  function renderSearchHistory() {
    const container = $('#search-history');
    if (state.searchHistory.length === 0) {
      container.innerHTML = '';
      return;
    }
    container.innerHTML = `
      <div class="history">
        <div class="history-header">
          <span class="history-title">搜索历史</span>
          <span class="clear-link" id="clear-history">清空</span>
        </div>
        <div class="history-tags">
          ${state.searchHistory.map(k => `<span class="history-tag" data-keyword="${k}">${k}</span>`).join('')}
        </div>
      </div>
    `;
  }

  function doSearch(refresh) {
    const keyword = state.keyword.trim();
    if (!keyword) return;

    state.searching = true;
    state.searchLoading = true;

    if (refresh) {
      state.searchBooks = [];
      state.searchPageIndex = 0;

      // 存搜索历史
      let history = state.searchHistory.filter(h => h !== keyword);
      history.unshift(keyword);
      if (history.length > 20) history.pop();
      state.searchHistory = history;
      localStorage.setItem('searchHistory', JSON.stringify(history));
    }

    searchBooks(keyword, 20, refresh ? 0 : state.searchPageIndex + 1)
      .then(res => {
        state.searchBooks = refresh ? res.list : [...state.searchBooks, ...res.list];
        state.searchPageIndex = refresh ? 0 : state.searchPageIndex + 1;
        state.searchHasMore = res.hasMore;
        state.searchLoading = false;
        renderSearchResults();
      })
      .catch(() => { state.searchLoading = false; });
  }

  function renderSearchResults() {
    const container = $('#search-results');
    if (state.searchBooks.length === 0 && !state.searchLoading) {
      container.innerHTML = '<div class="empty"><span class="empty-icon">🔍</span><span class="empty-text">未找到相关图书</span></div>';
      return;
    }
    container.innerHTML = `
      <div class="results">
        ${state.searchBooks.map(b => renderBookCard(b)).join('')}
        ${state.searchLoading ? '<div class="load-more">搜索中...</div>' : ''}
      </div>
    `;
  }

  // ============================================================
  //  图书详情
  // ============================================================
  function loadBookDetail(bookId) {
    getBookDetail(bookId)
      .then(book => {
        state.detailBook = book;
        renderBookDetail(book);
      })
      .catch(() => {
        $('#page-detail').innerHTML = '<div class="empty"><span class="empty-icon">📖</span><span class="empty-text">图书不存在</span></div>';
      });
  }

  function renderBookDetail(book) {
    const page = $('#page-detail');
    const priceHtml = (p) => (p / 100).toFixed(2);

    page.innerHTML = `
      <div class="detail-cover-wrap" id="detail-cover-click">
        ${book.coverUrl
          ? `<img class="detail-cover" src="${book.coverUrl}" alt="${book.title}" />`
          : `<div class="detail-cover cover-placeholder" style="height:320px">📖</div>`}
      </div>
      <div class="detail-info">
        <div class="detail-title">${book.title}</div>
        <div class="detail-author">作者：${book.author}</div>
        ${book.publisher ? `<div class="detail-publisher">出版社：${book.publisher}</div>` : ''}
        ${book.isbn ? `<div class="detail-isbn">ISBN：${book.isbn}</div>` : ''}
        <div style="margin-top:8px">
          <span class="price">${priceHtml(book.price)}</span>
          ${book.originalPrice && book.originalPrice > book.price
            ? `<span class="price-original">${priceHtml(book.originalPrice)}</span>`
            : ''}
        </div>
      </div>
      ${book.description ? `
        <div class="detail-desc">
          <div class="detail-section-title">内容简介</div>
          <div class="detail-desc-content">${book.description}</div>
        </div>
      ` : ''}
      ${book.images && book.images.length > 0 ? `
        <div class="detail-images">
          <div class="detail-section-title">内容预览（${book.images.length}张）</div>
          <div class="images-grid">
            ${book.images.map((img, i) => `<img class="content-img" src="${img}" data-index="${i}" alt="预览图${i+1}" />`).join('')}
          </div>
        </div>
      ` : '<div class="footer-tip">暂无内容预览图片</div>'}
    `;

    // 绑定封面点击 → 预览
    const coverWrap = $('#detail-cover-click');
    if (coverWrap) {
      coverWrap.addEventListener('click', () => previewImages(book, -1));
    }
  }

  // 图片预览
  function previewImages(book, startIndex) {
    let urls = [];
    if (book.coverUrl) urls.push(book.coverUrl);
    if (book.images) urls = urls.concat(book.images);

    if (urls.length === 0) return;

    const idx = startIndex >= 0 ? startIndex : 0;
    state.lightboxImages = urls;
    state.lightboxIndex = idx;
    renderLightbox();
  }

  function renderLightbox() {
    const lb = $('#lightbox');
    const urls = state.lightboxImages;
    const idx = state.lightboxIndex;
    lb.querySelector('img').src = urls[idx];
    lb.querySelector('.lightbox-counter').textContent = `${idx + 1} / ${urls.length}`;
    lb.classList.add('show');
  }

  function closeLightbox() {
    $('#lightbox').classList.remove('show');
  }

  function lightboxPrev(e) {
    e.stopPropagation();
    if (state.lightboxImages.length <= 1) return;
    state.lightboxIndex = (state.lightboxIndex - 1 + state.lightboxImages.length) % state.lightboxImages.length;
    renderLightbox();
  }

  function lightboxNext(e) {
    e.stopPropagation();
    if (state.lightboxImages.length <= 1) return;
    state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxImages.length;
    renderLightbox();
  }

  // ============================================================
  //  事件委托
  // ============================================================
  document.addEventListener('click', function (e) {
    const target = e.target;

    // 底部 Tab 切换
    const tabItem = target.closest('.tab-item');
    if (tabItem) {
      const tab = tabItem.dataset.tab;
      if (tab && tab !== state.currentTab) {
        state.pageHistory = [];
        showPage(tab);
        onPageLoad(tab);
      }
      return;
    }

    // 返回按钮
    if (target.closest('#back-btn')) {
      goBack();
      return;
    }

    // 搜索入口 → 跳转搜索页
    if (target.closest('#search-entry')) {
      navigateTo('search');
      return;
    }

    // 书籍点击 → 跳转详情
    const bookCard = target.closest('.book-card, .hot-item, .book-grid-item, .banner-slide');
    if (bookCard && bookCard.dataset.id) {
      navigateTo('detail', { id: bookCard.dataset.id });
      return;
    }

    // 搜索页：返回
    if (target.closest('#search-back')) {
      goBack();
      return;
    }

    // 搜索页：清空输入
    if (target.closest('#search-clear')) {
      $('#search-input').value = '';
      state.keyword = '';
      state.searching = false;
      $('#search-results').innerHTML = '';
      renderSearchHistory();
      return;
    }

    // 搜索页：历史标签点击
    const historyTag = target.closest('.history-tag');
    if (historyTag && historyTag.dataset.keyword) {
      const kw = historyTag.dataset.keyword;
      state.keyword = kw;
      state.searching = true;
      $('#search-input').value = kw;
      doSearch(true);
      renderSearchHistory();
      return;
    }

    // 搜索页：清空历史
    if (target.closest('#clear-history')) {
      state.searchHistory = [];
      localStorage.removeItem('searchHistory');
      renderSearchHistory();
      return;
    }

    // 分类页：左侧切换
    const cateItem = target.closest('.cate-item');
    if (cateItem && cateItem.dataset.index !== undefined) {
      const idx = parseInt(cateItem.dataset.index);
      if (idx !== state.activeCategory) {
        state.activeCategory = idx;
        state.categoryBooks = [];
        state.catPageIndex = 0;
        state.catHasMore = true;
        renderCategories();
        loadCategoryBooks();
      }
      return;
    }

    // 详情页：内容图点击
    const contentImg = target.closest('.content-img');
    if (contentImg && contentImg.dataset.index !== undefined) {
      const idx = parseInt(contentImg.dataset.index);
      const book = state.detailBook;
      if (book) {
        let urls = [];
        if (book.coverUrl) urls.push(book.coverUrl);
        if (book.images) urls = urls.concat(book.images);
        const adjustedIdx = book.coverUrl ? idx + 1 : idx;  // +1 因为有封面
        state.lightboxImages = urls;
        state.lightboxIndex = Math.min(adjustedIdx, urls.length - 1);
        renderLightbox();
      }
      return;
    }

    // 灯箱关闭
    if (target.closest('#close-lightbox')) {
      closeLightbox();
      return;
    }

    // 灯箱左右切换
    if (target.closest('#lb-prev')) { lightboxPrev(e); return; }
    if (target.closest('#lb-next')) { lightboxNext(e); return; }
  });

  // 搜索输入事件
  document.addEventListener('input', function (e) {
    if (e.target.id === 'search-input') {
      state.keyword = e.target.value;
      const clearBtn = $('#search-clear');
      if (clearBtn) clearBtn.style.display = e.target.value ? 'inline' : 'none';
    }
  });

  // 搜索回车
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.id === 'search-input') {
      const kw = state.keyword.trim();
      if (kw) {
        state.searching = true;
        doSearch(true);
      }
    }
  });

  // 灯箱键盘左右
  document.addEventListener('keydown', function (e) {
    if (!$('#lightbox').classList.contains('show')) return;
    if (e.key === 'ArrowLeft') lightboxPrev(e);
    else if (e.key === 'ArrowRight') lightboxNext(e);
    else if (e.key === 'Escape') closeLightbox();
  });

  // 分类页右侧滚动加载更多
  document.addEventListener('scroll', function (e) {
    const el = e.target;
    if (el.id === 'category-right') {
      if (el.scrollHeight - el.scrollTop - el.clientHeight < 50) {
        if (state.catHasMore && !state.catLoading && state.currentPage === 'category') {
          loadCategoryBooks();
        }
      }
    }
  }, { passive: true });

  // 灯箱点击空白关闭
  $('#lightbox').addEventListener('click', function (e) {
    if (e.target === this) closeLightbox();
  });

  // ============================================================
  //  初始化
  // ============================================================
  function init() {
    showPage('home');
    loadHomeData();
  }

  init();
})();
