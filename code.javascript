// pages/index.js
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const categories = ['general', 'business', 'entertainment', 'health', 'science', 'sports', 'technology'];

export default function Home() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('general');
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      const res = await fetch(`/api/news?category=${category}&query=${query}&page=${page}`);
      const data = await res.json();
      if (data.length > 0) {
        setNews((prev) => [...prev, ...data]);
        setHasMore(data.length > 0);
      }
      setLoading(false);
    };

    fetchNews();
  }, [page, category, query]);

  const handleScroll = () => {
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 200 && hasMore && !loading) {
      setPage((prev) => prev + 1);
    }
  };

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMore, loading]);

  const handleSearch = (e) => {
    setQuery(e.target.value);
    setPage(1);
    setNews([]);
  };

  if (loading && page === 1) {
    return <div className="text-center text-xl mt-10">⏳ جاري تحميل الأخبار...</div>;
  }

  if (news.length === 0) {
    return <div className="text-center text-xl mt-10">لا توجد أخبار حالياً</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Nine News 📰</h1>
        <input
          type="text"
          placeholder="بحث..."
          value={query}
          onChange={handleSearch}
          className="border rounded p-2"
        />
      </header>
      <nav className="mb-4">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setCategory(cat);
              setPage(1);
              setNews([]);
            }}
            className={`mr-2 p-2 rounded ${category === cat ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </nav>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {news.map((article, index) => (
          <motion.div
            key={index}
            className="bg-white rounded-lg shadow-lg p-4 transition-transform transform hover:scale-105"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {article.urlToImage && (
              <img src={article.urlToImage} alt={article.title} className="w-full h-48 object-cover rounded-t-lg" />
            )}
            <h2 className="text-xl font-semibold mt-2">{article.title}</h2>
            <p className="text-gray-700 mt-2">{article.description}</p>
            <p className="text-gray-500 text-sm mt-1">{article.source.name} - {new Date(article.publishedAt).toLocaleDateString()}</p>
            <a href={article.url} target="_blank" rel="noopener noreferrer" className="text-blue-500 mt-4 inline-block">
              قراءة المزيد
            </a>
          </motion.div>
        ))}
      </div>
      {loading && <div className="text-center mt-4">⏳ جاري تحميل المزيد...</div>}
    </div>
  );
}
