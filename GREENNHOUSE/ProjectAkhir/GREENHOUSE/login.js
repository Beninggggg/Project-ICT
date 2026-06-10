/*LOGIN*/
const wrapper = document.querySelector('.wrapper');
const registerlink = document.querySelector('.register-link');
const loginlink = document.querySelector('.login-link');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginMessage = document.getElementById('login-message');
const registerMessage = document.getElementById('register-message');
const backendBaseUrl = (window.APP_CONFIG && window.APP_CONFIG.backendBaseUrl) || '../sistemiot';

registerlink.onclick = () => {
    wrapper.classList.add('active');
}

loginlink.onclick = () => {
    wrapper.classList.remove('active');
}

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(loginForm);
    const submitButton = loginForm.querySelector('button[type="submit"]');

    loginMessage.classList.remove('success');
    loginMessage.textContent = 'Memproses login...';
    submitButton.disabled = true;

    try {
        const response = await fetch(`${backendBaseUrl}/api/login.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: formData.get('email'),
                password: formData.get('password')
            })
        });

        const payload = await response.json();

        if (!payload.success) {
            throw new Error(payload.message || 'Login gagal');
        }

        localStorage.setItem('greenhouse_user', JSON.stringify(payload.user));
        loginMessage.classList.add('success');
        loginMessage.textContent = 'Login berhasil, membuka dashboard...';
        window.location.href = 'Dashbroad.html';
    } catch (error) {
        loginMessage.textContent = error.message;
    } finally {
        submitButton.disabled = false;
    }
});

registerForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(registerForm);
    const submitButton = registerForm.querySelector('button[type="submit"]');

    registerMessage.classList.remove('success');
    registerMessage.textContent = 'Memproses registrasi...';
    submitButton.disabled = true;

    try {
        const response = await fetch(`${backendBaseUrl}/api/register.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                fullname: formData.get('fullname'),
                email: formData.get('email'),
                password: formData.get('password')
            })
        });

        const payload = await response.json();

        if (!payload.success) {
            throw new Error(payload.message || 'Registrasi gagal');
        }

        registerMessage.classList.add('success');
        registerMessage.textContent = 'Registrasi berhasil. Silakan login.';
        registerForm.reset();

        setTimeout(() => {
            wrapper.classList.remove('active');
            loginMessage.classList.add('success');
            loginMessage.textContent = 'Akun berhasil dibuat. Silakan login.';
        }, 900);
    } catch (error) {
        registerMessage.textContent = error.message;
    } finally {
        submitButton.disabled = false;
    }
});
