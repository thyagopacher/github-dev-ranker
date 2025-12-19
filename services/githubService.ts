
export interface FileNode {
  path: string;
  size: number;
  type: 'blob' | 'tree';
}

export interface RepoSummary {
  name: string;
  description: string;
  languages: Record<string, number>;
  topics: string[];
  stars: number;
  tree?: FileNode[];
}

export interface UserProfileData {
  username: string;
  avatarUrl: string;
  bio: string;
  publicRepos: number;
  repos: RepoSummary[];
}

export const fetchGithubProfile = async (username: string): Promise<UserProfileData> => {
  const baseUrl = `https://api.github.com/users/${username}`;
  
  const handleResponse = async (res: Response) => {
    if (res.status === 403) {
      throw new Error('Limite de requisições do GitHub excedido. Tente novamente em alguns minutos ou use uma rede diferente.');
    }
    if (res.status === 404) {
      throw new Error(`Usuário "${username}" não encontrado no GitHub.`);
    }
    if (!res.ok) {
      throw new Error('Erro ao conectar com o GitHub. Tente novamente.');
    }
    return res.json();
  };

  try {
    const userRes = await fetch(baseUrl);
    const userData = await handleResponse(userRes);

    const reposRes = await fetch(`${baseUrl}/repos?per_page=12&sort=stargazers`);
    const reposData = await handleResponse(reposRes);

    // Processamos os repositórios em sequência ou pequenos grupos para não estourar o limite instantaneamente
    const repos: RepoSummary[] = [];
    
    for (let i = 0; i < reposData.length; i++) {
      const repo = reposData[i];
      
      // Buscamos linguagens apenas para os repositórios principais para economizar requests
      let languages = {};
      if (i < 8) {
        try {
          const langRes = await fetch(repo.languages_url);
          if (langRes.ok) languages = await langRes.json();
        } catch (e) { /* ignore individual repo lang error */ }
      }

      let tree: FileNode[] = [];
      // Analisamos a estrutura de arquivos apenas dos 3 repositórios mais relevantes
      if (i < 3) {
        try {
          const treeUrl = `https://api.github.com/repos/${username}/${repo.name}/git/trees/${repo.default_branch || 'main'}?recursive=1`;
          const treeRes = await fetch(treeUrl);
          if (treeRes.ok) {
            const treeData = await treeRes.json();
            tree = (treeData.tree || [])
              .filter((f: any) => 
                f.type === 'blob' && 
                !f.path.includes('node_modules') && 
                !f.path.includes('.git') &&
                !f.path.match(/\.(png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot|mp4|pdf)$/i)
              )
              .map((f: any) => ({
                path: f.path,
                size: f.size,
                type: f.type
              }))
              .slice(0, 80); 
          }
        } catch (e) {
          console.warn(`Não foi possível ler a estrutura de ${repo.name}`);
        }
      }

      repos.push({
        name: repo.name,
        description: repo.description || '',
        topics: repo.topics || [],
        stars: repo.stargazers_count,
        languages,
        tree: tree.length > 0 ? tree : undefined
      });
    }

    return {
      username: userData.login,
      avatarUrl: userData.avatar_url,
      bio: userData.bio || '',
      publicRepos: userData.public_repos,
      repos
    };
  } catch (error: any) {
    console.error('GitHub fetch error:', error);
    throw error;
  }
};
