
const searchForm = document.getElementById("searchForm");
const usernameInput = document.getElementById("usernameInput");
const searchButton = document.getElementById("searchButton");
const result = document.getElementById("result");

let currentUsername = "";
let isLoading = false;

// Escape HTML to protect profile information
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// Check external URLs
function safeURL(value) {
  try {
    const url = new URL(value);

    if (url.protocol === "https:" || url.protocol === "http:") {
      return url.href;
    }

    return "";
  } catch {
    return "";
  }
}

// Reusable fetch function
async function fetchData(url) {
  const response = await fetch(url);

  if (response.status === 404) {
    throw new Error("User not found. Please check the username.");
  }

  if (response.status === 403 || response.status === 429) {
    throw new Error("GitHub API limit reached. Please try again later.");
  }

  if (!response.ok) {
    throw new Error("Something went wrong. Please try again.");
  }

  return response.json();
}

// Loading state
function showLoading() {
  result.setAttribute("aria-busy", "true");

  result.innerHTML = `
    <div class="animate-pulse rounded-2xl border border-[#E5E9E3] bg-white p-5 sm:p-8">

      <div class="flex items-center gap-4">
        <div class="h-20 w-20 shrink-0 rounded-full bg-gray-200"></div>

        <div class="min-w-0 flex-1 space-y-3">
          <div class="h-5 w-36 max-w-full rounded bg-gray-200"></div>
          <div class="h-4 w-24 rounded bg-gray-200"></div>
        </div>
      </div>

      <div class="mt-7 space-y-3">
        <div class="h-4 w-full rounded bg-gray-200"></div>
        <div class="h-4 w-3/4 rounded bg-gray-200"></div>
      </div>

      <div class="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div class="h-20 rounded-xl bg-gray-200"></div>
        <div class="h-20 rounded-xl bg-gray-200"></div>
        <div class="h-20 rounded-xl bg-gray-200"></div>
        <div class="h-20 rounded-xl bg-gray-200"></div>
      </div>

      <div class="mt-8 h-28 rounded-xl bg-gray-200"></div>

    </div>
  `;
}

// Error state
function showError(message) {
  result.setAttribute("aria-busy", "false");

  result.innerHTML = `
    <div class="rounded-2xl border border-red-100 bg-white p-7 text-center sm:p-10">

      <h2 class="text-xl font-semibold text-gray-800">
        Unable to load profile
      </h2>

      <p class="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
        ${escapeHTML(message)}
      </p>

      <button
        id="retryButton"
        type="button"
        class="mt-6 rounded-lg bg-[#243D30] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#365642]"
      >
        Try again
      </button>

    </div>
  `;
}

// Format account creation date
function formatDate(date) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

// Display profile information
function showUser(user) {
  const name = escapeHTML(user.name || user.login);
  const login = escapeHTML(user.login);
  const bio = escapeHTML(user.bio || "No biography available.");
  const company = escapeHTML(user.company || "Not provided");
  const location = escapeHTML(user.location || "Not provided");
  const avatar = safeURL(user.avatar_url);
  const profileURL = safeURL(user.html_url);

  const websiteValue = user.blog
    ? (user.blog.startsWith("http") ? user.blog : `https://${user.blog}`)
    : "";

  const website = safeURL(websiteValue);

  const twitterUsername = user.twitter_username
    ? String(user.twitter_username).replace(/^@/, "")
    : "";

  const twitterURL = twitterUsername
    ? `https://x.com/${encodeURIComponent(twitterUsername)}`
    : "";

  const details = [
    {
      label: "Location",
      value: location
    },
    {
      label: "Company",
      value: company
    },
    {
      label: "Website",
      value: website
        ? `<a href="${escapeHTML(website)}" target="_blank" rel="noopener noreferrer" class="text-[#52745D] hover:underline break-all">Visit website ↗</a>`
        : "Not provided"
    },
    {
      label: "X / Twitter",
      value: twitterURL
        ? `<a href="${twitterURL}" target="_blank" rel="noopener noreferrer" class="text-[#52745D] hover:underline break-all">@${escapeHTML(twitterUsername)} ↗</a>`
        : "Not provided"
    }
  ];

  result.setAttribute("aria-busy", "false");

  result.innerHTML = `
    <article class="overflow-hidden rounded-2xl border border-[#E5E9E3] bg-white">

      <div class="p-5 sm:p-8">

        <!-- Profile header -->
        <div class="flex flex-col gap-5 sm:flex-row sm:items-center">

          <img
            src="${escapeHTML(avatar)}"
            alt="${name}'s profile picture"
            class="h-20 w-20 shrink-0 rounded-full border-4 border-[#F0F3EF] object-cover sm:h-24 sm:w-24"
          >

          <div class="min-w-0 flex-1">

            <h2 class="break-words text-2xl font-bold tracking-tight">
              ${name}
            </h2>

            <p class="mt-1 break-all text-sm text-[#66816E]">
              @${login}
            </p>

            <p class="mt-3 break-words text-sm leading-7 text-gray-500">
              ${bio}
            </p>

          </div>

          ${profileURL ? `
            <a
              href="${escapeHTML(profileURL)}"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full rounded-lg border border-[#DFE4DD] px-5 py-3 text-center text-sm font-semibold transition hover:bg-[#F7F8F6] sm:w-auto"
            >
              View GitHub ↗
            </a>
          ` : ""}

        </div>

        <!-- Statistics -->
        <div class="my-8 grid grid-cols-2 gap-3 sm:grid-cols-4">

          <div class="rounded-xl bg-[#F7F8F6] p-4">
            <p class="text-2xl font-bold">${user.public_repos}</p>
            <p class="mt-1 text-xs text-gray-500">Repositories</p>
          </div>

          <div class="rounded-xl bg-[#F7F8F6] p-4">
            <p class="text-2xl font-bold">${user.followers}</p>
            <p class="mt-1 text-xs text-gray-500">Followers</p>
          </div>

          <div class="rounded-xl bg-[#F7F8F6] p-4">
            <p class="text-2xl font-bold">${user.following}</p>
            <p class="mt-1 text-xs text-gray-500">Following</p>
          </div>

          <div class="rounded-xl bg-[#F7F8F6] p-4">
            <p class="text-2xl font-bold">${user.public_gists}</p>
            <p class="mt-1 text-xs text-gray-500">Public Gists</p>
          </div>

        </div>

        <!-- Profile details -->
        <div class="border-t border-[#E8EBE6] pt-7">

          <h3 class="mb-5 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Profile information
          </h3>

          <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">

            ${details.map(detail => `
              <div class="min-w-0">
                <p class="mb-2 text-xs text-gray-400">
                  ${detail.label}
                </p>

                <p class="break-words text-sm font-medium text-gray-700">
                  ${detail.value}
                </p>
              </div>
            `).join("")}

            <div>
              <p class="mb-2 text-xs text-gray-400">
                Account created
              </p>

              <p class="text-sm font-medium text-gray-700">
                ${formatDate(user.created_at)}
              </p>
            </div>

          </div>

        </div>

      </div>

    </article>
  `;
}

// Load GitHub user
async function loadUser(username) {
  const cleanUsername = username.trim();

  if (isLoading) return;

  if (!cleanUsername) {
    showError("Please enter a GitHub username.");
    usernameInput.focus();
    return;
  }

  currentUsername = cleanUsername;
  isLoading = true;

  searchButton.disabled = true;
  searchButton.textContent = "Searching...";

  showLoading();

  try {
    const user = await fetchData(
      `https://api.github.com/users/${encodeURIComponent(currentUsername)}`
    );

    showUser(user);

  } catch (error) {
    const message = error instanceof TypeError
      ? "Network error. Check your internet connection and try again."
      : error.message;

    showError(message);

  } finally {
    isLoading = false;
    searchButton.disabled = false;
    searchButton.textContent = "Search profile";
  }
}

// Search form event
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  loadUser(usernameInput.value);
});

// Retry button event
result.addEventListener("click", (event) => {
  if (event.target.closest("#retryButton")) {
    loadUser(currentUsername);
  }
});
