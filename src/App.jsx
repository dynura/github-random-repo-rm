import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function RepoSkeleton() {
  return (
    <div className="w-full border border-mono-light-200 dark:border-mono-dark-200 p-6 bg-mono-light-50 dark:bg-mono-dark-50 rounded-2xl shadow-md animate-pulse space-y-4">
      <div className="flex justify-between items-start">
        <div className="space-y-2 grow">
          <div className="h-3 w-20 bg-mono-light-200 dark:bg-mono-dark-300 rounded" />
          <div className="h-7 w-2/3 bg-mono-light-300 dark:bg-mono-dark-400 rounded" />
        </div>
        <div className="h-5 w-16 bg-mono-light-200 dark:bg-mono-dark-300 rounded-full" />
      </div>
      <div className="space-y-2">
        <div className="h-3 w-full bg-mono-light-200 dark:bg-mono-dark-300 rounded" />
        <div className="h-3 w-5/6 bg-mono-light-200 dark:bg-mono-dark-300 rounded" />
      </div>
      <div className="grid grid-cols-3 gap-3 pt-4 border-t border-mono-light-100 dark:border-mono-dark-200">
        {[1, 2, 3].map((i) => (
          <div key={i} className="p-3 bg-mono-light-base dark:bg-mono-dark-base rounded-xl h-12" />
        ))}
      </div>
    </div>
  );
}

const LANGUAGES = [
  { value: '', label: 'All Languages' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'c++', label: 'C++' },
  { value: 'java', label: 'Java' },
  { value: 'php', label: 'PHP' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'swift', label: 'Swift' },
  { value: 'kotlin', label: 'Kotlin' }
];

// Emergency backup repositories to protect the UI when the GitHub rate limit hits
const BACKUP_REPOS = {
  javascript: [
    { name: 'axios', owner: { login: 'axios' }, html_url: 'https://github.com/axios/axios', description: 'Promise based HTTP client for the browser and node.js', stargazers_count: 104000, forks_count: 10800, open_issues_count: 350, language: 'JavaScript' },
    { name: 'lodash', owner: { login: 'lodash' }, html_url: 'https://github.com/lodash/lodash', description: 'A modern JavaScript utility library delivering modularity, performance, & extras.', stargazers_count: 58000, forks_count: 7000, open_issues_count: 180, language: 'JavaScript' }
  ],
  typescript: [
    { name: 'vscode', owner: { login: 'microsoft' }, html_url: 'https://github.com/microsoft/vscode', description: 'Visual Studio Code editor source tree core infrastructure engine.', stargazers_count: 162000, forks_count: 28000, open_issues_count: 5000, language: 'TypeScript' },
    { name: 'shadcn-ui', owner: { login: 'shadcn' }, html_url: 'https://github.com/shadcn-ui/ui', description: 'Beautifully designed components that you can copy and paste into your apps.', stargazers_count: 72000, forks_count: 5100, open_issues_count: 120, language: 'TypeScript' }
  ],
  python: [
    { name: 'django', owner: { login: 'django' }, html_url: 'https://github.com/django/django', description: 'The Web framework for perfectionists with deadlines.', stargazers_count: 78000, forks_count: 31000, open_issues_count: 900, language: 'Python' },
    { name: 'transformers', owner: { login: 'huggingface' }, html_url: 'https://github.com/huggingface/transformers', description: 'State-of-the-art Machine Learning for Pytorch, TensorFlow, and JAX.', stargazers_count: 132000, forks_count: 25000, open_issues_count: 750, language: 'Python' }
  ],
  general: [
    { name: 'freeCodeCamp', owner: { login: 'freeCodeCamp' }, html_url: 'https://github.com/freeCodeCamp/freeCodeCamp', description: 'freeCodeCamp.org open source codebase and curriculum helper tool.', stargazers_count: 395000, forks_count: 36000, open_issues_count: 200, language: 'JavaScript' }
  ]
};

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [selectedLang, setSelectedLang] = useState('');
  const [repo, setRepo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isBackupData, setIsBackupData] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Reset core layouts immediately when switching drop targets
  useEffect(() => {
    setRepo(null);
    setHasSearched(false);
    setError(null);
    setIsBackupData(false);
  }, [selectedLang]);

  const fetchRandomRepo = async () => {
    setLoading(true);
    setError(null);
    setHasSearched(true);
    setIsBackupData(false);

    try {
      const languageQuery = selectedLang ? `+language:${encodeURIComponent(selectedLang)}` : '';
      const fullQuery = `stars:>50${languageQuery}`;

      const checkResponse = await fetch(
        `https://api.github.com/search/repositories?q=${fullQuery}&per_page=1`,
        { headers: { Accept: 'application/vnd.github.v3+json' } }
      );

      // Gracefully switch to structural backups on rate limits instead of crashing out
      if (!checkResponse.ok) {
        if (checkResponse.status === 403 || checkResponse.status === 429) {
          triggerFallbackBackup();
          return;
        }
        throw new Error("Failed to reach GitHub database infrastructure.");
      }

      const checkData = await checkResponse.json();
      const totalCount = checkData.total_count || 0;

      if (totalCount === 0) {
        throw new Error("No repositories match the specific language parameters.");
      }

      const maxAvailableResults = Math.min(totalCount, 1000); 
      const randomPage = Math.floor(Math.random() * maxAvailableResults) + 1;

      const response = await fetch(
        `https://api.github.com/search/repositories?q=${fullQuery}&per_page=1&page=${randomPage}`,
        { headers: { Accept: 'application/vnd.github.v3+json' } }
      );

      if (!response.ok) {
        triggerFallbackBackup();
        return;
      }

      const data = await response.json();

      if (!data.items || data.items.length === 0) {
        triggerFallbackBackup();
        return;
      }

      setRepo(data.items[0]);
    } catch (err) {
      setError(err.message);
      setRepo(null);
    } finally {
      setLoading(false);
    }
  };

  const triggerFallbackBackup = () => {
    const backupPool = BACKUP_REPOS[selectedLang] || BACKUP_REPOS.general;
    const selectItem = backupPool[Math.floor(Math.random() * backupPool.length)];
    setRepo(selectItem);
    setIsBackupData(true);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-mono-light-base dark:bg-mono-dark-base text-mono-light-950 dark:text-mono-dark-950 flex flex-col justify-between font-sans transition-colors duration-250">
      
      <header className="border-b border-mono-light-200 dark:border-mono-dark-200 px-4 sm:px-6 py-4 flex justify-between items-center bg-mono-light-50 dark:bg-mono-dark-50 z-30">
        <div className="flex items-center gap-2">
          <h1 className="text-lg sm:text-xl font-black uppercase tracking-tight">GitRandom.io</h1>
          <span className="text-[8px] font-bold px-1.5 py-0.5 rounded bg-mono-light-900 text-mono-light-base dark:bg-mono-dark-900 dark:text-mono-dark-base tracking-widest">EXPLORE</span>
        </div>
        <button 
          onClick={() => setDarkMode(!darkMode)} 
          className="border border-mono-light-300 dark:border-mono-dark-300 text-[9px] uppercase font-bold tracking-widest px-2.5 py-1.5 rounded-lg hover:border-mono-light-900 dark:hover:border-mono-dark-950 cursor-pointer"
        >
          {darkMode ? 'Light' : 'Dark'}
        </button>
      </header>

      <main className="grow flex flex-col items-center p-4 sm:p-6 max-w-xl w-full mx-auto justify-start space-y-6">
        
        <div className="w-full flex flex-col sm:flex-row gap-2.5 border border-mono-light-200 dark:border-mono-dark-200 p-4 bg-mono-light-50 dark:bg-mono-dark-50 rounded-2xl shadow-sm">
          <select
            value={selectedLang}
            onChange={(e) => setSelectedLang(e.target.value)}
            className="grow px-3 py-2 border text-xs uppercase tracking-wider rounded-xl border-mono-light-200 dark:border-mono-dark-200 bg-mono-light-base dark:bg-mono-dark-base focus:outline-none focus:border-mono-light-900 dark:focus:border-mono-dark-900 font-bold cursor-pointer"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.value} value={lang.value}>{lang.label}</option>
            ))}
          </select>
          <button 
            onClick={fetchRandomRepo}
            disabled={loading}
            className="px-5 py-2.5 bg-mono-light-900 text-mono-light-base dark:bg-mono-dark-900 dark:text-mono-dark-base text-xs font-bold uppercase tracking-widest rounded-xl hover:bg-mono-light-800 dark:hover:bg-mono-dark-800 transition-colors cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Finding...' : 'Discover Repo'}
          </button>
        </div>

        <div className="w-full relative min-h-[250px]">
          <AnimatePresence mode="wait">
            
            {!hasSearched && !loading && (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="w-full text-center border border-dashed border-mono-light-200 dark:border-mono-dark-200 p-12 rounded-2xl flex flex-col items-center justify-center opacity-40 space-y-2"
              >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <p className="text-[10px] font-bold uppercase tracking-widest">Select target parameters above to start tracking</p>
              </motion.div>
            )}

            {loading && <RepoSkeleton key="loading" />}

            {error && !loading && (
              <motion.div 
                key="error"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="w-full text-center border border-rose-200 text-rose-600 p-6 rounded-2xl text-xs font-bold uppercase tracking-wider bg-rose-50 dark:bg-rose-950/20"
              >
                System Error: {error}
              </motion.div>
            )}

            {repo && !loading && !error && (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="w-full border border-mono-light-200 dark:border-mono-dark-200 p-6 bg-mono-light-50 dark:bg-mono-dark-50 rounded-2xl shadow-md space-y-4 text-left relative"
              >
                {/* Upper Status Line with Badge & Integrated Refresh Element */}
                <div className="flex justify-between items-center w-full">
                  <div className="flex items-center gap-2">
                    <span className="text-[8px] font-black px-1.5 py-0.5 rounded bg-mono-light-200 text-mono-light-900 dark:bg-mono-dark-200 dark:text-mono-dark-900 tracking-widest uppercase">
                      {repo.language || 'Unknown'}
                    </span>
                    {isBackupData && (
                      <span className="text-[8px] font-bold px-1.5 py-0.5 rounded border border-mono-light-300 dark:border-mono-dark-300 text-mono-light-400 uppercase tracking-wide">
                        Offline Cache Mode
                      </span>
                    )}
                  </div>
                  
                  {/* Dedicated Inline Refresh Target */}
                  <button 
                    onClick={fetchRandomRepo}
                    disabled={loading}
                    className="p-1.5 border border-mono-light-200 dark:border-mono-dark-200 hover:border-mono-light-900 dark:hover:border-mono-dark-950 rounded-lg transition-colors cursor-pointer group"
                    title="Refresh Random Repository Selection"
                  >
                    <svg className="w-3.5 h-3.5 transition-transform group-active:rotate-45" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                    </svg>
                  </button>
                </div>

                {/* Primary Repository Identity Block */}
                <div className="flex justify-between items-start gap-4 pt-1">
                  <div className="space-y-0.5 min-w-0">
                    <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight truncate leading-tight">
                      {repo.name}
                    </h2>
                    <p className="text-[10px] opacity-40 font-medium">by {repo.owner.login}</p>
                  </div>
                  
                  <a 
                    href={repo.html_url} 
                    target="_blank" 
                    rel="noreferrer"
                    className="shrink-0 px-3 py-1.5 border border-mono-light-900 dark:border-mono-dark-950 text-[9px] font-bold uppercase tracking-wider rounded-lg hover:bg-mono-light-900 hover:text-mono-light-base dark:hover:bg-mono-dark-950 dark:hover:text-mono-dark-base transition-colors font-sans"
                  >
                    Open Link
                  </a>
                </div>

                <p className="text-xs font-medium leading-relaxed opacity-80 min-h-[40px] break-words">
                  {repo.description || "No explicit descriptive manifest provided for this project repository entry."}
                </p>

                <div className="grid grid-cols-3 gap-3 pt-4 border-t border-mono-light-200 dark:border-mono-dark-200">
                  <div className="p-3 border border-mono-light-100 dark:border-mono-dark-200 bg-mono-light-base dark:bg-mono-dark-base rounded-xl">
                    <p className="text-[8px] font-bold tracking-wider opacity-40 uppercase">Stars</p>
                    <p className="text-sm font-black mt-0.5">{repo.stargazers_count.toLocaleString()}</p>
                  </div>
                  <div className="p-3 border border-mono-light-100 dark:border-mono-dark-200 bg-mono-light-base dark:bg-mono-dark-base rounded-xl">
                    <p className="text-[8px] font-bold tracking-wider opacity-40 uppercase">Forks</p>
                    <p className="text-sm font-black mt-0.5">{repo.forks_count.toLocaleString()}</p>
                  </div>
                  <div className="p-3 border border-mono-light-100 dark:border-mono-dark-200 bg-mono-light-base dark:bg-mono-dark-base rounded-xl">
                    <p className="text-[8px] font-bold tracking-wider opacity-40 uppercase">Issues</p>
                    <p className="text-sm font-black mt-0.5">{repo.open_issues_count.toLocaleString()}</p>
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>

      <footer className="border-t border-mono-light-200 dark:border-mono-dark-200 px-4 py-4 text-center text-[9px] tracking-widest uppercase opacity-40 bg-mono-light-50 dark:bg-mono-dark-50">
        Engine Query Node via GitHub Ecosystem REST Framework API
      </footer>
    </div>
  );
}