function initCommonUI() {
	var menuToggle = document.getElementById('menuToggle')
	var navLinks = document.getElementById('navLinks')
	var themeToggle = document.getElementById('themeToggle')

	if (menuToggle && navLinks) {
		menuToggle.addEventListener('click', function () {
			navLinks.classList.toggle('open')
		})
	}

	var savedTheme = localStorage.getItem('theme')
	if (savedTheme === 'dark') document.body.classList.add('dark')

	if (themeToggle) {
		themeToggle.addEventListener('click', function () {
			document.body.classList.toggle('dark')
			localStorage.setItem(
				'theme',
				document.body.classList.contains('dark') ? 'dark' : 'light',
			)
		})
	}
}

function showMessage(el, text, isError) {
	el.textContent = text
	el.className = 'form-message ' + (isError ? 'form-error' : 'form-success')
}

document
	.getElementById('registerForm')
	.addEventListener('submit', function (e) {
		e.preventDefault()

		var msg = document.getElementById('formMessage')
		var name = document.getElementById('name').value.trim()
		var email = document.getElementById('email').value.trim()
		var password = document.getElementById('password').value
		var password2 = document.getElementById('password2').value

		if (!name || !email || !password || !password2) {
			showMessage(msg, 'Ism, email va parol majburiy.', true)
			return
		}

		if (password !== password2) {
			showMessage(msg, 'Parollar mos kelmaydi.', true)
			return
		}

		if (password.length < 4) {
			showMessage(msg, 'Parol kamida 4 belgidan iborat bo‘lsin.', true)
			return
		}

		showMessage(msg, 'Yangi user yozilmoqda...', false)

		window.Api.deleteAllUsers()
			.then(function () {
				return window.Api.registerUser({
					name: name,
					email: email,
					password: password,
					avatar:
						'https://cdn.jsdelivr.net/gh/faker-js/assets-person-portrait/male/512/' +
						Math.floor(Math.random() * 100) +
						'.jpg',
				})
			})
			.then(function () {
				showMessage(
					msg,
					'Muvaffaqiyatli! Endi kirish sahifasiga o‘tasiz.',
					false,
				)

				setTimeout(function () {
					window.location.href = 'login.html'
				}, 800)
			})
			.catch(function (err) {
				console.error(err)
				showMessage(
					msg,
					'Ro‘yxatdan o‘tishda yoki userlarni o‘chirishda xatolik bo‘ldi.',
					true,
				)
			})
	})

initCommonUI()
initAuthNav()