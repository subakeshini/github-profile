const usernameInput = document.getElementById('usernameInput');
const profileContainer = document.getElementById('profileContainer');
const reposContainer = document.getElementById('reposContainer');
const errorDiv = document.getElementById('error');

// ========== 1. getUser(username) => Promise ==========
function getUser(username) {
  return fetch(`https://api.github.com/users/${username}`)
    .then(res => {
      if (!res.ok) throw new Error("User not found");
      return res.json();
    });
}

// ========== 2. getRepos(username) ==========
function getRepos(username) {
  return fetch(`https://api.github.com/users/${username}/repos`)
    .then(res => res.json());
}

// ========== 3. getFollowers(username) ==========
function getFollowers(username) {
  return fetch(`https://api.github.com/users/${username}/followers`)
    .then(res => res.json());
}

// ========== 4. Render Profile ==========
function renderProfile(data, followers) {
  profileContainer.innerHTML = `
    <img src="${data.avatar_url}" width="120" style="border-radius: 50%" />
    <h2>${data.name || data.login}</h2>
    <p>${data.bio || "No bio available"}</p>
    <p>👥 Followers: ${data.followers} | Following: ${data.following}</p>
    <p>📦 Public Repos: ${data.public_repos}</p>
    <p>⭐ Followers Loaded: ${followers.length}</p>
  `;
}

// ========== 5. Render Repositories ==========
function renderRepos(repos) {
  reposContainer.innerHTML = `<h3>Repositories</h3>`;
  if (!repos.length) {
    reposContainer.innerHTML += `<p>No public repos found.</p>`;
    return;
  }

  repos.forEach(repo => {
    const card = document.createElement('div');
    card.className = 'repo-card';
    card.innerHTML = `
      <strong><a href="${repo.html_url}" target="_blank">${repo.name}</a></strong><br>
      ⭐ ${repo.stargazers_count} | 🛠️ ${repo.language || 'N/A'}<br>
      <p>${repo.description || ''}</p>
    `;
    reposContainer.appendChild(card);
  });
}

// ========== 6. Search Handler ==========
async function searchProfile() {
  const username = usernameInput.value.trim();
  if (!username) return;

  errorDiv.textContent = '';
  profileContainer.innerHTML = '';
  reposContainer.innerHTML = '';

  try {
    const user = await getUser(username); // await user profile
    const [repos, followers] = await Promise.all([
      getRepos(username),     // parallel fetch
      getFollowers(username)
    ]);

    renderProfile(user, followers);
    renderRepos(repos);

    // Save to localStorage
    localStorage.setItem('lastUser', username);
  } catch (error) {
    errorDiv.textContent = error.message;
  }
}

// ========== 7. Load Cached User on Start ==========
window.onload = () => {
  const lastUser = localStorage.getItem('lastUser');
  if (lastUser) {
    usernameInput.value = lastUser;
    searchProfile();
  }
};
