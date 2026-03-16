(function () {
	var searchInput = document.getElementById("site-search");
	var searchButton = document.querySelector(".search-btn");
	var searchStatus = document.getElementById("search-status");
	var searchWrap = document.querySelector(".search");
	var searchableElements = Array.from(document.querySelectorAll(".logo span, nav a, .hero-content, .about-card, .contact-card, .cta, .btn"));
	var searchableRoutes = [
		{ title: "Home", url: "main.html", keywords: ["home", "start", "first page"] },
		{ title: "About", url: "about.html", keywords: ["about", "profile", "bio", "introduction"] },
		{ title: "Services", url: "service.html", keywords: ["service", "services", "hire", "project", "ai", "ml", "web"] },
		{ title: "Service Contact Form", url: "service.html#service-contact", keywords: ["form", "submit", "contact form", "hire me"] },
		{ title: "Portfolio", url: "portfolio.html", keywords: ["portfolio", "projects", "work", "showcase"] },
		{ title: "Resume", url: "myresume.html", keywords: ["resume", "cv", "my resume"] },
		{ title: "Main Contact", url: "main.html#contact", keywords: ["contact", "phone", "email", "whatsapp"] }
	];

	var searchResults = null;

	if (searchWrap) {
		searchResults = document.createElement("div");
		searchResults.className = "search-results";
		searchWrap.appendChild(searchResults);
	}

	if (!searchInput || !searchButton || !searchStatus) {
		return;
	}

	function escapeRegExp(text) {
		return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	}

	function clearHighlights() {
		var highlights = document.querySelectorAll("mark.search-hit");
		highlights.forEach(function (mark) {
			var textNode = document.createTextNode(mark.textContent || "");
			mark.replaceWith(textNode);
		});
		searchableElements.forEach(function (element) {
			element.normalize();
		});
	}

	function highlightInElement(element, regex) {
		var matches = 0;
		var walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
		var nodes = [];

		while (walker.nextNode()) {
			var node = walker.currentNode;
			if (node.nodeValue && node.nodeValue.trim()) {
				nodes.push(node);
			}
		}

		nodes.forEach(function (node) {
			var value = node.nodeValue;
			if (!value || !regex.test(value)) {
				regex.lastIndex = 0;
				return;
			}
			regex.lastIndex = 0;

			var fragment = document.createDocumentFragment();
			var lastIndex = 0;
			var match;

			while ((match = regex.exec(value)) !== null) {
				var start = match.index;
				var end = regex.lastIndex;
				if (start > lastIndex) {
					fragment.appendChild(document.createTextNode(value.slice(lastIndex, start)));
				}
				var mark = document.createElement("mark");
				mark.className = "search-hit";
				mark.textContent = value.slice(start, end);
				fragment.appendChild(mark);
				lastIndex = end;
				matches += 1;
			}

			if (lastIndex < value.length) {
				fragment.appendChild(document.createTextNode(value.slice(lastIndex)));
			}

			node.parentNode.replaceChild(fragment, node);
		});

		return matches;
	}

	function setStatus(message) {
		searchStatus.textContent = message;
		if (message) {
			searchStatus.classList.add("visible");
		} else {
			searchStatus.classList.remove("visible");
		}
	}

	function clearSuggestions() {
		if (!searchResults) {
			return;
		}
		searchResults.innerHTML = "";
		searchResults.classList.remove("visible");
	}

	function getRouteMatches(query) {
		var q = query.toLowerCase();
		return searchableRoutes.filter(function (route) {
			if (route.title.toLowerCase().indexOf(q) !== -1) {
				return true;
			}
			return route.keywords.some(function (keyword) {
				return keyword.indexOf(q) !== -1 || q.indexOf(keyword) !== -1;
			});
		});
	}

	function showSuggestions(routes) {
		if (!searchResults) {
			return;
		}
		searchResults.innerHTML = "";
		if (!routes.length) {
			searchResults.classList.remove("visible");
			return;
		}

		routes.slice(0, 6).forEach(function (route) {
			var button = document.createElement("button");
			button.type = "button";
			button.className = "search-result-item";
			button.textContent = route.title;
			button.addEventListener("click", function () {
				window.location.href = route.url;
			});
			searchResults.appendChild(button);
		});

		searchResults.classList.add("visible");
	}

	function runSearch() {
		var query = searchInput.value.trim();
		var routeMatches = getRouteMatches(query);
		clearHighlights();
		clearSuggestions();

		if (!query) {
			setStatus("");
			return;
		}

		if (routeMatches.length > 0) {
			window.location.href = routeMatches[0].url;
			return;
		}

		if (searchableElements.length === 0) {
			setStatus("No results found");
			return;
		}

		var regex = new RegExp(escapeRegExp(query), "gi");
		var totalMatches = 0;

		searchableElements.forEach(function (element) {
			totalMatches += highlightInElement(element, regex);
		});

		var firstMatch = document.querySelector("mark.search-hit");
		if (firstMatch) {
			firstMatch.scrollIntoView({ behavior: "smooth", block: "center" });
		}

		if (totalMatches > 0) {
			setStatus("Found " + totalMatches + " match" + (totalMatches === 1 ? "" : "es"));
		} else {
			setStatus("No results found");
		}
	}

	searchButton.addEventListener("click", runSearch);
	document.addEventListener("click", function (event) {
		if (!searchWrap || searchWrap.contains(event.target)) {
			return;
		}
		clearSuggestions();
	});
	searchInput.addEventListener("keydown", function (event) {
		if (event.key === "Enter") {
			event.preventDefault();
			runSearch();
		}
	});
	searchInput.addEventListener("input", function () {
		var query = searchInput.value.trim();
		if (!query) {
			clearHighlights();
			clearSuggestions();
			setStatus("");
			return;
		}

		showSuggestions(getRouteMatches(query));
		setStatus("");
	});
})();
