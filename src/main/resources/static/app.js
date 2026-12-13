const themeList = document.querySelector("#theme-list");
const themeStatus = document.querySelector("#theme-status");
const setsIntro = document.querySelector("#sets-intro");
const setList = document.querySelector("#set-list");
const setsHeading = document.querySelector("#sets-heading");
const form = document.querySelector("#add-form");
const formStatus = document.querySelector("#form-status");
const saveButton = document.querySelector("#save-set");
const themeField = document.querySelector("#set-theme");
const themeMenu = document.querySelector("#theme-menu");
const themeToggle = document.querySelector("#theme-toggle");
const colorButton = document.querySelector("#color-mode");

const FIXED_THEMES = ["Icons", "One Piece", "Botanicals"];
const COLOR_KEY = "lego-color-mode";

let sets = [];
let selectedTheme = "";

function money(value) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(value));
}

function themeKey(theme) {
    return (theme || "No theme").trim().toLowerCase();
}

function themeLabel(theme) {
    const trimmed = (theme || "").trim();
    return trimmed || "No theme";
}

function allThemes() {
    const groups = new Map();
    FIXED_THEMES.forEach((label) => {
        groups.set(themeKey(label), { key: themeKey(label), label, sets: [] });
    });
    sets.forEach((set) => {
        const key = themeKey(set.theme);
        if (!groups.has(key)) {
            groups.set(key, { key, label: themeLabel(set.theme), sets: [] });
        }
        groups.get(key).sets.push(set);
    });
    return [...groups.values()].sort((a, b) => a.label.localeCompare(b.label));
}

function setStatus(element, message, kind) {
    element.textContent = message;
    element.className = kind ? `status ${kind}` : "status";
}

function renderThemes() {
    const themes = allThemes();
    themeList.replaceChildren();
    setStatus(themeStatus, "", "");
    themes.forEach((theme) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "theme-button";
        button.setAttribute("aria-pressed", String(theme.key === selectedTheme));
        button.dataset.theme = theme.key;

        const count = theme.sets.length;
        const countLabel = count === 1 ? "1 set" : `${count} sets`;
        const label = document.createElement("span");
        label.textContent = theme.label;
        const detail = document.createElement("small");
        detail.textContent = countLabel;
        button.append(label, detail);
        button.addEventListener("click", () => selectTheme(theme.key, true));
        themeList.append(button);
    });
    renderThemeMenu();
}

function renderSets() {
    const themes = allThemes();
    const current = themes.find((theme) => theme.key === selectedTheme);

    if (!current) {
        setsIntro.textContent = "Choose a theme above. Each card shows the retail price and your target price.";
        setList.replaceChildren();
        const empty = document.createElement("p");
        empty.className = "empty";
        empty.textContent = "Pick one of the theme buttons to see its sets.";
        setList.append(empty);
        return;
    }

    setsIntro.textContent = `${current.label}. Retail is the listed price. Target is the price you hope to pay.`;
    setList.replaceChildren();

    if (current.sets.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty";
        empty.textContent = `No sets in ${current.label} yet. That theme is filled in under Add a set.`;
        setList.append(empty);
        return;
    }

    const sorted = [...current.sets].sort((a, b) => a.name.localeCompare(b.name));
    sorted.forEach((set) => {
        const card = document.createElement("article");
        card.className = "set-card";

        const title = document.createElement("h3");
        title.textContent = set.name;

        const meta = document.createElement("p");
        meta.className = "meta";
        const pieces = set.pieceCount ? ` · ${set.pieceCount.toLocaleString("en-US")} pieces` : "";
        meta.textContent = `Set ${set.setNumber}${pieces}`;

        const prices = document.createElement("p");
        prices.className = "prices";
        prices.append(document.createTextNode(`Retail ${money(set.msrp)}`));

        if (set.targetPrice != null) {
            prices.append(document.createElement("br"));
            const target = document.createElement("strong");
            target.textContent = `Your target ${money(set.targetPrice)}`;
            prices.append(target);

            const difference = Number(set.msrp) - Number(set.targetPrice);
            if (difference > 0) {
                prices.append(document.createElement("br"));
                const gap = document.createElement("span");
                gap.className = "gap";
                gap.textContent = `${money(difference)} under retail`;
                prices.append(gap);
            }
        } else {
            prices.append(document.createElement("br"));
            const missing = document.createElement("span");
            missing.className = "meta";
            missing.textContent = "No target price yet";
            prices.append(missing);
        }

        card.append(title, meta, prices, storeSearchLinks(set));
        setList.append(card);
    });
}

function storeSearchLinks(set) {
    const legoNumber = set.setNumber.split("-")[0];
    const query = `LEGO ${legoNumber}`;
    const stores = [
        { name: "Amazon", href: `https://www.amazon.com/s?k=${encodeURIComponent(query)}` },
        { name: "Walmart", href: `https://www.walmart.com/search?q=${encodeURIComponent(query)}` },
        { name: "LEGO.com", href: `https://www.lego.com/en-us/search?q=${encodeURIComponent(legoNumber)}` }
    ];
    const group = document.createElement("div");
    group.className = "store-links";

    const label = document.createElement("p");
    label.className = "store-label";
    label.textContent = "Search this set";
    group.append(label);

    const links = document.createElement("div");
    links.className = "store-link-row";
    stores.forEach((store) => {
        const link = document.createElement("a");
        link.href = store.href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = store.name;
        link.setAttribute("aria-label", `Search ${store.name} for ${set.name}`);
        links.append(link);
    });
    group.append(links);

    const note = document.createElement("p");
    note.className = "store-note";
    note.textContent = "Opens a store search. This does not check the price.";
    group.append(note);
    return group;
}

function selectTheme(key, moveFocus) {
    selectedTheme = key;
    const current = allThemes().find((theme) => theme.key === key);
    renderThemes();
    renderSets();
    if (current && current.sets.length === 0) {
        themeField.value = current.label;
        renderThemeMenu();
    }
    closeThemeMenu();
    if (moveFocus) setsHeading.focus();
}

async function loadSets() {
    setStatus(themeStatus, "Loading saved sets…", "");
    const response = await fetch("/api/v1/sets");
    if (!response.ok) throw new Error("Could not load sets");
    sets = await response.json();
    if (selectedTheme && !allThemes().some((theme) => theme.key === selectedTheme)) {
        selectedTheme = "";
    }
    renderThemes();
    renderSets();
}

function fieldValue(id) {
    return document.querySelector(id).value.trim();
}

function showFieldError(message) {
    setStatus(formStatus, message, "error");
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    closeThemeMenu();
    setStatus(formStatus, "", "");

    const setNumber = fieldValue("#set-number");
    const name = fieldValue("#set-name");
    const theme = fieldValue("#set-theme");
    const pieceText = fieldValue("#piece-count");
    const msrpText = fieldValue("#msrp");
    const targetText = fieldValue("#target-price");

    if (!setNumber) return showFieldError("Enter the set number, such as 75192-1.");
    if (!name) return showFieldError("Enter the set name.");
    if (!theme) return showFieldError("Enter a theme, such as Star Wars.");

    const msrp = Number(msrpText);
    if (!msrpText || !Number.isFinite(msrp) || msrp <= 0) {
        return showFieldError("Enter a retail price greater than zero.");
    }

    const body = { setNumber, name, theme, msrp };

    if (pieceText) {
        const pieceCount = Number(pieceText);
        if (!Number.isInteger(pieceCount) || pieceCount <= 0) {
            return showFieldError("Piece count needs to be a whole number greater than zero, or left blank.");
        }
        body.pieceCount = pieceCount;
    }

    if (targetText) {
        const targetPrice = Number(targetText);
        if (!Number.isFinite(targetPrice) || targetPrice <= 0) {
            return showFieldError("Target price needs to be greater than zero, or left blank.");
        }
        body.targetPrice = targetPrice;
    }

    saveButton.disabled = true;
    setStatus(formStatus, "Saving…", "");

    try {
        const response = await fetch("/api/v1/sets", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });

        if (response.status === 409) {
            showFieldError("That set number is already being tracked. Pick its theme in step 1.");
            return;
        }
        if (!response.ok) {
            showFieldError("That set could not be saved. Check the set number, name, and retail price.");
            return;
        }

        form.reset();
        selectedTheme = themeKey(theme);
        await loadSets();
        setStatus(formStatus, `${name} is saved under ${theme}.`, "ok");
        setsHeading.focus();
    } catch (error) {
        showFieldError("The app could not be reached. Refresh the page and try again.");
    } finally {
        saveButton.disabled = false;
    }
});

function renderThemeMenu() {
    const currentKey = themeKey(themeField.value);
    themeMenu.replaceChildren();
    allThemes().forEach((theme) => {
        if (theme.label === "No theme") return;
        const option = document.createElement("li");
        option.setAttribute("role", "option");
        option.textContent = theme.label;
        option.setAttribute("aria-selected", String(theme.key === currentKey));
        option.addEventListener("pointerdown", (event) => {
            event.preventDefault();
            themeField.value = theme.label;
            closeThemeMenu();
            themeField.focus();
        });
        themeMenu.append(option);
    });
}

function openThemeMenu() {
    themeMenu.hidden = false;
    themeField.setAttribute("aria-expanded", "true");
    themeToggle.setAttribute("aria-expanded", "true");
    themeToggle.setAttribute("aria-label", "Hide themes");
}

function closeThemeMenu() {
    themeMenu.hidden = true;
    themeField.setAttribute("aria-expanded", "false");
    themeToggle.setAttribute("aria-expanded", "false");
    themeToggle.setAttribute("aria-label", "Show all themes");
    themeField.removeAttribute("aria-activedescendant");
    themeMenu.querySelectorAll("[data-active]").forEach((option) => option.removeAttribute("data-active"));
}

function moveActiveOption(direction) {
    const options = [...themeMenu.querySelectorAll("[role='option']")];
    if (options.length === 0) return;
    const current = options.findIndex((option) => option.dataset.active === "true");
    const next = current === -1
        ? (direction > 0 ? 0 : options.length - 1)
        : (current + direction + options.length) % options.length;
    options.forEach((option) => option.removeAttribute("data-active"));
    options[next].dataset.active = "true";
    options[next].scrollIntoView({ block: "nearest" });
}

themeField.addEventListener("focus", openThemeMenu);
themeField.addEventListener("click", openThemeMenu);
themeField.addEventListener("input", () => {
    openThemeMenu();
    renderThemeMenu();
});
themeToggle.addEventListener("click", () => {
    if (themeMenu.hidden) {
        openThemeMenu();
        themeField.focus();
    } else {
        closeThemeMenu();
    }
});
themeField.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeThemeMenu();
        return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        openThemeMenu();
        moveActiveOption(event.key === "ArrowDown" ? 1 : -1);
        return;
    }
    if (event.key === "Enter" && !themeMenu.hidden) {
        const active = themeMenu.querySelector("[data-active='true']");
        if (active) {
            event.preventDefault();
            themeField.value = active.textContent;
            closeThemeMenu();
        }
    }
});
document.addEventListener("pointerdown", (event) => {
    if (!event.target.closest(".theme-combo")) closeThemeMenu();
});

function applyColorMode(mode) {
    const dark = mode === "dark";
    if (dark) {
        document.documentElement.setAttribute("data-mode", "dark");
    } else {
        document.documentElement.removeAttribute("data-mode");
    }
    const label = dark ? "Switch to light mode" : "Switch to dark mode";
    colorButton.textContent = dark ? "💡" : "🌙";
    colorButton.setAttribute("aria-label", label);
    colorButton.title = label;
    colorButton.setAttribute("aria-pressed", String(dark));
    localStorage.setItem(COLOR_KEY, dark ? "dark" : "light");
}

colorButton.addEventListener("click", () => {
    const dark = document.documentElement.getAttribute("data-mode") === "dark";
    applyColorMode(dark ? "light" : "dark");
});

applyColorMode(localStorage.getItem(COLOR_KEY) === "dark" ? "dark" : "light");

setsHeading.tabIndex = -1;

loadSets().catch(() => {
    setStatus(themeStatus, "The set list could not be loaded. Refresh this page.", "error");
});
