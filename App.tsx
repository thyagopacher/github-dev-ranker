
import React, { useState } from 'react';
import { fetchGithubProfile, UserProfileData } from './services/githubService';
import { analyzeProfile } from './services/geminiService';
import { AnalysisResult, SeniorityLevel } from './types';
import CategoryCard from './components/CategoryCard';
import ProgressBar from './components/ProgressBar';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, RadarProps
} from 'recharts';

// Icons
const CodeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>;
const DbIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/></svg>;
const InfraIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"/><rect x="2" y="14" width="20" height="8" rx="2" ry="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>;
const ArchIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>;
const StarIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
const UserIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const AlertTriangle = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>;

const App: React.FC = () => {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<(AnalysisResult & { profile: UserProfileData }) | null>(null);
  const [loadingStep, setLoadingStep] = useState('');

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUsername = username.trim().replace('@', '');
    if (!cleanUsername) return;

    setLoading(true);
    setError(null);
    setResult(null);
    
    try {
      setLoadingStep(`Conectando ao GitHub para analisar @${cleanUsername}...`);
      const profile = await fetchGithubProfile(cleanUsername);
      
      setLoadingStep(`Auditando arquitetura e complexidade de código...`);
      const analysis = await analyzeProfile(profile);
      
      setResult({ ...analysis, profile });
    } catch (err: any) {
      setError(err.message || 'Ocorreu um erro inesperado na análise.');
    } finally {
      setLoading(false);
      setLoadingStep('');
    }
  };

  const getSeniorityColor = (seniority: SeniorityLevel) => {
    switch (seniority) {
      case SeniorityLevel.SENIOR: return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.1)]';
      case SeniorityLevel.PLENO: return 'text-orange-400 border-orange-500/30 bg-orange-500/10 shadow-[0_0_15px_rgba(249,115,22,0.1)]';
      default: return 'text-rose-400 border-rose-500/30 bg-rose-500/10 shadow-[0_0_15px_rgba(244,63,94,0.1)]';
    }
  };

  const getChartData = (res: AnalysisResult) => {
    return [
      { subject: 'Domínio', A: res.languages.length ? res.languages.reduce((a,b) => a+b.score,0)/res.languages.length : 0, fullMark: 100 },
      { subject: 'Modularidade', A: res.complexity.modularization, fullMark: 100 },
      { subject: 'Arquitetura', A: res.architecture.length ? res.architecture.reduce((a,b) => a+b.score,0)/res.architecture.length : 0, fullMark: 100 },
      { subject: 'Testes', A: res.complexity.testCoverage, fullMark: 100 },
      { subject: 'Geral', A: res.overallScore, fullMark: 100 },
    ];
  };

  return (
    <div className="min-h-screen bg-slate-950 p-4 md:p-8 font-sans selection:bg-blue-500/30 text-slate-200">
      <header className="max-w-6xl mx-auto mb-12 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-slate-800 bg-slate-900/50 text-xs font-medium text-slate-400 mb-4">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Auditoria de Senioridade & Arquitetura
        </div>
        <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-100 via-slate-400 to-slate-200 mb-4 tracking-tighter">
          GitHub Dev Ranker
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto mb-8 text-sm md:text-base">
          Análise baseada em organização de arquivos, cobertura de testes, padrões arquiteturais e complexidade de código.
        </p>

        <form onSubmit={handleAnalyze} className="max-w-md mx-auto relative group">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none group-focus-within:text-blue-500 transition-colors">
            <UserIcon />
          </div>
          <input
            type="text"
            placeholder="Seu username do GitHub"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-12 pr-32 py-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-xl group-hover:border-slate-700"
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-2 top-2 bottom-2 px-6 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white rounded-xl font-semibold transition-all flex items-center gap-2 shadow-lg"
          >
            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : 'Rankear'}
          </button>
        </form>

        {error && (
          <div className="mt-6 p-5 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-400 text-sm max-w-md mx-auto flex flex-col items-center gap-3 animate-in slide-in-from-top-4">
            <div className="flex items-center gap-2 font-bold uppercase tracking-widest text-[10px]">
              <AlertTriangle /> Erro Detectado
            </div>
            <p className="text-center leading-relaxed font-medium">{error}</p>
            {error.includes('Limite') && (
              <p className="text-[10px] opacity-70 italic">Dica: A API do GitHub permite apenas 60 consultas por hora para usuários não autenticados.</p>
            )}
          </div>
        )}
      </header>

      {loading && (
        <div className="max-w-6xl mx-auto flex flex-col items-center justify-center py-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="relative mb-8">
            <div className="w-20 h-20 border-4 border-blue-500/10 border-t-blue-500 rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center text-blue-500">
               <ArchIcon />
            </div>
          </div>
          <p className="text-slate-200 font-medium text-lg tracking-tight">{loadingStep}</p>
          <p className="text-slate-500 text-sm mt-2">Mapeando repositórios e estruturas de pastas...</p>
        </div>
      )}

      {result && (
        <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in zoom-in-95 duration-700 pb-20">
          <section className="lg:col-span-8 space-y-6">
            <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 md:p-10 shadow-2xl backdrop-blur-sm relative overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div className="flex items-center gap-6">
                  <img src={result.profile.avatarUrl} className="w-24 h-24 rounded-3xl border-2 border-slate-700 shadow-2xl" alt={result.profile.username} />
                  <div>
                    <h2 className="text-3xl font-black text-white tracking-tight">{result.profile.username}</h2>
                    <p className="text-slate-400 text-sm max-w-xs mt-1 leading-snug">{result.profile.bio}</p>
                    <div className="flex items-center gap-3 mt-4">
                       <span className="px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                         {result.profile.publicRepos} Repositórios Públicos
                       </span>
                    </div>
                  </div>
                </div>
                
                <div className={`px-8 py-5 rounded-3xl border-2 flex flex-col items-center justify-center min-w-[180px] ${getSeniorityColor(result.seniority)}`}>
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-50 mb-1">Status de Rank</span>
                  <span className="text-4xl font-black italic tracking-tighter">{result.seniority}</span>
                </div>
              </div>

              <div className="mb-10 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-4">
                  <div className="p-3 bg-emerald-500 text-white rounded-xl shadow-lg shadow-emerald-500/20">
                    <StarIcon />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Maior Domínio</p>
                    <p className="text-lg font-bold text-white leading-tight">{result.primaryExpertise}</p>
                  </div>
                </div>
                <div className="p-5 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-center gap-4">
                  <div className="p-3 bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-500/20">
                    <ArchIcon />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Score Arquitetural</p>
                    <p className="text-lg font-bold text-white leading-tight">{(result.complexity.fileSeparation + result.complexity.modularization)/2}% Equilibrado</p>
                  </div>
                </div>
              </div>

              {result.complexity.spaghettiWarning.length > 0 && (
                <div className="mb-8 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl">
                  <div className="flex items-center gap-2 mb-3 text-rose-400">
                    <AlertTriangle />
                    <h4 className="text-xs font-black uppercase tracking-widest">Alertas de Complexidade (God Files)</h4>
                  </div>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {result.complexity.spaghettiWarning.map((file, i) => (
                      <li key={i} className="text-[10px] text-rose-300 bg-rose-950/30 px-3 py-2 rounded-lg border border-rose-900/50 truncate font-mono">
                        {file}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-[10px] text-rose-400 italic font-medium opacity-80">
                    Nota: Arquivos monolíticos com milhares de linhas sugerem baixa coesão e penalizaram seu score.
                  </p>
                </div>
              )}

              <div className="mb-10">
                <h3 className="text-white font-black text-sm uppercase tracking-widest mb-4 flex items-center gap-2">
                   <div className="w-1 h-4 bg-blue-500 rounded-full"></div>
                   Resumo da Análise
                </h3>
                <p className="text-slate-400 leading-relaxed italic border-l-4 border-slate-700 pl-5 py-3 text-sm md:text-base bg-slate-800/10 rounded-r-2xl">
                  "{result.summary}"
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center border-t border-slate-800/50 pt-10">
                <div className="space-y-6">
                  <h3 className="text-slate-300 font-black text-[10px] uppercase tracking-[0.2em]">Métricas Estruturais</h3>
                  <div className="space-y-4">
                    <ProgressBar label="Modularização" score={result.complexity.modularization} />
                    <ProgressBar label="Separação de Arquivos" score={result.complexity.fileSeparation} />
                    <ProgressBar label="Cultura de Testes" score={result.complexity.testCoverage} />
                    <ProgressBar label="Padrões Clean" score={result.overallScore} />
                  </div>
                </div>

                <div className="relative">
                   <div className="h-[280px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={getChartData(result)}>
                          <PolarGrid stroke="#334155" />
                          <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 'bold' }} />
                          <Radar
                            name="Skill"
                            dataKey="A"
                            stroke="#3b82f6"
                            fill="#3b82f6"
                            fillOpacity={0.4}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                   </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CategoryCard title="Tech Stack" skills={result.languages} icon={<CodeIcon />} />
              <CategoryCard title="Arquitetura" skills={result.architecture} icon={<ArchIcon />} />
              <CategoryCard title="Infraestrutura" skills={result.infrastructure} icon={<InfraIcon />} />
              <CategoryCard title="Persistência" skills={result.databases} icon={<DbIcon />} />
            </div>
          </section>

          <aside className="lg:col-span-4 space-y-6">
             <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 sticky top-8 shadow-2xl">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-8 border-b border-slate-800 pb-4">Plano de Evolução</h3>
                
                <ul className="space-y-5">
                  {result.recommendations.map((rec, i) => (
                    <li key={i} className="text-xs text-slate-300 flex gap-4 group">
                      <span className="shrink-0 w-6 h-6 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 font-bold group-hover:bg-blue-500 group-hover:text-white transition-all">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity">{rec}</span>
                    </li>
                  ))}
                </ul>

                <button 
                  onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setUsername(''); setResult(null); setError(null); }}
                  className="w-full mt-10 py-4 px-4 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] transition-all border border-slate-700/50"
                >
                  Nova Auditoria
                </button>
             </div>
          </aside>
        </main>
      )}

      {!loading && !result && (
        <div className="max-w-4xl mx-auto py-24 flex flex-col items-center justify-center opacity-30 grayscale select-none text-center">
          <div className="w-24 h-24 mb-8 text-slate-600 animate-pulse">
             <ArchIcon />
          </div>
          <p className="text-3xl font-black text-slate-300 uppercase tracking-tighter">Ranker Seniority</p>
          <p className="text-sm text-slate-500 mt-3 font-medium max-w-md">O @thyagopacher é um usuário válido. Caso não funcione, o GitHub pode estar bloqueando temporariamente seu IP por excesso de requisições.</p>
        </div>
      )}
      
      <footer className="max-w-6xl mx-auto mt-24 pb-12 text-center border-t border-slate-900/50 pt-10">
        <p className="text-slate-700 text-[10px] font-black uppercase tracking-[0.4em]">
          Engine Analítica Gemini & GitHub API • {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
};

export default App;
