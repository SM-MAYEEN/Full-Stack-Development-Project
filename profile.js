document.addEventListener('DOMContentLoaded', async () => {
  const profileContent = document.getElementById('profile-content');
  const logoutButton = document.getElementById('logout-button');

  const savedUser = localStorage.getItem('loggedUser');
  if (!savedUser) {
    profileContent.innerHTML = `
      <p class="text-gray-700">You are not logged in.</p>
      <a href="login.html" class="text-green-600 hover:text-green-800 font-semibold">Login here</a>
    `;
    logoutButton.style.display = 'none';
    return;
  }

  const user = JSON.parse(savedUser);
  if (!user.email) {
    profileContent.innerHTML = `
      <p class="text-gray-700">You are not logged in.</p>
      <a href="login.html" class="text-green-600 hover:text-green-800 font-semibold">Login here</a>
    `;
    logoutButton.style.display = 'none';
    return;
  }

  try {
    const response = await fetch(`/api/profile?email=${encodeURIComponent(user.email)}`);
    const result = await response.json();

    if (!result.success) {
      profileContent.innerHTML = `
        <p class="text-gray-700">Unable to load profile: ${result.message}</p>
        <a href="login.html" class="text-green-600 hover:text-green-800 font-semibold">Login again</a>
      `;
      logoutButton.style.display = 'none';
      return;
    }

    const profile = result.user;
    const created = profile.created_at ? new Date(profile.created_at).toLocaleString() : 'Unknown';

    profileContent.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h2 class="text-xl font-semibold text-gray-800">Name</h2>
          <p class="text-gray-700">${profile.name}</p>
        </div>
        <div>
          <h2 class="text-xl font-semibold text-gray-800">Email</h2>
          <p class="text-gray-700">${profile.email}</p>
        </div>
        <div class="md:col-span-2">
          <h2 class="text-xl font-semibold text-gray-800">Joined</h2>
          <p class="text-gray-700">${created}</p>
        </div>
      </div>
    `;
  } catch (error) {
    console.error(error);
    profileContent.innerHTML = `
      <p class="text-gray-700">Unable to load profile at this time.</p>
      <a href="login.html" class="text-green-600 hover:text-green-800 font-semibold">Login again</a>
    `;
    logoutButton.style.display = 'none';
  }

  logoutButton.addEventListener('click', () => {
    localStorage.removeItem('loggedUser');
    window.location.href = 'login.html';
  });
});
