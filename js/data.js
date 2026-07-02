// ============================================================
//  图书分类 & 图书数据
//  图片路径说明：
//    - coverUrl: 封面图，例如 'images/covers/b1.jpg'
//    - images:   内页图数组，例如 ['images/pages/b1/1.jpg', ...]
//  把你准备好的图片放进对应文件夹，然后修改下面的路径即可
// ============================================================

const categories = [
  { _id: 'c1', name: '幼儿图书', icon: '', sort: 1 },
  { _id: 'c2', name: '人文社科', icon: '', sort: 2 },
  { _id: 'c3', name: '计算机',   icon: '', sort: 3 },
  { _id: 'c4', name: '经济管理', icon: '', sort: 4 },
  { _id: 'c5', name: '生活休闲', icon: '', sort: 5 },
  { _id: 'c6', name: '少儿读物', icon: '', sort: 6 },
  { _id: 'c7', name: '教育学习', icon: '', sort: 7 }
];

const books = [
  {
    _id: 'b1', title: '拼音基础1', author: '春艺图书', isbn: '',
    coverUrl: '',
    images: [],
    price: 1200, originalPrice: 1500, categoryId: 'c1',
    publisher: '春艺图书',
    description: '拼音基础练习第一册，适合3-6岁幼儿学习汉语拼音入门。',
    stock: 100, sales: 150, isOnSale: true, createdAt: '2025-06-01'
  },
  {
    _id: 'b2', title: '拼音描红声母', author: '春艺图书', isbn: '',
    coverUrl: 'images/covers/拼音描红声母.jpg',
    images: [],
    price: 1200, originalPrice: 1500, categoryId: 'c1',
    publisher: '春艺图书',
    description: '拼音声母描红练习，帮助幼儿掌握23个声母的书写规范。',
    stock: 80, sales: 200, isOnSale: true, createdAt: '2025-06-15'
  },
  {
    _id: 'b3', title: '拼音描红韵母', author: '春艺图书', isbn: '',
    coverUrl: 'images/covers/拼音描红韵母.jpg',
    images: [],
    price: 1200, originalPrice: 1500, categoryId: 'c1',
    publisher: '春艺图书',
    description: '拼音韵母描红练习，帮助幼儿掌握24个韵母的书写规范。',
    stock: 80, sales: 180, isOnSale: true, createdAt: '2025-06-15'
  },
  {
    _id: 'b4', title: '拼音描红声母和韵母', author: '春艺图书', isbn: '',
    coverUrl: 'images/covers/拼音描红声母和韵母.jpg',
    images: [],
    price: 1500, originalPrice: 2000, categoryId: 'c1',
    publisher: '春艺图书',
    description: '拼音声母和韵母组合描红，综合练习拼音书写，适合学龄前儿童。',
    stock: 60, sales: 320, isOnSale: true, createdAt: '2025-07-01'
  },
  {
    _id: 'b5', title: '数字描红1-10', author: '春艺图书', isbn: '',
    coverUrl: 'images/covers/数字描红1-10.jpg',
    images: [],
    price: 1000, originalPrice: 1200, categoryId: 'c1',
    publisher: '春艺图书',
    description: '数字1-10描红练习，帮助幼儿认识数字并掌握书写方法。',
    stock: 120, sales: 280, isOnSale: true, createdAt: '2025-06-01'
  },
  {
    _id: 'b6', title: '数字描红1-20', author: '春艺图书', isbn: '',
    coverUrl: 'images/covers/数字描红1-20.jpg',
    images: [],
    price: 1200, originalPrice: 1500, categoryId: 'c1',
    publisher: '春艺图书',
    description: '数字1-20描红练习，逐步提高幼儿的数字书写能力。',
    stock: 100, sales: 210, isOnSale: true, createdAt: '2025-06-10'
  },
  {
    _id: 'b7', title: '数字描红1-50', author: '春艺图书', isbn: '',
    coverUrl: 'images/covers/数字描红1-50.jpg',
    images: [],
    price: 1200, originalPrice: 1500, categoryId: 'c1',
    publisher: '春艺图书',
    description: '数字1-50描红练习，进一步巩固幼儿的数字书写能力。',
    stock: 90, sales: 160, isOnSale: true, createdAt: '2025-06-20'
  },
  {
    _id: 'b8', title: '数字描红1-100', author: '春艺图书', isbn: '',
    coverUrl: 'images/covers/数字描红1-100.jpg',
    images: [],
    price: 1500, originalPrice: 1800, categoryId: 'c1',
    publisher: '春艺图书',
    description: '数字1-100描红练习，帮助幼儿完整掌握100以内数字的书写。',
    stock: 70, sales: 350, isOnSale: true, createdAt: '2025-07-05'
  },
  {
    _id: 'b9', title: '笔画描红', author: '春艺图书', isbn: '',
    coverUrl: 'images/covers/笔画描红.jpg',
    images: [],
    price: 1200, originalPrice: 1500, categoryId: 'c1',
    publisher: '春艺图书',
    description: '汉字基本笔画描红练习，包含横、竖、撇、捺、点等基础笔画训练。',
    stock: 85, sales: 230, isOnSale: true, createdAt: '2025-06-25'
  }
];

// ============================================================
//  数据访问层（和原小程序接口完全一致）
// ============================================================

function getBooks(params) {
  const {
    categoryId,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    pageSize = 20,
    pageIndex = 0
  } = params || {};

  let list = books.filter(b => b.isOnSale);
  if (categoryId) {
    list = list.filter(b => b.categoryId === categoryId);
  }

  const sortField = sortBy === 'sales' ? 'sales' : 'createdAt';
  list.sort((a, b) => {
    if (sortField === 'sales') return sortOrder === 'desc' ? b.sales - a.sales : a.sales - b.sales;
    return sortOrder === 'desc' ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt);
  });

  const total = list.length;
  const paged = list.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);

  return Promise.resolve({
    list: paged,
    total,
    hasMore: (pageIndex + 1) * pageSize < total
  });
}

function getBookDetail(bookId) {
  const book = books.find(b => b._id === bookId);
  if (!book) {
    return Promise.reject({ msg: '图书不存在' });
  }
  return Promise.resolve(book);
}

function getCategories() {
  return Promise.resolve(categories);
}

function searchBooks(keyword, pageSize = 20, pageIndex = 0) {
  const kw = keyword.toLowerCase();
  const list = books.filter(b =>
    b.isOnSale && (
      b.title.toLowerCase().includes(kw) ||
      b.author.toLowerCase().includes(kw) ||
      (b.publisher || '').toLowerCase().includes(kw)
    )
  );

  list.sort((a, b) => b.sales - a.sales);

  const total = list.length;
  const paged = list.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);

  return Promise.resolve({
    list: paged,
    total,
    hasMore: (pageIndex + 1) * pageSize < total
  });
}
