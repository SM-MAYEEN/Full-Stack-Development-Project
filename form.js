document.addEventListener('DOMContentLoaded', () => {
  // If the page is opened via file://, prefer localhost server for API calls
  const _baseApi = window.location.protocol === 'file:' ? 'http://localhost:3000' : '';

  function handleForm(formId, endpoint, successRedirect, successMessage) {
    const form = document.getElementById(formId);
    if (!form) return;

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());

      if (formId === 'registerForm' && data.password !== data.confirmPassword) {
        alert('Passwords do not match.');
        return;
      }

      try {
        const url = _baseApi + endpoint;
        console.log('[form] Submitting', { formId, url, data });
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });

        const result = await response.json();
        console.log('[form] Response', result);

        if (!result.success) {
          alert(result.message || 'An error occurred.');
          return;
        }

        if (formId === 'loginForm') {
          const loggedUser = result.user || { email: data.email, name: data.name || '' };
          localStorage.setItem('loggedUser', JSON.stringify(loggedUser));
        }

        alert(successMessage);

        if (successRedirect) {
          window.location.href = successRedirect;
        } else {
          form.reset();
        }
      } catch (error) {
        console.error('[form] Fetch error', error);
        alert('Unable to send request via fetch. Falling back to normal form submit.');

        // Fallback: set form action to the API URL and submit natively (sends urlencoded form data)
        try {
          form.action = url;
          form.method = 'POST';
          // Remove our listener temporarily would be complex; calling submit() does not trigger 'submit' event listener.
          form.submit();
        } catch (e) {
          console.error('[form] Fallback submit failed', e);
          alert('Fallback submit failed. See console for details.');
        }
      }
    });
  }

  handleForm('registerForm', '/api/register', 'login.html', 'Registered successfully! Please login.');
  handleForm('loginForm', '/api/login', 'profile.html', 'Login successful! Redirecting to your profile...');
  handleForm('contactForm', '/api/contact', null, 'Your message was sent successfully!');
});
