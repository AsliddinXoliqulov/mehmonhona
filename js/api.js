;(function () {
	function normalizePath(p) {
		if (!p || typeof p !== 'string') return '/Products'
		var s = p.trim()
		if (!s.startsWith('/')) s = '/' + s
		return s
	}

	function productPathsToTry() {
		var cfg = normalizePath(window.APP_CONFIG.productsPath || '/products')
		var candidates = [cfg, '/products', '/Products', '/product', '/Product']
		var seen = {}
		var out = []

		candidates.forEach(function (p) {
			if (!seen[p]) {
				seen[p] = true
				out.push(p)
			}
		})

		return out
	}

	function fetchHotelsJson() {
		var paths = productPathsToTry()
		var base = window.APP_CONFIG.apiBase.replace(/\/$/, '')

		function tryIndex(i) {
			if (i >= paths.length) {
				return Promise.reject(
					new Error(
						'404: Mehmonxonalar endpoint topilmadi. MockAPI dashboardda resurs nomini tekshiring.',
					),
				)
			}

			var url = base + paths[i]

			return fetch(url).then(function (res) {
				if (res.ok) return res.json()
				if (res.status === 404) return tryIndex(i + 1)
				throw new Error('Mehmonxonalar yuklanmadi (' + res.status + ')')
			})
		}

		return tryIndex(0)
	}

	function usersUrl() {
		var base = window.APP_CONFIG.apiBase.replace(/\/$/, '')
		var path = window.APP_CONFIG.usersPath.startsWith('/')
			? window.APP_CONFIG.usersPath
			: '/' + window.APP_CONFIG.usersPath
		return base + path
	}

	function normalizeHotelsField(raw) {
		if (raw == null) return []
		if (Array.isArray(raw)) return raw

		if (typeof raw === 'string') {
			var s = raw.trim()
			if (!s) return []

			try {
				var parsed = JSON.parse(s)
				return Array.isArray(parsed) ? parsed : []
			} catch (e) {
				return []
			}
		}

		return []
	}

	function getHotelsFromProductRow(row) {
		if (!row || typeof row !== 'object') return []

		var raw =
			row.hotels != null
				? row.hotels
				: row.Hotels != null
					? row.Hotels
					: row.hotelList != null
						? row.hotelList
						: null

		return normalizeHotelsField(raw)
	}

	function flattenHotelsFromProductsResponse(apiData) {
		var hotels = []

		if (apiData == null) return hotels

		if (!Array.isArray(apiData) && typeof apiData === 'object') {
			var single = getHotelsFromProductRow(apiData)
			if (single.length) return single.slice()
			if (apiData.name && Array.isArray(apiData.rooms)) hotels.push(apiData)
			return hotels
		}

		if (Array.isArray(apiData)) {
			apiData.forEach(function (item) {
				if (!item || typeof item !== 'object') return

				var inner = getHotelsFromProductRow(item)

				if (inner.length) {
					hotels = hotels.concat(inner)
				} else if (item.name != null) {
					hotels.push(item)
				}
			})
		}

		return hotels
	}

	function parseHotelsFromProductsPayload(data) {
		var hotels = flattenHotelsFromProductsResponse(data)

		return hotels.map(function (h) {
			var id = h.id
			if (typeof id === 'string' && /^\d+$/.test(id)) id = Number(id)
			return Object.assign({}, h, { id: id })
		})
	}

	function fetchHotels() {
		return fetchHotelsJson().then(parseHotelsFromProductsPayload)
	}

	function fetchAllUsers() {
		return fetch(usersUrl()).then(function (res) {
			if (!res.ok) throw new Error('Userlarni olishda xatolik')
			return res.json()
		})
	}

	function fetchUsersByEmail(email) {
		var q = encodeURIComponent(email)

		return fetch(usersUrl() + '?email=' + q)
			.then(function (res) {
				if (!res.ok) throw new Error('So‘rov xatosi')
				return res.json()
			})
			.then(function (data) {
				var list = Array.isArray(data) ? data : data ? [data] : []

				if (list.length) {
					var lowerEmail = String(email).toLowerCase()
					return list.filter(function (u) {
						return u && String(u.email).toLowerCase() === lowerEmail
					})
				}

				return fetchAllUsers().then(function (all) {
					if (!Array.isArray(all)) return []
					var lower = String(email).toLowerCase()

					return all.filter(function (u) {
						return u && String(u.email).toLowerCase() === lower
					})
				})
			})
	}

	function registerUser(payload) {
		return fetch(usersUrl(), {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(payload),
		}).then(function (res) {
			if (!res.ok) throw new Error('Ro‘yxatdan o‘tish muvaffaqiyatsiz')
			return res.json()
		})
	}

	function deleteUser(id) {
		return fetch(usersUrl() + '/' + id, {
			method: 'DELETE',
		}).then(function (res) {
			if (!res.ok) throw new Error('Userni o‘chirishda xatolik')
			return res.json()
		})
	}

	function deleteAllUsers() {
		return fetchAllUsers().then(function (users) {
			if (!Array.isArray(users) || !users.length) return []

			return Promise.all(
				users.map(function (user) {
					return deleteUser(user.id)
				}),
			)
		})
	}

	window.Api = {
		fetchHotels: fetchHotels,
		fetchAllUsers: fetchAllUsers,
		fetchUsersByEmail: fetchUsersByEmail,
		registerUser: registerUser,
		deleteUser: deleteUser,
		deleteAllUsers: deleteAllUsers,
		usersUrl: usersUrl,
	}
})()