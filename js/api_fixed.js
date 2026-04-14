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
						'404: Mehmonxonalar endpoint topilmadi. MockAPI dashboardda resurs nomini tekshiring (masalan: products yoki Products) va `js/config.js` dagi productsPath ni shu nomga mos qiling.',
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
		const base = window.APP_CONFIG.apiBase.replace(/\/$/, '')
		const path = window.APP_CONFIG.usersPath.startsWith('/')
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
				var parsed = JSON.parse(raw)
				return Array.isArray(parsed) ? parsed : []
			} catch (e) {
				return []
			}
		}
		return []
	}

	/** Product qatoridan ichki mehmonxonalar massivini olish (maydon nomlari farq qilishi mumkin). */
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

	/**
	 * MockAPI /Products javobi odatda shunday:
	 * [ { "id": "...", "hotels": [ { mehmonxona }, ... ] } ]
	 * Avval tashqi massivni aylanib, har bir elementdan `hotels` ichidagi ro'yxatni yig'amiz.
	 */
	function flattenHotelsFromProductsResponse(apiData) {
		var hotels = []

		if (apiData == null) return hotels

		// Bitta obyekt: { "hotels": [ ... ] }
		if (!Array.isArray(apiData) && typeof apiData === 'object') {
			var single = getHotelsFromProductRow(apiData)
			if (single.length) return single.slice()
			if (apiData.name && Array.isArray(apiData.rooms)) hotels.push(apiData)
			return hotels
		}

		// Massiv: [ { "hotels": [ ... ] }, ... ] yoki to'g'ridan-to'g'ri mehmonxona obyektlari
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

	function fetchUsersByEmail(email) {
		// MockAPI query-param bilan muammo bo'lishi mumkin, shuning uchun har doim /users dan olib filter qilamiz
		return fetch(usersUrl())
			.then(function (r) {
				if (!r.ok) return []
				return r.json()
			})
			.then(function (all) {
				if (!Array.isArray(all)) return []
				var lower = String(email).toLowerCase()
				return all.filter(function (u) {
					return u && String(u.email).toLowerCase() === lower
				})
			})
	}

	function registerUser(payload) {
		return fetch(usersUrl(), {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(payload),
		}).then(function (res) {
			if (!res.ok) throw new Error("Ro'yxatdan o'tish muvaffaqiyatsiz")
			return res.json()
		})
	}

	window.Api = {
		fetchHotels: fetchHotels,
		fetchUsersByEmail: fetchUsersByEmail,
		registerUser: registerUser,
		usersUrl: usersUrl,
	}
})()
