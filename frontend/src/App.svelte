<script>
    import { onMount } from "svelte";

    const API_BASE = import.meta.env.VITE_API_URL || "";
    const STORAGE_KEY = "secret_wars_watched";

    let items = $state([]);
    let loading = $state(true);
    let error = $state("");
    let filterTier = $state("all");
    let watchedIds = $state([]);
    let confirmReset = $state(false);
    let resetTimer = null;

    const tierLabels = {
        must: "Must Watch",
        recommended: "Recommended",
        optional: "Optional",
    };

    function getTimelineLabel(item) {
        if (item.timeline) return item.timeline;
        return item.releaseDate?.slice(0, 4) || "TBA";
    }

    onMount(async () => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) watchedIds = JSON.parse(saved);
        } catch {
            watchedIds = [];
        }

        try {
            const res = await fetch(`${API_BASE}/api/secret-wars-guide`);
            if (!res.ok) throw new Error("โหลดข้อมูลไม่สำเร็จ");
            items = await res.json();
        } catch (e) {
            error = e.message;
        } finally {
            loading = false;
        }

        return () => {
            if (resetTimer) clearTimeout(resetTimer);
        };
    });

    function saveWatched(nextIds) {
        watchedIds = nextIds;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(nextIds));
        } catch {
            // ignore storage errors
        }
    }

    function toggleWatched(id) {
        const next = watchedIds.includes(id)
            ? watchedIds.filter((x) => x !== id)
            : [...watchedIds, id];
        saveWatched(next);
    }

    function handleResetClick() {
        if (watchedCount === 0) return;

        if (!confirmReset) {
            confirmReset = true;
            if (resetTimer) clearTimeout(resetTimer);
            resetTimer = setTimeout(() => {
                confirmReset = false;
            }, 3000);
            return;
        }

        confirmReset = false;
        if (resetTimer) clearTimeout(resetTimer);
        saveWatched([]);
    }

    let filteredItems = $derived(
        filterTier === "all"
            ? items
            : items.filter((item) => item.tier === filterTier),
    );

    let watchedCount = $derived(
        items.filter((item) => watchedIds.includes(item.id)).length,
    );

    let progress = $derived(
        items.length ? Math.round((watchedCount / items.length) * 100) : 0,
    );
</script>

<main class="min-h-screen w-full bg-[#0b0c0e] text-[#f4f4f5] antialiased">
    <div class="mx-auto max-w-5xl px-4 py-10 md:px-8 md:py-16">
        <!-- Header -->
        <header class="mb-10 border-b border-white/10 pb-7 md:mb-14">
            <div
                class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
            >
                <div>
                    <p class="text-xs uppercase tracking-widest text-zinc-500">
                        เตรียมพร้อมก่อนดู Secret Wars · 2027
                    </p>
                    <h1
                        class="mt-1 text-2xl font-medium tracking-tight text-white md:text-3xl"
                    >
                        Watch Order
                    </h1>
                </div>

                <div class="flex items-center gap-4">
                    {#if items.length > 0}
                        <p class="text-sm tabular-nums text-zinc-400">
                            {watchedCount}/{items.length} · {progress}%
                        </p>
                    {/if}

                    <button
                        type="button"
                        onclick={handleResetClick}
                        disabled={watchedCount === 0}
                        class="cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium backdrop-blur-md transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-35
                    {confirmReset
                            ? 'border-red-300/60 bg-red-500/10 text-red-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_4px_16px_rgba(239,68,68,0.15)] hover:bg-red-500/20'
                            : 'border-white/30 bg-transparent text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_4px_16px_rgba(0,0,0,0.2)] hover:border-white/50 hover:bg-white/[0.06] active:scale-[0.97]'}"
                    >
                        {confirmReset ? "Confirm reset?" : "Reset"}
                    </button>
                </div>
            </div>

            {#if items.length > 0}
                <div class="mt-4 h-px w-full bg-white/10">
                    <div
                        class="h-px bg-white transition-all duration-300"
                        style="width: {progress}%"
                    ></div>
                </div>
            {/if}

            <!-- Filter -->
            <nav class="mt-6 flex flex-wrap gap-5 text-sm md:gap-7">
                {#each [{ key: "all", label: "All" }, { key: "must", label: "Must" }, { key: "recommended", label: "Recommended" }, { key: "optional", label: "Optional" }] as tab}
                    <button
                        type="button"
                        onclick={() => (filterTier = tab.key)}
                        class="cursor-pointer pb-1 transition
            {filterTier === tab.key
                            ? 'border-b border-white text-white'
                            : 'text-zinc-500 hover:text-zinc-300'}"
                    >
                        {tab.label}
                    </button>
                {/each}
            </nav>
        </header>

        {#if loading}
            <p class="py-16 text-sm text-zinc-500">Loading…</p>
        {:else if error}
            <p class="py-16 text-sm text-red-400">{error}</p>
        {:else}
            <!-- MOBILE: Single-column Minimal Timeline -->
            <ol
                class="relative ml-2 space-y-9 border-l border-white/15 pl-7 md:hidden"
            >
                {#each filteredItems as item (item.id)}
                    {@const watched = watchedIds.includes(item.id)}
                    {@const era = getTimelineLabel(item)}

                    <li class="relative">
                        <span
                            class="absolute -left-[33px] top-2 h-2 w-2 rounded-full
              {watched ? 'bg-white' : 'bg-zinc-600'}"
                        ></span>

                        <div class="flex items-start gap-4">
                            <div
                                class="flex aspect-[2/3] w-20 shrink-0 items-center justify-center overflow-hidden rounded-md bg-zinc-900 text-[11px] text-zinc-600"
                            >
                                {#if item.posterPath}
                                    <img
                                        src={item.posterPath}
                                        alt={item.title}
                                        loading="lazy"
                                        decoding="async"
                                        class="h-full w-full object-cover {watched
                                            ? 'opacity-45'
                                            : 'opacity-95'}"
                                    />
                                {:else}
                                    No Poster
                                {/if}
                            </div>

                            <div class="min-w-0 flex-1">
                                <div
                                    class="flex flex-wrap items-center gap-2 text-xs text-zinc-500"
                                >
                                    <span class="tabular-nums">{era}</span>
                                    <span>·</span>
                                    <span>{tierLabels[item.tier]}</span>
                                </div>

                                <h2
                                    class="mt-1 text-base font-medium leading-snug
                  {watched
                                        ? 'text-zinc-400 line-through decoration-zinc-600'
                                        : 'text-white'}"
                                >
                                    {item.title}
                                </h2>

                                <p
                                    class="mt-1.5 text-sm leading-relaxed text-zinc-400"
                                >
                                    {item.reason}
                                </p>

                                <button
                                    type="button"
                                    onclick={() => toggleWatched(item.id)}
                                    aria-pressed={watched}
                                    class="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-md transition-all duration-200 active:scale-[0.97]
  {watched
                                        ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:border-emerald-300/55 hover:bg-emerald-500/25'
                                        : 'border-white/25 bg-white/[0.08] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,0,0,0.25)] hover:border-amber-300/60 hover:bg-amber-400/15 hover:text-amber-100'}"
                                >
                                    {#if watched}
                                        <svg
                                            class="h-3.5 w-3.5 text-emerald-300"
                                            viewBox="0 0 20 20"
                                            fill="currentColor"
                                            aria-hidden="true"
                                        >
                                            <path
                                                fill-rule="evenodd"
                                                d="M16.704 5.29a1 1 0 010 1.42l-7.5 7.5a1 1 0 01-1.415 0l-3.5-3.5a1 1 0 011.414-1.42l2.793 2.793 6.793-6.793a1 1 0 011.415 0z"
                                                clip-rule="evenodd"
                                            />
                                        </svg>
                                        <span>Watched</span>
                                    {:else}
                                        <span
                                            class="h-1.5 w-1.5 rounded-full bg-amber-300"
                                        ></span>
                                        <span>Mark as watched</span>
                                    {/if}
                                </button>
                            </div>
                        </div>
                    </li>
                {/each}
            </ol>

            <!-- DESKTOP: Alternating Left/Right Timeline -->
            <div class="relative hidden md:block">
                <div
                    class="absolute top-0 bottom-0 left-1/2 w-px -translate-x-1/2 bg-white/15"
                ></div>

                <ol class="space-y-14">
                    {#each filteredItems as item, index (item.id)}
                        {@const isLeft = index % 2 === 0}
                        {@const watched = watchedIds.includes(item.id)}
                        {@const era = getTimelineLabel(item)}

                        <li class="relative grid grid-cols-2 items-center">
                            <!-- Center Node & Timeline Era -->
                            <div
                                class="pointer-events-none absolute top-1/2 left-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 items-center"
                            >
                                <span
                                    class="h-2.5 w-2.5 rounded-full border border-[#0b0c0e]
                  {watched ? 'bg-white' : 'bg-zinc-500'}"
                                ></span>
                                <span
                                    class="whitespace-nowrap rounded border border-white/10 bg-[#0b0c0e] px-2 py-0.5 text-[11px] tabular-nums text-zinc-400
                  {isLeft ? 'ml-3' : 'mr-3 -order-1'}"
                                >
                                    {era}
                                </span>
                            </div>

                            <!-- Left Column -->
                            <div class="pr-24">
                                {#if isLeft}
                                    <div
                                        class="flex items-start gap-5 rounded-xl border border-white/10 bg-white/[0.02] p-4 transition hover:border-white/20"
                                    >
                                        <div
                                            class="flex aspect-[2/3] w-24 shrink-0 items-center justify-center overflow-hidden rounded-md bg-zinc-900 text-[11px] text-zinc-600"
                                        >
                                            {#if item.posterPath}
                                                <img
                                                    src={item.posterPath}
                                                    alt={item.title}
                                                    loading="lazy"
                                                    decoding="async"
                                                    class="h-full w-full object-cover {watched
                                                        ? 'opacity-45'
                                                        : 'opacity-95'}"
                                                />
                                            {:else}
                                                No Poster
                                            {/if}
                                        </div>

                                        <div class="min-w-0 flex-1">
                                            <p class="text-xs text-zinc-500">
                                                {tierLabels[item.tier]}
                                            </p>
                                            <h2
                                                class="mt-1 text-base font-medium leading-snug
                        {watched
                                                    ? 'text-zinc-400 line-through decoration-zinc-600'
                                                    : 'text-white'}"
                                            >
                                                {item.title}
                                            </h2>
                                            <p
                                                class="mt-1.5 text-sm leading-relaxed text-zinc-400"
                                            >
                                                {item.reason}
                                            </p>
                                            <button
                                                type="button"
                                                onclick={() =>
                                                    toggleWatched(item.id)}
                                                aria-pressed={watched}
                                                class="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-md transition-all duration-200 active:scale-[0.97]
                                            {watched
                                                    ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:border-emerald-300/55 hover:bg-emerald-500/25'
                                                    : 'border-white/25 bg-white/[0.08] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,0,0,0.25)] hover:border-amber-300/60 hover:bg-amber-400/15 hover:text-amber-100'}"
                                            >
                                                {#if watched}
                                                    <svg
                                                        class="h-3.5 w-3.5 text-emerald-300"
                                                        viewBox="0 0 20 20"
                                                        fill="currentColor"
                                                        aria-hidden="true"
                                                    >
                                                        <path
                                                            fill-rule="evenodd"
                                                            d="M16.704 5.29a1 1 0 010 1.42l-7.5 7.5a1 1 0 01-1.415 0l-3.5-3.5a1 1 0 011.414-1.42l2.793 2.793 6.793-6.793a1 1 0 011.415 0z"
                                                            clip-rule="evenodd"
                                                        />
                                                    </svg>
                                                    <span>Watched</span>
                                                {:else}
                                                    <span>Mark as watched</span>
                                                {/if}
                                            </button>
                                        </div>
                                    </div>
                                {/if}
                            </div>

                            <!-- Right Column -->
                            <div class="pl-24">
                                {#if !isLeft}
                                    <div
                                        class="flex items-start gap-5 rounded-xl border border-white/10 bg-white/[0.02] p-4 transition hover:border-white/20"
                                    >
                                        <div
                                            class="flex aspect-[2/3] w-24 shrink-0 items-center justify-center overflow-hidden rounded-md bg-zinc-900 text-[11px] text-zinc-600"
                                        >
                                            {#if item.posterPath}
                                                <img
                                                    src={item.posterPath}
                                                    alt={item.title}
                                                    loading="lazy"
                                                    decoding="async"
                                                    class="h-full w-full object-cover {watched
                                                        ? 'opacity-45'
                                                        : 'opacity-95'}"
                                                />
                                            {:else}
                                                No Poster
                                            {/if}
                                        </div>

                                        <div class="min-w-0 flex-1">
                                            <p class="text-xs text-zinc-500">
                                                {tierLabels[item.tier]}
                                            </p>
                                            <h2
                                                class="mt-1 text-base font-medium leading-snug
                        {watched
                                                    ? 'text-zinc-400 line-through decoration-zinc-600'
                                                    : 'text-white'}"
                                            >
                                                {item.title}
                                            </h2>
                                            <p
                                                class="mt-1.5 text-sm leading-relaxed text-zinc-400"
                                            >
                                                {item.reason}
                                            </p>
                                            <button
                                                type="button"
                                                onclick={() =>
                                                    toggleWatched(item.id)}
                                                aria-pressed={watched}
                                                class="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-md transition-all duration-200 active:scale-[0.97]
                                            {watched
                                                    ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:border-emerald-300/55 hover:bg-emerald-500/25'
                                                    : 'border-white/25 bg-white/[0.08] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,0,0,0.25)] hover:border-amber-300/60 hover:bg-amber-400/15 hover:text-amber-100'}"
                                            >
                                                {#if watched}
                                                    <svg
                                                        class="h-3.5 w-3.5 text-emerald-300"
                                                        viewBox="0 0 20 20"
                                                        fill="currentColor"
                                                        aria-hidden="true"
                                                    >
                                                        <path
                                                            fill-rule="evenodd"
                                                            d="M16.704 5.29a1 1 0 010 1.42l-7.5 7.5a1 1 0 01-1.415 0l-3.5-3.5a1 1 0 011.414-1.42l2.793 2.793 6.793-6.793a1 1 0 011.415 0z"
                                                            clip-rule="evenodd"
                                                        />
                                                    </svg>
                                                    <span>Watched</span>
                                                {:else}
                                                    <span>Mark as watched</span>
                                                {/if}
                                            </button>
                                        </div>
                                    </div>
                                {/if}
                            </div>
                        </li>
                    {/each}
                </ol>
            </div>
        {/if}
    </div>
</main>
