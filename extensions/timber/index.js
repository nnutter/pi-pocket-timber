// Timber browser module: a rail page that lists Timber worktrees, with create / add / remove.
// The app loads this and calls its default export with `pocket`.

/** The version of `pocket` this module was written for. */
export const pocketApi = 1;

export default function setup(pocket) {
  const { html, useEffect, useState, useRef, Loader, Spinner, Icon } = pocket;

  // The Timber icon: two nodes on a branch, for the rail button and the panel's
  // button.
  const TIMBER_ICON =
    "M5 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M15 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M10 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 8v2.5a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5V8M12 12v4";

  // The TODO icon: a checklist, for the rail button and the panel's button.
  const TODO_ICON = "M4 4h16v16H4zM8.5 12l2.5 2.5L16 9";

  /** The repository icon: a plain-branch folder, for the sort and the menu. */
  const REPO_ICON =
    "M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z";

  /** The trash path of a removal button in a worktree row. */
  const TRASH_PATH =
    "M4 7h16M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M6.5 7l.9 12.1a2 2 0 002 1.9h5.2a2 2 0 002-1.9L17.5 7M10 11v6M14 11v6";

  /** The pencil path of the button that makes a TODO's text editable. */
  const PENCIL_PATH =
    "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497zM15 5l4 4";

  /** The sparkles path of a prune button, in a 16x16 viewBox. */
  const SPARKLES_PATH =
    "M9.6 2.279a.426.426 0 0 1 .8 0l.407 1.112a6.386 6.386 0 0 0 3.802 3.802l1.112.407a.426.426 0 0 1 0 .8l-1.112.407a6.386 6.386 0 0 0-3.802 3.802l-.407 1.112a.426.426 0 0 1-.8 0l-.407-1.112a6.386 6.386 0 0 0-3.802-3.802L4.279 8.4a.426.426 0 0 1 0-.8l1.112-.407a6.386 6.386 0 0 0 3.802-3.802L9.6 2.279Zm-4.267 8.837a.178.178 0 0 1 .334 0l.169.464a2.662 2.662 0 0 0 1.584 1.584l.464.169a.178.178 0 0 1 0 .334l-.464.169a2.662 2.662 0 0 0-1.584 1.584l-.169.464a.178.178 0 0 1-.334 0l-.169-.464a2.662 2.662 0 0 0-1.584-1.584l-.464-.169a.178.178 0 0 1 0-.334l.464-.169a2.662 2.662 0 0 0 1.584-1.584l.169-.464ZM2.8.14a.213.213 0 0 1 .4 0l.203.556a3.2 3.2 0 0 0 1.901 1.901l.556.203a.213.213 0 0 1 0 .4l-.556.203a3.2 3.2 0 0 0-1.901 1.901L3.2 5.86a.213.213 0 0 1-.4 0l-.203-.556A3.2 3.2 0 0 0 .696 3.403L.14 3.2a.213.213 0 0 1 0-.4l.556-.203A3.2 3.2 0 0 0 2.597.696L2.8.14Z";

  /** The paths of the merge glyph: a merge button, and an open PR's button. */
  const MERGE_ICON_PATHS = [
    "M15 13.25a3.25 3.25 0 1 1 6.5 0 3.25 3.25 0 0 1-6.5 0Zm-12.5 6a3.25 3.25 0 1 1 6.5 0 3.25 3.25 0 0 1-6.5 0Zm0-14.5a3.25 3.25 0 1 1 6.5 0 3.25 3.25 0 0 1-6.5 0ZM5.75 6.5a1.75 1.75 0 1 0-.001-3.501A1.75 1.75 0 0 0 5.75 6.5Zm0 14.5a1.75 1.75 0 1 0-.001-3.501A1.75 1.75 0 0 0 5.75 21Zm12.5-6a1.75 1.75 0 1 0-.001-3.501A1.75 1.75 0 0 0 18.25 15Z",
    "M6.5 7.25c0 2.9 2.35 5.25 5.25 5.25h4.5V14h-4.5A6.75 6.75 0 0 1 5 7.25Z",
    "M5.75 16.75A.75.75 0 0 1 5 16V8a.75.75 0 0 1 1.5 0v8a.75.75 0 0 1-.75.75Z",
  ];

  /** The merge glyph at `size` pixels. */
  const mergeIcon = (size) =>
    html`<svg
      width=${size}
      height=${size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      style=${{ flexShrink: 0 }}
    >
      ${MERGE_ICON_PATHS.map((d) => html`<path d=${d} />`)}
    </svg>`;

  /** The sparkles glyph at `size` pixels, in the foreground color. */
  const sparklesIcon = (size) =>
    html`<svg
      width=${size}
      height=${size}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      style=${{ flexShrink: 0 }}
    >
      <path d=${SPARKLES_PATH} />
    </svg>`;

  // The status items in a worktree row: the counts of its TODOs and of its
  // reviews, each of them its own height, beside the row's buttons.
  const ROW_ITEM = {
    display: "inline-flex",
    alignItems: "center",
    height: "28px",
    boxSizing: "border-box",
    fontSize: "13px",
    whiteSpace: "nowrap",
  };

  /**
   * The size of a square button, in pixels: the box of a glyph. It is a fifth
   * more than the 28px it was, so a thumb has room to tap it.
   */
  const BUTTON_SIZE = 34;

  /**
   * The height of the panel's header, in pixels: the square box of a button
   * and the border of the control that holds it. The search field of the
   * header is as tall as this, so the three parts of the header line up.
   */
  const HEADER_HEIGHT = BUTTON_SIZE + 2;

  /**
   * The style of a button that holds one glyph: a square box of `size` pixels.
   * The app gives every button a least height, and a touch screen a larger
   * one, so the box sets its own least height too. Without that, the least
   * height wins over the height, and the button comes out taller than wide.
   */
  const iconButton = (size) => ({
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: `${size}px`,
    height: `${size}px`,
    minWidth: "0",
    minHeight: "0",
    padding: "0",
    flexShrink: 0,
  });

  /**
   * The style of a part of a split control: a button that shares the height
   * of the control. The app gives every button a least height, so a part
   * clears it, or the control grows past the square box beside it.
   */
  const splitPart = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "0",
    border: "none",
    borderRadius: "0",
    background: "transparent",
  };

  /**
   * The color of a removal, drawn to the row's background: a pale periwinkle
   * that stays readable on it, where a dim shade would sink into it.
   */
  const REMOVE_COLOR = "#a4aaf3";

  /** The box that a form, or a list of repositories, draws itself in. */
  const BOXED = {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    border: "1px solid var(--line)",
    borderRadius: "4px",
    padding: "10px",
  };

  // The sort modes: the id that `sort` holds, the label, and the icon path.
  const SORT_MODES = [
    {
      id: "recent",
      label: "Activity",
      d: "M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Zm7-3.25v2.992l2.028.812a.75.75 0 0 1-.557 1.392l-2.5-1A.751.751 0 0 1 7 8.25v-3.5a.75.75 0 0 1 1.5 0Z",
    },
    {
      id: "repo",
      label: "Repository Name",
      d: REPO_ICON,
    },
    {
      id: "name",
      label: "Worktree Name",
      d: "M7.122.392a1.75 1.75 0 0 1 1.756 0l5.003 2.902c.83.481.83 1.68 0 2.162L8.878 8.358a1.75 1.75 0 0 1-1.756 0L2.119 5.456a1.251 1.251 0 0 1 0-2.162ZM8.125 1.69a.248.248 0 0 0-.25 0l-4.63 2.685 4.63 2.685a.248.248 0 0 0 .25 0l4.63-2.685ZM1.601 7.789a.75.75 0 0 1 1.025-.273l5.249 3.044a.248.248 0 0 0 .25 0l5.249-3.044a.75.75 0 0 1 .752 1.298l-5.248 3.044a1.75 1.75 0 0 1-1.756 0L1.874 8.814A.75.75 0 0 1 1.6 7.789Zm0 3.5a.75.75 0 0 1 1.025-.273l5.249 3.044a.248.248 0 0 0 .25 0l5.249-3.044a.75.75 0 0 1 .752 1.298l-5.248 3.044a1.75 1.75 0 0 1-1.756 0l-5.248-3.044a.75.75 0 0 1-.273-1.025Z",
    },
  ];

  /** The key that names one worktree's row, in the state's PR map and its ids. */
  function rowKey(w) {
    return `${w.repo}\0${w.name}`;
  }

  /** The action id for a verb on one worktree row. */
  function rowAction(verb, w) {
    return `${verb}\0${rowKey(w)}`;
  }

  /** The action id for a verb on one PR of a worktree's stack. */
  function stackAction(verb, w, number) {
    return `${rowAction(verb, w)}\0${number}`;
  }

  /** The action id for a verb on one registered repository. */
  function repoAction(verb, repo) {
    return `${verb}\0${repo}`;
  }

  /**
   * The title a worktree's session has: its Timber name, so a row of sessions
   * says which worktree each one is in, and the open button finds the session
   * already in the worktree's folder.
   */
  function sessionTitle(w) {
    return `${w.name}@${w.repo}`;
  }

  /**
   * The color of a row's one action button: green when the button can do its
   * job on a clean worktree, amber while the worktree is dirty or the pull
   * request's checks are still running, red when something is in the way, and
   * periwinkle for a removal. A button that cannot work is not drawn at all.
   *
   * Push, a new pull request and running checks wear the dimmer shade of their
   * color; a merge, the two reds and a removal wear the color itself.
   */
  function actionColor(action, w, checks) {
    if (action === "delete") return REMOVE_COLOR;
    if (action === "merge") return "var(--ok)";
    if (action === "push" || action === "create-pr") {
      return dimShade(w.clean && !w.statusError ? "var(--ok)" : "var(--warn)");
    }
    if (action === "open-pr") {
      return checks === "failed" ? "var(--err)" : dimShade("var(--warn)");
    }
    if (action === "blocked") return "var(--err)";
    return "var(--muted)";
  }

  /** A color drawn back into the row's background, as the picker's shade 1. */
  function dimShade(color) {
    return `color-mix(in srgb, ${color} 78%, var(--bg))`;
  }

  /**
   * The state's listing with one worktree's row replaced by what the server read
   * after an action changed it. No other row is touched, so an action refreshes
   * its own row and leaves the rest of the list as it was.
   */
  function withWorktreeState(state, fresh) {
    if (!state || !fresh || !fresh.worktree) return state;
    const key = rowKey(fresh.worktree);
    return {
      ...state,
      worktrees: state.worktrees.map((w) =>
        rowKey(w) === key ? fresh.worktree : w,
      ),
      prs: { ...(state.prs || {}), [key]: fresh.pr },
    };
  }

  /** The verbs whose ids name one worktree's row actions. */
  const ROW_VERBS = ["open", "pr", "push", "merge", "remove"];

  /** The verbs whose ids name one registered repository's actions. */
  const REPO_VERBS = ["repo-rename", "repo-remove"];

  /** The action ids that rewrite the listing, so the toolbar and forms wait. */
  const TOOLBAR_ACTIONS = ["create", "add", "refresh"];

  // Where a panel docks beside the conversation instead of covering it: the
  // app's own breakpoint for its panels (`panelsBeside` in its `web/store.js`).
  // A panel that docks leaves the session in view, so opening a session keeps it.
  const PANEL_DOCKS = "(min-width: 1100px)";

  // Archiving still uses the app's own API as the person in this tab.
  async function callApp(path, body) {
    const response = await fetch(`/api/${path}`, {
      method: "POST",
      headers: { "X-Pocket": "1", "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const text = await response.text();
    let payload = null;
    try {
      payload = text ? JSON.parse(text) : null;
    } catch {
      // A plain-text answer from the server: reported below.
    }
    if (!response.ok) {
      throw new Error(
        (payload && payload.error) ||
          text.slice(0, 200) ||
          `HTTP ${response.status}`,
      );
    }
    return payload;
  }

  // The folder of the session this tab shows, or null. What the tab shows is
  // put first by the page and by the TODOs panel, and neither can read the
  // folder itself: the server answers it.
  function useSessionPath() {
    const [sessionPath, setSessionPath] = useState(null);
    useEffect(() => {
      let alive = true;
      const readFolder = (id) => {
        if (id === null) {
          if (alive) setSessionPath(null);
          return;
        }
        void pocket
          .api(`folder?session=${id}`)
          .then((answer) => {
            if (alive) setSessionPath((answer && answer.path) || null);
          })
          .catch(() => {
            if (alive) setSessionPath(null);
          });
      };
      readFolder(pocket.conversationId());
      const stop =
        typeof pocket.onConversation === "function"
          ? pocket.onConversation((id) => readFolder(id))
          : () => undefined;
      return () => {
        alive = false;
        stop();
      };
    }, []);
    return sessionPath;
  }

  // The worktree a session works in: its own folder, or the deepest worktree
  // folder that holds the session's, since a session can start below a
  // worktree's root. Null when the session works somewhere else.
  function findSessionWorktree(worktrees, sessionPath) {
    if (!sessionPath) return null;
    let best = null;
    for (const w of worktrees) {
      const root = (w.path || "").replace(/\/+$/, "");
      if (!root) continue;
      if (sessionPath !== root && !sessionPath.startsWith(`${root}/`)) continue;
      if (!best || root.length > best.root) best = { root: root.length, w };
    }
    return best ? best.w : null;
  }

  function TimberPage() {
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [notice, setNotice] = useState("");
    // The ids of the actions in flight. Each one locks what it changes: a
    // row's action locks that row, and the actions that rewrite the listing
    // lock the toolbar and the forms.
    const [running, setRunning] = useState(() => new Set());
    const toolbarBusy = TOOLBAR_ACTIONS.some((id) => running.has(id));
    /** True while an action runs on this worktree's row, or on a PR in its stack. */
    const rowBusy = (w) =>
      ROW_VERBS.some((verb) => {
        const base = rowAction(verb, w);
        return [...running].some(
          (id) => id === base || id.startsWith(`${base}\0`),
        );
      });
    /** True while an action runs on this registered repository. */
    const repoBusy = (repo) =>
      REPO_VERBS.some((verb) => running.has(repoAction(verb, repo)));
    // A phone-width panel shows how far the branch leads, not how far it lags:
    // the two numbers and two buttons do not share the line there.
    const [showBehind, setShowBehind] = useState(
      () =>
        typeof window === "undefined" ||
        typeof window.matchMedia !== "function" ||
        !window.matchMedia("(max-width: 600px)").matches,
    );
    const [search, setSearch] = useState("");
    // The folder of the session this tab shows, or null. The pin needs it and
    // the page cannot read it, so the server answers it.
    const sessionPath = useSessionPath();
    const [sort, setSort] = useState("recent");
    const [creating, setCreating] = useState(false);
    const [adding, setAdding] = useState(false);
    // The list of registered repositories, and the one whose new name is being
    // typed. Both are opened from the toolbar's menu.
    const [showRepos, setShowRepos] = useState(false);
    const [renaming, setRenaming] = useState(null);
    const [renameTo, setRenameTo] = useState("");
    const [createRepo, setCreateRepo] = useState("");
    const [name, setName] = useState("");
    const [upstream, setUpstream] = useState("");
    const [source, setSource] = useState("");
    const [repoName, setRepoName] = useState("");
    const [alias, setAlias] = useState("");
    const [prWorktree, setPrWorktree] = useState(null);
    const [prTitle, setPrTitle] = useState("");
    const [prBody, setPrBody] = useState("");
    // Whether the pull request that the form opens turns on GitHub auto-merge:
    // off unless the person ticks it, so a form left as it is merges nothing.
    const [prAutoMerge, setPrAutoMerge] = useState(false);
    const [drafting, setDrafting] = useState(false);
    const draftRun = useRef(0);
    // The id of the open popover ("add"), or null. Each popover's anchor
    // element is kept in menuAnchors so an outside tap can close it.
    const [openMenu, setOpenMenu] = useState(null);
    const menuAnchors = useRef({});

    useEffect(() => {
      if (openMenu === null) return undefined;
      const anchor = menuAnchors.current[openMenu];
      const onDown = (event) => {
        if (anchor && !anchor.contains(event.target)) {
          setOpenMenu(null);
        }
      };
      const onKey = (event) => {
        if (event.key === "Escape") setOpenMenu(null);
      };
      document.addEventListener("pointerdown", onDown);
      document.addEventListener("keydown", onKey);
      return () => {
        document.removeEventListener("pointerdown", onDown);
        document.removeEventListener("keydown", onKey);
      };
    }, [openMenu]);

    // Mark one action's id as running or done, so a spinner shows for it and
    // nothing else starts it again. A set is replaced rather than changed: the
    // page re-renders when it is a new one.
    const startAction = (id) => {
      setRunning((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
    };
    const endAction = (id) => {
      setRunning((prev) => {
        if (!prev.has(id)) return prev;
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    };

    // A button's content, or a spinner in its place while its action runs.
    // The spinner is 0.85em, so 19px makes it 16px, the size of the icons, and
    // the fixed box keeps the button from shifting while it spins.
    const inFlight = (id, label, content) =>
      running.has(id)
        ? html`<span
            style=${{ display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "none", width: "16px", height: "16px", fontSize: "19px" }}
            ><${Spinner} label=${label}
          /></span>`
        : content;

    const doRefresh = async () => {
      startAction("refresh");
      setNotice("");
      try {
        await pocket.api("fetch", {}, { method: "POST" });
        const state = await pocket.api("state");
        setData(state);
        setError(
          state.fetchError ? `Fetch reported: ${state.fetchError}` : null,
        );
      } catch (failure) {
        setError(
          failure && failure.message ? failure.message : "Refresh failed",
        );
      } finally {
        endAction("refresh");
      }
    };

    const timeAgo = (at) => {
      if (!at) return "never";
      const s = Math.max(0, Math.round((Date.now() - at) / 1000));
      if (s < 60) return `${s}s ago`;
      const m = Math.floor(s / 60);
      if (m < 60) return `${m}m ago`;
      return `${Math.floor(m / 60)}h ago`;
    };

    useEffect(() => {
      let alive = true;
      let started = 0;
      let settled = 0;
      const load = async () => {
        const request = ++started;
        try {
          const state = await pocket.api("state");
          if (!alive || request < settled) return;
          settled = request;
          // Keep the current rows usable until the complete snapshot is ready.
          // The browser applies the keyed row updates in one render.
          setData(state);
          setError(null);
        } catch (failure) {
          if (!alive || request < settled) return;
          settled = request;
          setError(
            failure && failure.message ? failure.message : "Timber failed",
          );
        }
      };
      void load();
      const timer = setInterval(() => {
        void load();
      }, 15000);
      const stopState = pocket.on("state", () => {
        void load();
      });
      return () => {
        alive = false;
        clearInterval(timer);
        stopState();
      };
    }, []);

    useEffect(() => {
      if (
        typeof window === "undefined" ||
        typeof window.matchMedia !== "function"
      ) {
        return undefined;
      }
      const narrow = window.matchMedia("(max-width: 600px)");
      const update = () => setShowBehind(!narrow.matches);
      narrow.addEventListener("change", update);
      return () => narrow.removeEventListener("change", update);
    }, []);

    useEffect(
      () => () => {
        draftRun.current += 1;
      },
      [],
    );

    const doCreate = async (event) => {
      event.preventDefault();
      const repo = (createRepo || (data && data.repositories[0]) || "").trim();
      if (!repo) {
        setError("Select a repository first.");
        return;
      }
      startAction("create");
      setNotice("");
      try {
        const result = await pocket.api(
          "create",
          { repo, name: name.trim(), upstream: upstream.trim() },
          { method: "POST" },
        );
        setNotice(`Created ${result.worktree.name}@${result.worktree.repo}.`);
        setCreating(false);
        setName("");
        setUpstream("");
        const state = await pocket.api("state");
        setData(state);
        setError(null);
        // A new worktree is for working in, so open its session now. A failure
        // here leaves the worktree made; the row's open button still works.
        try {
          await startSession(result.worktree);
        } catch (failure) {
          setNotice(
            `Created ${result.worktree.name}@${result.worktree.repo}, but its session did not open: ${failure && failure.message ? failure.message : "unknown error"}`,
          );
        }
      } catch (failure) {
        setError(
          failure && failure.message ? failure.message : "Create failed",
        );
      } finally {
        endAction("create");
      }
    };

    const doAdd = async (event) => {
      event.preventDefault();
      if (!source.trim()) {
        setError("Enter a repository URL or path.");
        return;
      }
      startAction("add");
      setNotice("");
      try {
        const result = await pocket.api(
          "repositories",
          { source: source.trim(), name: repoName.trim(), alias: alias.trim() },
          { method: "POST" },
        );
        setNotice(`Added repository ${result.repository}.`);
        setAdding(false);
        setSource("");
        setRepoName("");
        setAlias("");
        const state = await pocket.api("state");
        setData(state);
        setError(null);
      } catch (failure) {
        setError(failure && failure.message ? failure.message : "Add failed");
      } finally {
        endAction("add");
      }
    };

    // A rename moves the folder of every worktree of the repository, so the
    // sessions that worked in those folders keep the paths they had. The notice
    // says so, because the Open button of a moved row starts a new session.
    const doRenameRepo = async (repo) => {
      const to = renameTo.trim();
      if (!to) {
        setError("Enter the new repository name.");
        return;
      }
      startAction(repoAction("repo-rename", repo));
      setNotice("");
      try {
        const result = await pocket.api(
          "repo-rename",
          { repo, to },
          { method: "POST" },
        );
        const moved =
          result.worktrees === 0
            ? ""
            : ` Moved ${result.worktrees} worktree folder${result.worktrees === 1 ? "" : "s"}; sessions in the old ones no longer open them.`;
        setNotice(`Renamed ${result.from} to ${result.to}.${moved}`);
        setRenaming(null);
        setRenameTo("");
        // The create form's picker held the old name, which is now no option.
        setCreateRepo("");
        setData(await pocket.api("state"));
        setError(null);
      } catch (failure) {
        setError(
          failure && failure.message ? failure.message : "Rename failed",
        );
      } finally {
        endAction(repoAction("repo-rename", repo));
      }
    };

    // One click removes: the server refuses a repository that still has
    // worktrees, so the button is drawn only for one that does not.
    const doRemoveRepo = async (repo) => {
      startAction(repoAction("repo-remove", repo));
      setNotice("");
      try {
        const result = await pocket.api(
          "repo-remove",
          { repo },
          { method: "POST" },
        );
        setNotice(`Removed repository ${result.removed}.`);
        setRenaming(null);
        setCreateRepo("");
        setData(await pocket.api("state"));
        setError(null);
      } catch (failure) {
        setError(
          failure && failure.message ? failure.message : "Remove failed",
        );
      } finally {
        endAction(repoAction("repo-remove", repo));
      }
    };

    // The sessions that worked in a folder, as the server answers them: the
    // ones this person sees, the archived ones left out.
    const folderSessions = async (path) => {
      const answer = await pocket.api(
        `sessions?path=${encodeURIComponent(path)}`,
      );
      return (answer && answer.sessions) || [];
    };

    // A session's folder is gone once its worktree is, so the sessions that
    // worked there go to the archive too: the app keeps them, and brings one
    // back when someone needs it. It answers how many it archived, of how many.
    const archiveSessions = async (path) => {
      let sessions;
      try {
        sessions = await folderSessions(path);
      } catch {
        // The sessions are unknown, so the notice says nothing about them.
        return null;
      }
      const results = await Promise.allSettled(
        sessions.map((session) =>
          callApp(`sessions/${session.id}`, { archived: true }),
        ),
      );
      return {
        total: sessions.length,
        done: results.filter((result) => result.status === "fulfilled").length,
      };
    };

    // What the notice says about the sessions that went with the worktree.
    const archivedWords = (archived) => {
      if (!archived || archived.total === 0) return "";
      const many =
        archived.total === 1 ? "1 session" : `${archived.total} sessions`;
      return archived.done === archived.total
        ? ` Archived ${many}.`
        : ` Archived ${archived.done} of ${many}.`;
    };

    // One click removes: the server refuses a worktree that is dirty or not
    // merged, so a stray tap cannot throw work away.
    const doRemove = async (worktree) => {
      startAction(rowAction("remove", worktree));
      setNotice("");
      try {
        const result = await pocket.api(
          "remove",
          { repo: worktree.repo, name: worktree.name },
          { method: "POST" },
        );
        const archived = await archiveSessions(worktree.path);
        setNotice(`Removed ${result.removed}.${archivedWords(archived)}`);
        const state = await pocket.api("state");
        setData(state);
        setError(null);
      } catch (failure) {
        setError(
          failure && failure.message ? failure.message : "Remove failed",
        );
      } finally {
        endAction(rowAction("remove", worktree));
      }
    };

    // Show a session, and put away the screen that was in its place. Current
    // apps close an extension's page when their navigation shows a conversation,
    // and an older one leaves the page over the session, so close it here too.
    // A panel goes only where it covers the conversation: one docked beside it
    // leaves room for the session the person just opened.
    const showSession = (id) => {
      pocket.openConversation(id);
      pocket.closePage();
      const docks =
        typeof window.matchMedia === "function" &&
        window.matchMedia(PANEL_DOCKS).matches;
      if (typeof pocket.closePanel === "function" && !docks) {
        pocket.closePanel();
      }
    };

    // Start an ordinary session, independent of the conversation in this tab.
    const startSession = async (worktree) => {
      const payload = await pocket.api("start-session", {
        repo: worktree.repo,
        name: worktree.name,
      });
      const target = payload && payload.id;
      if (typeof target !== "number") {
        throw new Error("The session did not open.");
      }
      showSession(target);
    };

    // The session a worktree already has, or null: the newest one in its folder
    // that is titled as the worktree is. A session a person started there by
    // hand keeps the title the app gave it, so it is not the worktree's one.
    const worktreeSession = async (worktree) => {
      const title = sessionTitle(worktree);
      const sessions = await folderSessions(worktree.path);
      return sessions.find((session) => session.title === title) || null;
    };

    // Show a worktree's session: the one that already works there, so that a
    // second tap continues the work left in it instead of hiding it behind a
    // new session, else a new one.
    const openSession = async (worktree) => {
      let existing = null;
      try {
        existing = await worktreeSession(worktree);
      } catch {
        // The sessions are unknown, so this starts one as it always did.
      }
      if (existing) {
        showSession(existing.id);
        return;
      }
      await startSession(worktree);
    };

    const doOpen = async (worktree) => {
      startAction(rowAction("open", worktree));
      setNotice("");
      try {
        await openSession(worktree);
      } catch (failure) {
        setError(failure && failure.message ? failure.message : "Open failed");
      } finally {
        endAction(rowAction("open", worktree));
      }
    };

    // The PR is not opened in a tab here: the row links it, so the person
    // decides where to read it.
    const doPr = async (worktree, title, body, autoMerge) => {
      startAction(rowAction("pr", worktree));
      setNotice("");
      try {
        const result = await pocket.api(
          "pr",
          { repo: worktree.repo, name: worktree.name, title, body, autoMerge },
          { method: "POST" },
        );
        // Close this row's form only: another row may have opened one while
        // this PR was being created.
        setPrWorktree((open) =>
          open && open.repo === worktree.repo && open.name === worktree.name
            ? null
            : open,
        );
        setNotice(
          result.created
            ? `Created PR #${result.number}.${autoMerge ? " Auto-merge is on." : ""}`
            : `PR #${result.number} already exists.`,
        );
        setError(null);
        // Re-read so the row shows the PR and its merge state. The server
        // warmed its PR cache before it answered.
        try {
          setData(await pocket.api("state"));
        } catch {
          // The PR exists; the next poll shows it.
        }
      } catch (failure) {
        setError(failure && failure.message ? failure.message : "PR failed");
      } finally {
        endAction(rowAction("pr", worktree));
      }
    };

    // One request: the server runs the `pi` CLI in the worktree and answers
    // with a draft. The wait can be minutes, so the form shows a spinner and
    // leaves manual entry available.
    const doDraft = async (worktree) => {
      const source = pocket.conversationId();
      if (source == null) {
        setError("Open a session to generate a PR draft.");
        return;
      }
      const run = ++draftRun.current;
      const active = () =>
        run === draftRun.current && pocket.conversationId() === source;
      setDrafting(true);
      setError(null);
      try {
        const draft = await pocket.api(
          `pr-draft/${source}`,
          { repo: worktree.repo, name: worktree.name },
          { method: "POST" },
        );
        if (!active()) return;
        setPrTitle(draft.title);
        setPrBody(draft.body);
      } catch (failure) {
        if (active()) {
          setError(
            failure && failure.message
              ? failure.message
              : "Draft generation failed",
          );
        }
      } finally {
        if (run === draftRun.current) setDrafting(false);
      }
    };

    const doPush = async (worktree) => {
      startAction(rowAction("push", worktree));
      setNotice("");
      try {
        const result = await pocket.api(
          "push",
          { repo: worktree.repo, name: worktree.name },
          { method: "POST" },
        );
        // The server read this row again after the push, so its button shows
        // what it can do now: merge the open PR, or open the create form. Every
        // other row keeps what it had.
        setData((previous) => withWorktreeState(previous, result.state));
        setError(null);
      } catch (failure) {
        setError(failure && failure.message ? failure.message : "Push failed");
      } finally {
        endAction(rowAction("push", worktree));
      }
    };

    // One click merges: the server re-reads the PR and refuses it while a
    // blocker stands. A stack line names its PR, and the server merges that PR
    // and every PR below it; the top PR lands the whole stack. A single PR
    // pins the merge to the head commit the server just read, so a tap merges
    // the PR the row shows.
    const doMerge = async (worktree, number = null) => {
      const id =
        number === null
          ? rowAction("merge", worktree)
          : stackAction("merge", worktree, number);
      startAction(id);
      setNotice("");
      try {
        const body = { repo: worktree.repo, name: worktree.name };
        if (number !== null) body.number = number;
        const result = await pocket.api("merge", body, { method: "POST" });
        setNotice(
          result.whole
            ? `Merged the whole stack (PR #${result.merged}).`
            : result.stack
              ? `Merged the stack up to PR #${result.merged}.`
              : `Merged PR #${result.merged}.`,
        );
        // The server read this row again after the merge, so its buttons show
        // what they can do now: delete once every PR in the stack has merged,
        // or merge the next PR. Every other row keeps what it had.
        setData((previous) => withWorktreeState(previous, result.state));
        setError(null);
      } catch (failure) {
        setError(failure && failure.message ? failure.message : "Merge failed");
        // The route read the PR again to refuse the merge, and it handed the
        // row that reading: show it, instead of a button that can only fail
        // again. The next poll would say the same thing a minute later.
        try {
          setData(await pocket.api("state"));
        } catch {
          // Keep the reason on screen; the next poll re-reads the row.
        }
      } finally {
        endAction(id);
      }
    };

    const currentSort =
      SORT_MODES.find((mode) => mode.id === sort) || SORT_MODES[0];
    const cycleSort = () => {
      const at = SORT_MODES.indexOf(currentSort);
      setSort(SORT_MODES[(at + 1) % SORT_MODES.length].id);
    };
    const sortIcon = (mode) =>
      html`<svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d=${mode.d} />
      </svg>`;

    const worktrees = (data && data.worktrees) || [];
    const needle = search.trim().toLowerCase();

    // The stack a worktree's PR belongs to, or null. A stack shares one
    // worktree, so it is one row, not one row per branch.
    const stackOf = (w) => {
      const entry = data && data.prs ? data.prs[rowKey(w)] : null;
      return entry && entry.stack ? entry.stack : null;
    };

    // The worktree the session this tab shows works in. Null when this tab
    // shows no session, or one that works somewhere else.
    const pinned = findSessionWorktree(worktrees, sessionPath);
    const pinnedKey = pinned ? rowKey(pinned) : null;

    const filtered = worktrees
      .filter((w) => {
        if (pinned && rowKey(w) === pinnedKey) return false;
        if (!needle) return true;
        const fields = [
          `${w.name}@${w.repo}`,
          `${w.name} @ ${w.repo}`,
          w.name,
          w.repo,
          w.path || "",
          w.upstream || "",
          w.clean ? "clean" : "dirty",
          w.merged ? "merged" : "",
          w.statusError ? "status error" : "",
          `ahead ${w.ahead ?? 0}`,
          `behind ${w.behind ?? 0}`,
          w.todoTotal !== undefined
            ? `todo ${w.todoDone ?? 0}/${w.todoTotal}`
            : "",
          w.pullRequest || "",
          ...(stackOf(w)?.prs.flatMap((pr) => [pr.branch, `#${pr.number}`]) ??
            []),
        ];
        return fields.some((f) => f.toLowerCase().includes(needle));
      })
      .sort((a, b) => {
        if (sort === "repo")
          return a.repo.localeCompare(b.repo) || a.name.localeCompare(b.name);
        if (sort === "name")
          return a.name.localeCompare(b.name) || a.repo.localeCompare(b.repo);
        return 0;
      });

    // The session's worktree stays in view and first, whatever the search and
    // the sort say, so the row a person is working in does not move away.
    const rows = pinned ? [pinned, ...filtered] : filtered;

    const safeToRemove = (w) => {
      const stack = stackOf(w);
      return (
        w.clean &&
        !w.statusError &&
        (w.merged || ((w.ahead ?? 0) === 0 && (w.behind ?? 0) === 0)) &&
        (!stack || stack.prs.every((pr) => pr.state === "MERGED"))
      );
    };

    // The PRs of a worktree's stack, under the worktree's name. Each PR has its
    // own link and merge button; the button's color says whether it can merge.
    // The top PR lands the whole stack, and a lower PR merges up to itself.
    const renderStackPr = (w, pr, stack) => {
      // The server marks the PR of the branch this worktree checks out, which
      // need not be named after the worktree.
      const current = pr.current;
      const top = pr === stack.prs[stack.prs.length - 1];
      const merged = pr.state === "MERGED";
      const closed = !merged && pr.state !== "OPEN";
      const color = merged
        ? "var(--magenta)"
        : closed
          ? "var(--faint)"
          : pr.blocker === null
            ? "var(--ok)"
            : pr.checks === "failed"
              ? "var(--err)"
              : dimShade("var(--warn)");
      const label = merged
        ? `PR #${pr.number} merged`
        : closed
          ? `PR #${pr.number} closed`
          : pr.blocker
            ? `Cannot merge PR #${pr.number}: ${pr.blocker}`
            : top
              ? `Merge the whole stack (top PR #${pr.number})`
              : `Merge the stack up to PR #${pr.number}`;
      return html`<div
        style=${{ display: "grid", gridTemplateColumns: `minmax(0,1fr) auto ${BUTTON_SIZE}px`, alignItems: "center", gap: "8px", minHeight: "26px" }}
      >
        <span
          style=${{ minWidth: "0", overflowWrap: "anywhere", fontSize: "12.5px", color: current ? "var(--text)" : "var(--muted)" }}
        >
          ${pr.branch}
          ${
            current &&
            html`<span
              title="Checked out in this worktree"
              style=${{ marginLeft: "6px", padding: "0 5px", fontSize: "10px", color: "var(--accent)", border: "1px solid color-mix(in srgb, var(--accent) 45%, transparent)", borderRadius: "999px" }}
              >current</span
            >`
          }
        </span>
        <a
          class="muted"
          href=${pr.url}
          target="_blank"
          rel="noreferrer"
          title=${pr.title || pr.url}
          style=${{ fontSize: "12.5px", whiteSpace: "nowrap", justifySelf: "end" }}
          >PR #${pr.number}</a
        >
        ${
          merged
            ? html`<span
                title="Merged"
                aria-label="Merged"
                style=${{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: `${BUTTON_SIZE}px`, height: `${BUTTON_SIZE}px`, color: "var(--magenta)" }}
                ><${Icon} name="check" size=${15}
              /></span>`
            : closed
              ? html`<span
                  title="Closed"
                  aria-label="Closed"
                  style=${{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: `${BUTTON_SIZE}px`, height: `${BUTTON_SIZE}px`, color: "var(--faint)" }}
                  >–</span
                >`
              : html`<button
                  type="button"
                  class="button small"
                  disabled=${toolbarBusy || rowBusy(w) || pr.blocker !== null}
                  title=${label}
                  aria-label=${label}
                  onClick=${() => doMerge(w, pr.number)}
                  style=${{ ...iconButton(BUTTON_SIZE), color, opacity: pr.blocker ? "0.85" : "1", background: top && pr.blocker === null ? "color-mix(in srgb, var(--ok) 16%, var(--card-2))" : "transparent", border: top && pr.blocker === null ? "1px solid color-mix(in srgb, var(--ok) 45%, transparent)" : "1px solid transparent", borderRadius: "4px" }}
                >
                  ${inFlight(
                    stackAction("merge", w, pr.number),
                    label,
                    mergeIcon(15),
                  )}
                </button>`
        }
      </div>`;
    };

    const renderStack = (w, stack, cachePr) => {
      const repo = (cachePr && cachePr.repo) || w.repo;
      const url = `https://github.com/${repo}/stack/${stack.number}`;
      const allMerged = stack.prs.every((pr) => pr.state === "MERGED");
      return html`<div
        style=${{ position: "relative", margin: "2px 0 2px 4px", paddingLeft: "14px" }}
      >
        <span
          aria-hidden="true"
          style=${{ position: "absolute", left: "3px", top: "3px", bottom: "3px", width: "1px", background: "linear-gradient(to bottom, color-mix(in srgb, var(--accent) 45%, transparent), var(--line))" }}
        ></span>
        <div
          style=${{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "7px", paddingBottom: "5px" }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            style=${{ flexShrink: 0, color: "var(--accent)" }}
          >
            <path d="M3 4h18v2H3zM3 10h18v2H3zM3 16h12v2H3z" />
          </svg>
          <a
            href=${url}
            target="_blank"
            rel="noreferrer"
            title=${url}
            style=${{ color: "var(--accent)", fontWeight: "600", fontSize: "12px", textDecoration: "none" }}
            >Stack #${stack.number}</a
          >
          <span class="small muted" style=${{ fontSize: "11.5px" }}
            >· ${stack.size} PRs</span
          >
          <span
            class="small muted"
            style=${{ fontSize: "11px", color: "var(--faint)" }}
            >${allMerged ? "all merged" : "top PR merges all"}</span
          >
          <a
            class="muted"
            href=${url}
            target="_blank"
            rel="noreferrer"
            title=${url}
            style=${{ marginLeft: "auto", display: "inline-flex", flexShrink: 0 }}
            ><${Icon} name="external" size=${13}
          /></a>
        </div>
        ${stack.prs.map((pr) => renderStackPr(w, pr, stack))}
      </div>`;
    };

    if (!data && !error) {
      return html`<${Loader} label="Reading Timber" />`;
    }

    return html`<section
      style=${{
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        height: "100%",
        padding: "12px 12px 0",
        fontSize: "13px",
      }}
    >
      <div
        style=${{ display: "grid", gridTemplateColumns: "auto minmax(0,1fr) auto", gap: "8px" }}
      >
        <div
          ref=${(el) => {
            menuAnchors.current.add = el;
          }}
          style=${{ position: "relative", display: "inline-flex", flex: "none" }}
        >
          <div
            style=${{ display: "inline-flex", alignItems: "stretch", alignSelf: "center", border: "1px solid var(--line)", borderRadius: "4px", overflow: "hidden" }}
          >
            <button
              type="button"
              class="button small"
              disabled=${toolbarBusy || !data || data.repositories.length === 0}
              title="New worktree"
              aria-label="New worktree"
              onClick=${() => {
                setOpenMenu(null);
                setCreating((v) => !v);
              }}
              style=${{ ...iconButton(BUTTON_SIZE), ...splitPart }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="currentColor"
                aria-hidden="true"
                style=${{ flexShrink: 0 }}
              >
                <path
                  d="M7.122.392a1.75 1.75 0 0 1 1.756 0l5.003 2.902c.83.481.83 1.68 0 2.162L8.878 8.358a1.75 1.75 0 0 1-1.756 0L2.119 5.456a1.25 1.25 0 0 1 0-2.162ZM8.125 1.69a.25.25 0 0 0-.25 0L3.244 4.375 7.875 7.06a.25.25 0 0 0 .25 0l4.63-2.685ZM1.602 7.789a.75.75 0 0 1 1.024-.272l5.249 3.044a.749.749 0 1 1-.753 1.296L1.874 8.813a.75.75 0 0 1-.272-1.024m0 3.5a.75.75 0 0 1 1.024-.272l5.249 3.044a.749.749 0 1 1-.753 1.296l-5.248-3.044a.75.75 0 0 1-.272-1.024M11.75 15.25v-2h-2a.75.75 0 0 1 0-1.5h2v-2a.75.75 0 0 1 1.5 0v2h2a.75.75 0 0 1 0 1.5h-2v2a.75.75 0 0 1-1.5 0"
                />
              </svg>
            </button>
            <span
              aria-hidden="true"
              style=${{ width: "1px", background: "var(--line)" }}
            ></span>
            <button
              type="button"
              class="button small"
              disabled=${toolbarBusy}
              title="More actions"
              aria-label="More actions"
              aria-haspopup="menu"
              aria-expanded=${openMenu === "add"}
              onClick=${() => setOpenMenu(openMenu === "add" ? null : "add")}
              style=${{ ...splitPart, padding: "0 8px" }}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 16 16"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  d="M4.427 7.427l3.396 3.396a.25.25 0 00.354 0l3.396-3.396A.25.25 0 0011.396 7H4.604a.25.25 0 00-.177.427z"
                />
              </svg>
            </button>
          </div>
          ${
            openMenu === "add" &&
            html`<div
              role="menu"
              style=${{ position: "absolute", top: "calc(100% + 4px)", left: "0", zIndex: "5", minWidth: "170px", padding: "4px", background: "var(--bg)", border: "1px solid var(--line)", borderRadius: "6px", boxShadow: "0 8px 24px rgba(0,0,0,0.4)" }}
            >
              <button
                type="button"
                role="menuitem"
                style=${{ display: "flex", alignItems: "center", gap: "8px", width: "100%", padding: "8px 10px", border: "none", borderRadius: "4px", background: "transparent", color: "var(--text)", textAlign: "left", whiteSpace: "nowrap", cursor: "pointer" }}
                onClick=${() => {
                  setOpenMenu(null);
                  setAdding(true);
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                  style=${{ flexShrink: 0 }}
                >
                  <path
                    d="M1 2.5A2.5 2.5 0 0 1 3.5 0h8.75a.75.75 0 0 1 .75.75V6a.75.75 0 0 1-1.5 0V1.5h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 3.5 9h3a.75.75 0 0 1 0 1.5h-3a1 1 0 0 0 0 2h3a.75.75 0 0 1 0 1.5h-3A2.5 2.5 0 0 1 1 11.5v-9Z"
                  />
                  <path
                    d="M12.21 13.479a.75.75 0 1 0 1.061 1.061l2.504-2.505a.75.75 0 0 0 0-1.061L13.271 8.47a.75.75 0 0 0-1.061 1.06l1.224 1.225H8.75a.75.75 0 1 0 0 1.5h4.685l-1.225 1.224Z"
                  />
                </svg>
                <span>Import repo</span>
              </button>
              <span
                aria-hidden="true"
                style=${{ display: "block", height: "1px", margin: "4px 0", background: "var(--line)" }}
              ></span>
              <button
                type="button"
                role="menuitem"
                style=${{ display: "flex", alignItems: "center", gap: "8px", width: "100%", padding: "8px 10px", border: "none", borderRadius: "4px", background: "transparent", color: "var(--text)", textAlign: "left", whiteSpace: "nowrap", cursor: "pointer" }}
                onClick=${() => {
                  setOpenMenu(null);
                  setShowRepos(true);
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                  style=${{ flexShrink: 0 }}
                >
                  <path d=${REPO_ICON} />
                </svg>
                <span>Repositories</span>
              </button>
            </div>`
          }
        </div>
        <input
          type="search"
          aria-label="Find worktrees"
          value=${search}
          placeholder="Search worktrees"
          onInput=${(e) => setSearch(e.target.value)}
          style=${{ height: `${HEADER_HEIGHT}px`, padding: "0 10px" }}
        />
        <div
          ref=${(el) => {
            menuAnchors.current.sort = el;
          }}
          style=${{ position: "relative", display: "inline-flex", flex: "none" }}
        >
          <div
            style=${{ display: "inline-flex", alignItems: "stretch", alignSelf: "center", border: "1px solid var(--line)", borderRadius: "4px", overflow: "hidden" }}
          >
            <button
              type="button"
              class="button small"
              title="Choose how to sort"
              aria-label="Choose how to sort"
              aria-haspopup="menu"
              aria-expanded=${openMenu === "sort"}
              onClick=${() => setOpenMenu(openMenu === "sort" ? null : "sort")}
              style=${{ ...splitPart, padding: "0 8px" }}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 16 16"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  d="M4.427 7.427l3.396 3.396a.25.25 0 00.354 0l3.396-3.396A.25.25 0 0011.396 7H4.604a.25.25 0 00-.177.427z"
                />
              </svg>
            </button>
            <span
              aria-hidden="true"
              style=${{ width: "1px", background: "var(--line)" }}
            ></span>
            <button
              type="button"
              class="button small"
              title=${`Sort: ${currentSort.label}. Click to change the order.`}
              aria-label=${`Sort: ${currentSort.label}`}
              onClick=${cycleSort}
              style=${{ ...iconButton(BUTTON_SIZE), ...splitPart }}
            >
              ${sortIcon(currentSort)}
            </button>
          </div>
          ${
            openMenu === "sort" &&
            html`<div
              role="menu"
              style=${{ position: "absolute", top: "calc(100% + 4px)", right: "0", zIndex: "5", minWidth: "170px", padding: "4px", background: "var(--bg)", border: "1px solid var(--line)", borderRadius: "6px", boxShadow: "0 8px 24px rgba(0,0,0,0.4)" }}
            >
              ${SORT_MODES.map(
                (mode) =>
                  html`<button
                    key=${mode.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked=${mode.id === sort}
                    style=${{ display: "flex", alignItems: "center", gap: "8px", width: "100%", padding: "8px 10px", border: "none", borderRadius: "4px", background: mode.id === sort ? "var(--line)" : "transparent", color: "var(--text)", textAlign: "left", whiteSpace: "nowrap", cursor: "pointer" }}
                    onClick=${() => {
                      setSort(mode.id);
                      setOpenMenu(null);
                    }}
                  >
                    ${sortIcon(mode)}
                    <span>${mode.label}</span>
                  </button>`,
              )}
            </div>`
          }
        </div>
      </div>
      <div
        style=${{ flex: "1", minHeight: "0", overflowY: "auto", display: "flex", flexDirection: "column", gap: "10px" }}
      >
        ${error && html`<div class="error-box">${error}</div>`}
        ${notice && html`<div class="small" role="status">${notice}</div>`}
        ${
          data &&
          data.warnings &&
          data.warnings.length > 0 &&
          html`<div class="small muted">
            ${data.warnings.map((w, i) => html`<p key=${i}>${w}</p>`)}
          </div>`
        }
        ${
          adding &&
          html`<form onSubmit=${doAdd} style=${BOXED}>
            <label
              style=${{ display: "flex", flexDirection: "column", gap: "4px" }}
            >
              <span class="small">Repository URL or path</span>
              <input
                value=${source}
                disabled=${toolbarBusy}
                onInput=${(e) => setSource(e.target.value)}
                placeholder="git@github.com:org/repo or /path/to/repo"
              />
            </label>
            <label
              style=${{ display: "flex", flexDirection: "column", gap: "4px" }}
            >
              <span class="small">Repository name (optional)</span>
              <input
                value=${repoName}
                disabled=${toolbarBusy}
                onInput=${(e) => setRepoName(e.target.value)}
              />
            </label>
            <label
              style=${{ display: "flex", flexDirection: "column", gap: "4px" }}
            >
              <span class="small">Alias (optional)</span>
              <input
                value=${alias}
                disabled=${toolbarBusy}
                onInput=${(e) => setAlias(e.target.value)}
              />
            </label>
            <div style=${{ display: "flex", gap: "6px" }}>
              <button
                class="button primary"
                type="submit"
                disabled=${toolbarBusy || !source.trim()}
              >
                ${inFlight("add", "Add repo", "Add repo")}
              </button>
              <button
                type="button"
                class="button"
                disabled=${toolbarBusy}
                onClick=${() => setAdding(false)}
              >
                Cancel
              </button>
            </div>
          </form>`
        }
        ${
          creating &&
          html`<form onSubmit=${doCreate} style=${BOXED}>
            <label
              style=${{ display: "flex", flexDirection: "column", gap: "4px" }}
            >
              <span class="small">Repository</span>
              <select
                value=${createRepo || (data && data.repositories[0]) || ""}
                disabled=${toolbarBusy}
                onChange=${(e) => setCreateRepo(e.target.value)}
              >
                ${(data ? data.repositories : []).map(
                  (r) => html`<option key=${r} value=${r}>${r}</option>`,
                )}
              </select>
            </label>
            <label
              style=${{ display: "flex", flexDirection: "column", gap: "4px" }}
            >
              <span class="small"
                >Branch name (optional — Timber chooses when empty)</span
              >
              <input
                value=${name}
                disabled=${toolbarBusy}
                placeholder="Let Timber choose"
                onInput=${(e) => setName(e.target.value)}
              />
            </label>
            <label
              style=${{ display: "flex", flexDirection: "column", gap: "4px" }}
            >
              <span class="small">Upstream (optional)</span>
              <input
                value=${upstream}
                disabled=${toolbarBusy}
                placeholder="Repository default"
                onInput=${(e) => setUpstream(e.target.value)}
              />
            </label>
            <div style=${{ display: "flex", gap: "6px" }}>
              <button
                class="button primary"
                type="submit"
                disabled=${toolbarBusy}
              >
                ${inFlight("create", "Create worktree", "Create worktree")}
              </button>
              <button
                type="button"
                class="button"
                disabled=${toolbarBusy}
                onClick=${() => setCreating(false)}
              >
                Cancel
              </button>
            </div>
          </form>`
        }
        ${
          showRepos &&
          html`<div role="group" aria-label="Repositories" style=${BOXED}>
            <div style=${{ display: "flex", alignItems: "center", gap: "8px" }}>
              <strong>Repositories</strong>
              <button
                type="button"
                class="button small"
                disabled=${toolbarBusy}
                onClick=${() => {
                  setShowRepos(false);
                  setRenaming(null);
                }}
                style=${{ marginLeft: "auto", flex: "none" }}
              >
                Done
              </button>
            </div>
            ${
              data &&
              data.repositories.length === 0 &&
              html`<p class="small muted" style=${{ margin: "0" }}>
                No repositories yet. Import one to start.
              </p>`
            }
            ${(data ? data.repositories : []).map((repo) => {
              const count = worktrees.filter((w) => w.repo === repo).length;
              const busy = repoBusy(repo);
              return html`<div
                key=${repo}
                style=${{ display: "flex", flexDirection: "column", gap: "6px", borderTop: "1px solid var(--line)", paddingTop: "8px" }}
              >
                <div
                  style=${{ display: "flex", alignItems: "baseline", gap: "8px" }}
                >
                  <span style=${{ minWidth: "0", overflowWrap: "anywhere" }}
                    >${repo}</span
                  >
                  <span
                    class="small muted"
                    style=${{ marginLeft: "auto", flex: "none", whiteSpace: "nowrap" }}
                    >${count === 0 ? "No worktrees" : `${count} worktree${count === 1 ? "" : "s"}`}</span
                  >
                </div>
                <div style=${{ display: "flex", gap: "6px" }}>
                  <button
                    type="button"
                    class="button small"
                    disabled=${toolbarBusy || busy}
                    title=${`Rename ${repo}`}
                    aria-label=${`Rename ${repo}`}
                    aria-expanded=${renaming === repo}
                    onClick=${() => {
                      setRenameTo(repo);
                      setRenaming(renaming === repo ? null : repo);
                    }}
                  >
                    Rename
                  </button>
                  ${
                    count === 0 &&
                    html`<button
                      type="button"
                      class="button small"
                      disabled=${toolbarBusy || busy}
                      title=${`Remove repository ${repo}`}
                      aria-label=${`Remove repository ${repo}`}
                      onClick=${() => doRemoveRepo(repo)}
                      style=${{ ...iconButton(BUTTON_SIZE), color: REMOVE_COLOR }}
                    >
                      ${inFlight(repoAction("repo-remove", repo), `Remove repository ${repo}`, html`<${Icon} path=${TRASH_PATH} size=${14} />`)}
                    </button>`
                  }
                </div>
                ${
                  renaming === repo &&
                  html`<form
                    onSubmit=${(event) => {
                      event.preventDefault();
                      if (toolbarBusy || busy) return;
                      void doRenameRepo(repo);
                    }}
                    style=${{ display: "flex", flexDirection: "column", gap: "6px" }}
                  >
                    <input
                      value=${renameTo}
                      disabled=${toolbarBusy || busy}
                      aria-label=${`New name for ${repo}`}
                      onInput=${(e) => setRenameTo(e.target.value)}
                    />
                    <div style=${{ display: "flex", gap: "6px" }}>
                      <button
                        class="button primary"
                        type="submit"
                        disabled=${toolbarBusy || busy || !renameTo.trim()}
                      >
                        ${inFlight(repoAction("repo-rename", repo), `Rename ${repo}`, "Rename")}
                      </button>
                      <button
                        class="button"
                        type="button"
                        disabled=${toolbarBusy || busy}
                        onClick=${() => setRenaming(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>`
                }
              </div>`;
            })}
          </div>`
        }
        ${
          data &&
          rows.length === 0 &&
          html`<p>
            ${worktrees.length ? "No matching worktrees." : "No worktrees yet. Create one above."}
          </p>`
        }

        <ul
          style=${{ display: "flex", flexDirection: "column", listStyle: "none", margin: 0, padding: 0 }}
        >
          ${rows.map((w) => {
            const key = rowKey(w);
            const cachePr = data && data.prs ? data.prs[key] : null;
            const stack = cachePr && cachePr.stack ? cachePr.stack : null;
            // The open PR comes from the server's own `gh pr view` read in the
            // worktree's folder, so it also finds PRs made outside this page,
            // in a session or on GitHub itself.
            const prUrl = (cachePr && cachePr.url) || null;
            const repoUrl =
              cachePr && cachePr.repo
                ? `https://github.com/${cachePr.repo}`
                : null;
            const prLabel =
              cachePr && cachePr.number !== undefined
                ? `PR #${cachePr.number}`
                : w.pullRequest
                  ? `PR ${w.pullRequest}`
                  : null;
            // Compare with origin/<branch> when it exists. For a new remote
            // branch, compare with the upstream to find commits to publish.
            const canUpload = Boolean(
              cachePr && cachePr.unpushed > 0 && cachePr.ff && !w.statusError,
            );
            // origin/<branch> has commits this branch lacks, so a PR would
            // publish the wrong history. Block it until the branch is synced.
            const behindRemote = Boolean(
              cachePr && cachePr.destExists && !cachePr.ff && !w.statusError,
            );
            // The merge button needs an open PR. Its reason is null when ready.
            const openPr = Boolean(prUrl);
            const mergeReason = openPr ? (cachePr.mergeBlocker ?? null) : null;
            // A removal needs a worktree that is merged or fully in sync and
            // clean; otherwise the worktree is not going anywhere.
            const removable = safeToRemove(w);
            // Exactly one action button per row, and only when it can act. A
            // removal or a merge that cannot happen is not drawn; the row's
            // note and the PR link carry the rest.
            const action = w.merged
              ? removable
                ? "delete"
                : null
              : removable
                ? "delete"
                : canUpload
                  ? "push"
                  : stack
                    ? null
                    : openPr
                      ? mergeReason === null
                        ? "merge"
                        : "open-pr"
                      : behindRemote
                        ? "blocked"
                        : w.statusError
                          ? null
                          : "create-pr";

            // The color says what the one button will do, and whether it can.
            const actionStyle = {
              color: actionColor(action, w, cachePr && cachePr.checks),
            };
            // The row of the worktree this session works in: a pill in a gutter
            // says why it sits above the rows the sort put there. Every row
            // keeps that gutter, so their text and buttons line up.
            const current = pinned !== null && rowKey(w) === pinnedKey;
            return html`<li
              key=${`${w.repo}/${w.name}`}
              title=${current ? "This session works here" : undefined}
              style=${{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                borderTop: "1px solid var(--line)",
                paddingTop: "10px",
                paddingBottom: "10px",
                paddingLeft: "10px",
                paddingRight: "10px",
              }}
            >
              ${
                current &&
                html`<span
                  aria-hidden="true"
                  style=${{ position: "absolute", left: "2px", top: "9px", bottom: "9px", width: "3px", borderRadius: "2px", background: "var(--accent)", opacity: "0.85" }}
                ></span>`
              }
              <div
                style=${{ display: "flex", alignItems: "baseline", gap: "8px" }}
              >
                <span style=${{ minWidth: "0", overflowWrap: "anywhere" }}>
                  <span title=${w.path}>${w.name}</span>
                  <span class="muted"> @ </span>
                  ${
                    repoUrl
                      ? html`<a
                          class="muted"
                          href=${repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          title=${repoUrl}
                          >${w.repo}</a
                        >`
                      : html`<span
                          class="muted"
                          title=${w.upstream ? `Upstream: ${w.upstream}` : "No upstream"}
                          >${w.repo}</span
                        >`
                  }
                </span>
                ${
                  // Right-aligned, so the link sits in the same place on every
                  // row and leaves the name as much room as it needs. A stack
                  // row has no link here: each of its PRs links itself below.
                  !stack &&
                  prLabel &&
                  (prUrl
                    ? html`<a
                        class="muted"
                        href=${prUrl}
                        target="_blank"
                        rel="noreferrer"
                        title=${cachePr.title || prUrl}
                        style=${{ marginLeft: "auto", flex: "none", whiteSpace: "nowrap" }}
                        >${prLabel}</a
                      >`
                    : html`<span
                        class="muted"
                        title="The extension has no link for this number yet. Refresh to read it."
                        style=${{ marginLeft: "auto", flex: "none", whiteSpace: "nowrap" }}
                        >${prLabel}</span
                      >`)
                }
              </div>
              ${stack && renderStack(w, stack, cachePr)}
              <div style=${{ display: "flex", alignItems: "center" }}>
                <button
                  class="button small"
                  disabled=${toolbarBusy || rowBusy(w)}
                  title=${`Open session in ${w.path}`}
                  aria-label=${`Open session in ${w.name}@${w.repo}`}
                  onClick=${() => doOpen(w)}
                  style=${{ ...iconButton(BUTTON_SIZE) }}
                >
                  ${inFlight(rowAction("open", w), `Open session in ${w.name}@${w.repo}`, html`<${Icon} name="chat" size=${16} />`)}
                </button>
                <span
                  class="muted"
                  title=${
                    w.todoTotal === undefined
                      ? "No TODOs"
                      : `TODO ${w.todoDone ?? 0} of ${w.todoTotal} done`
                  }
                  style=${{ ...ROW_ITEM, minWidth: "52px", marginLeft: "20px", gap: "4px", flex: "none" }}
                >
                  ${w.todoTotal === undefined ? "" : html`<${Icon} name="check" size=${14} />`}
                  ${w.todoTotal === undefined ? "" : `${w.todoDone ?? 0}/${w.todoTotal}`}
                </span>
                <span
                  class="muted"
                  title=${
                    w.review
                      ? `Review ${w.review.approved} of ${w.review.total} approved`
                      : "Review status unknown"
                  }
                  style=${{ ...ROW_ITEM, minWidth: "48px", marginLeft: "8px", gap: "4px", flex: "none" }}
                >
                  <${Icon} name="eye" size=${14} />
                  ${w.review ? `${w.review.approved}/${w.review.total}` : "?"}
                </span>
                <div
                  style=${{ display: "flex", alignItems: "center", gap: "6px", marginLeft: "auto" }}
                >
                  <span
                    class="muted mono"
                    style=${{ ...ROW_ITEM, width: showBehind ? "64px" : "46px", flex: "none", justifyContent: "flex-end" }}
                  >
                    ${
                      (w.ahead ?? 0) > 0 &&
                      html`<span
                        title=${`${w.ahead} commit${w.ahead === 1 ? "" : "s"} ahead`}
                        >↑${w.ahead}</span
                      >`
                    }
                    ${
                      showBehind &&
                      (w.behind ?? 0) > 0 &&
                      html`<span
                        title=${`${w.behind} commit${w.behind === 1 ? "" : "s"} behind`}
                        >↓${w.behind}</span
                      >`
                    }
                  </span>
                  ${
                    action === "delete" &&
                    html`<button
                      class="button small"
                      disabled=${toolbarBusy || rowBusy(w)}
                      title=${`Remove ${w.name}@${w.repo}`}
                      aria-label=${`Remove ${w.name}@${w.repo}`}
                      onClick=${() => doRemove(w)}
                      style=${{ ...iconButton(BUTTON_SIZE), ...actionStyle }}
                    >
                      ${inFlight(rowAction("remove", w), `Remove ${w.name}@${w.repo}`, html`<${Icon} path=${TRASH_PATH} size=${16} />`)}
                    </button>`
                  }
                  ${
                    action === "push" &&
                    html`<button
                      class="button small"
                      disabled=${toolbarBusy || rowBusy(w)}
                      title=${`Push ${cachePr.unpushed} commit${cachePr.unpushed === 1 ? "" : "s"} to origin/${w.name} for ${w.name}@${w.repo}`}
                      aria-label=${`Push unpushed commits for ${w.name}@${w.repo}`}
                      onClick=${() => doPush(w)}
                      style=${{ ...iconButton(BUTTON_SIZE), ...actionStyle }}
                    >
                      ${inFlight(
                        rowAction("push", w),
                        `Push unpushed commits for ${w.name}@${w.repo}`,
                        html`<svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="currentColor"
                          aria-hidden="true"
                          style=${{ flexShrink: 0 }}
                        >
                          <path
                            d="M2.75 14A1.75 1.75 0 0 1 1 12.25v-2.5a.75.75 0 0 1 1.5 0v2.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25v-2.5a.75.75 0 0 1 1.5 0v2.5A1.75 1.75 0 0 1 13.25 14Z"
                          />
                          <path
                            d="M11.78 4.72a.749.749 0 1 1-1.06 1.06L8.75 3.811V9.5a.75.75 0 0 1-1.5 0V3.811L5.28 5.78a.749.749 0 1 1-1.06-1.06l3.25-3.25a.749.749 0 0 1 1.06 0l3.25 3.25Z"
                          />
                        </svg>`,
                      )}
                    </button>`
                  }
                  ${
                    action === "merge" &&
                    html`<button
                      class="button small"
                      disabled=${toolbarBusy || rowBusy(w)}
                      title=${
                        mergeReason
                          ? `Cannot merge: ${mergeReason}`
                          : `Merge PR #${cachePr.number}`
                      }
                      aria-label=${`Merge PR #${cachePr.number} for ${w.name}@${w.repo}`}
                      onClick=${() => doMerge(w)}
                      style=${{ ...iconButton(BUTTON_SIZE), ...actionStyle }}
                    >
                      ${inFlight(
                        rowAction("merge", w),
                        `Merge PR #${cachePr.number} for ${w.name}@${w.repo}`,
                        mergeIcon(16),
                      )}
                    </button>`
                  }
                  ${
                    (action === "create-pr" || action === "open-pr") &&
                    html`<button
                      class="button small"
                      disabled=${toolbarBusy || rowBusy(w) || (!openPr && w.statusError)}
                      title=${
                        openPr
                          ? mergeReason
                            ? `Cannot merge yet (${mergeReason}); open PR #${cachePr.number}`
                            : `Open PR #${cachePr.number} for ${w.name}@${w.repo}`
                          : w.statusError
                            ? "Git status unknown"
                            : `Open or create a PR for ${w.name}@${w.repo}`
                      }
                      aria-label=${
                        openPr
                          ? `Open PR #${cachePr.number} for ${w.name}@${w.repo}`
                          : `Open or create a PR for ${w.name}@${w.repo}`
                      }
                      onClick=${() => {
                        if (prUrl) {
                          window.open(prUrl, "_blank", "noopener");
                          return;
                        }
                        draftRun.current += 1;
                        setDrafting(false);
                        setPrTitle("");
                        setPrBody("");
                        setPrAutoMerge(false);
                        setError(null);
                        setPrWorktree(w);
                      }}
                      style=${{ ...iconButton(BUTTON_SIZE), ...actionStyle }}
                    >
                      ${
                        // An open pull request wears the merge glyph, colored by
                        // what waits: the create glyph would say the pull
                        // request is still to be made.
                        openPr
                          ? mergeIcon(16)
                          : html`<svg
                              width="16"
                              height="16"
                              viewBox="0 0 16 16"
                              fill="currentColor"
                              aria-hidden="true"
                              style=${{ flexShrink: 0 }}
                            >
                              <path
                                d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z"
                              />
                            </svg>`
                      }
                    </button>`
                  }
                  ${
                    action === "blocked" &&
                    html`<button
                      class="button small"
                      disabled
                      title=${`origin/${w.name} has commits ${w.name}@${w.repo} lacks. Pull or rebase to sync before opening or updating a PR.`}
                      aria-label=${`Blocked: origin/${w.name} is ahead of ${w.name}@${w.repo}`}
                      style=${{ ...iconButton(BUTTON_SIZE), ...actionStyle }}
                    >
                      <${Icon}
                        path="M12 3l10 18H2L12 3zM12 10v4M12 17.5v.5"
                        size=${16}
                      />
                    </button>`
                  }
                </div>
              </div>
              ${
                prWorktree &&
                prWorktree.repo === w.repo &&
                prWorktree.name === w.name &&
                html`<form
                  onSubmit=${(event) => {
                    event.preventDefault();
                    if (toolbarBusy || rowBusy(w) || drafting) return;
                    if (!prTitle.trim() && prBody.trim()) {
                      setError(
                        "A PR subject is required when a body is provided.",
                      );
                      return;
                    }
                    void doPr(prWorktree, prTitle, prBody, prAutoMerge);
                  }}
                  style=${BOXED}
                >
                  <strong
                    >Create PR for ${prWorktree.name}@${prWorktree.repo}</strong
                  >
                  <span class="small muted"
                    >Leave both fields empty to use commit information. A draft
                    session continues if you cancel.</span
                  >
                  <label
                    style=${{ display: "flex", flexDirection: "column", gap: "4px" }}
                  >
                    <span class="small">Subject</span>
                    <input
                      value=${prTitle}
                      disabled=${toolbarBusy || rowBusy(w) || drafting}
                      onInput=${(e) => setPrTitle(e.target.value)}
                    />
                  </label>
                  <label
                    style=${{ display: "flex", flexDirection: "column", gap: "4px" }}
                  >
                    <span class="small">Body</span>
                    <textarea
                      value=${prBody}
                      disabled=${toolbarBusy || rowBusy(w) || drafting}
                      rows="5"
                      onInput=${(e) => setPrBody(e.target.value)}
                    ></textarea>
                  </label>
                  <label
                    style=${{ display: "flex", alignItems: "center", gap: "8px" }}
                  >
                    <input
                      type="checkbox"
                      checked=${prAutoMerge}
                      disabled=${toolbarBusy || rowBusy(w) || drafting}
                      onChange=${(e) => setPrAutoMerge(e.target.checked)}
                      style=${{ flex: "none", width: "16px", height: "16px", margin: "0", padding: "0", accentColor: "var(--accent)" }}
                    />
                    <span class="small">Auto-merge when the checks pass</span>
                  </label>
                  <div
                    style=${{ display: "flex", gap: "6px", flexWrap: "wrap" }}
                  >
                    <button
                      class="button"
                      type="button"
                      disabled=${toolbarBusy || rowBusy(w) || drafting || Boolean(prTitle.trim() || prBody.trim())}
                      title=${prTitle.trim() || prBody.trim() ? "Clear the subject and body to generate a draft" : "Generate a draft using the conversation model"}
                      onClick=${() => doDraft(prWorktree)}
                    >
                      ${drafting ? html`<${Spinner} label="Generating PR draft" />` : "Generate draft"}
                    </button>
                    <button
                      class="button primary"
                      type="submit"
                      disabled=${toolbarBusy || rowBusy(w) || drafting}
                    >
                      ${inFlight(rowAction("pr", prWorktree), `Create PR for ${prWorktree.name}@${prWorktree.repo}`, "Create PR")}
                    </button>
                    <button
                      class="button"
                      type="button"
                      disabled=${toolbarBusy || rowBusy(w)}
                      onClick=${() => {
                        draftRun.current += 1;
                        setDrafting(false);
                        setPrWorktree(null);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>`
              }
              ${
                (w.statusError || (w.merged && !removable)) &&
                html`<p class="small muted" role="status">
                  ${
                    w.statusError
                      ? "Git status could not be read. Removal is disabled."
                      : "Merged, but has uncommitted changes. Commit or discard them to remove."
                  }
                </p>`
              }
            </li>`;
          })}
        </ul>
      </div>

      <div
        style=${{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          flex: "none",
          borderTop: "1px solid var(--line)",
          paddingTop: "10px",
        }}
      >
        <span
          class="small muted"
          aria-live="polite"
          style=${{ marginRight: "auto" }}
          >${data ? `${rows.length} of ${worktrees.length} worktrees` : ""}</span
        >
        ${
          data
            ? html`<span
                class="small muted"
                title=${data.fetchError ? data.fetchError : "Worktrees and remotes refreshed"}
                style=${{ display: "inline-block", minWidth: "8ch", paddingRight: "6px", textAlign: "right", whiteSpace: "nowrap" }}
                >${timeAgo(data.fetchedAt)}</span
              >`
            : html`<span
                class="small"
                style=${{ display: "inline-block", minWidth: "8ch", paddingRight: "6px", textAlign: "right" }}
                >Stale</span
              >`
        }
        <button
          class="button small"
          disabled=${toolbarBusy}
          title="Refresh: list worktrees and fetch their remotes"
          aria-label="Refresh"
          onClick=${doRefresh}
          style=${{ ...iconButton(BUTTON_SIZE) }}
        >
          ${inFlight("refresh", "Refresh", html`<${Icon} name="reload" size=${16} />`)}
        </button>
      </div>
    </section>`;
  }

  /**
   * The tasks of one TODO list: the worktree or the repository to read, the
   * field that adds a task, the items, and the count. `scope` is the worktree's
   * own list or the list that a repository shares with every worktree of it.
   * The file is Markdown checkboxes; timber resolves it, and the server edits
   * one line at a time.
   */
  function TodoList({
    scope,
    busy,
    setBusy,
    current,
    currentKey,
    currentRepo,
  }) {
    const [list, setList] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    // The text of the item being added, and the id and text of the item whose
    // removal is armed: its next tap removes it, as in the worktree rows. The
    // one being edited holds the text of its field.
    const [draft, setDraft] = useState("");
    const [armed, setArmed] = useState(null);
    // Whether the footer's prune waits for its second tap.
    const [pruneArmed, setPruneArmed] = useState(false);
    const [editing, setEditing] = useState(null);
    const [editText, setEditText] = useState("");
    // Reading again after a write: the file is the truth, so every change
    // re-reads it, and the poll restarts with the new list.
    const [reloadTick, setReloadTick] = useState(0);
    const readRun = useRef(0);
    const draftInput = useRef(null);
    const armedTimer = useRef(null);
    const pruneTimer = useRef(null);
    const editInput = useRef(null);
    // Set by the first save of an edit, so the field's blur after Enter, or a
    // second tap, does not write the same text twice.
    const editSaved = useRef(false);

    // The list's address: a worktree needs its name, a repository needs none,
    // since its list belongs to the repository itself.
    const listAt =
      scope === "repo"
        ? currentRepo
          ? `todo?repo=${encodeURIComponent(currentRepo)}&scope=repo`
          : null
        : currentKey && current
          ? `todo?repo=${encodeURIComponent(current.repo)}&name=${encodeURIComponent(current.name)}&scope=worktree`
          : null;

    // Read the list when the list or the scope changes, and again every 15 s: a
    // session may write TODO.md while the panel is open.
    useEffect(() => {
      if (listAt === null) return undefined;
      const run = ++readRun.current;
      let alive = true;
      const load = async () => {
        try {
          const answer = await pocket.api(listAt);
          if (!alive || run !== readRun.current) return;
          setList(answer);
          setError(null);
        } catch (failure) {
          if (!alive || run !== readRun.current) return;
          setList(null);
          setError(
            failure && failure.message ? failure.message : "TODO failed",
          );
        }
      };
      setLoading(true);
      void load().finally(() => {
        if (alive && run === readRun.current) setLoading(false);
      });
      const timer = setInterval(() => {
        void load();
      }, 15000);
      return () => {
        alive = false;
        clearInterval(timer);
      };
    }, [listAt, reloadTick]);

    useEffect(
      () => () => {
        if (armedTimer.current) clearTimeout(armedTimer.current);
        if (pruneTimer.current) clearTimeout(pruneTimer.current);
      },
      [],
    );

    // A prune is armed for one list: another list is another file, so the
    // arming does not carry over to it.
    useEffect(() => {
      setPruneArmed(false);
      if (pruneTimer.current) clearTimeout(pruneTimer.current);
      pruneTimer.current = null;
    }, [listAt]);

    // The field of the item being edited takes the focus with the caret after
    // its last character, so a tap on the pencil types at the end of the task.
    useEffect(() => {
      if (editing === null || editInput.current === null) return;
      const field = editInput.current;
      field.focus();
      field.setSelectionRange(field.value.length, field.value.length);
    }, [editing]);

    // One write at a time. The answer is the list as timber reads the file
    // afterwards, and a re-read follows it, so the panel shows the file and not
    // what the write hoped it did.
    const write = async (route, fields) => {
      const target =
        scope === "repo"
          ? currentRepo
            ? { repo: currentRepo, name: "" }
            : null
          : current
            ? { repo: current.repo, name: current.name }
            : null;
      if (!target) return null;
      setBusy(true);
      setError(null);
      try {
        const answer = await pocket.api(
          route,
          { ...target, scope, ...fields },
          { method: "POST" },
        );
        setList(answer);
        return answer;
      } catch (failure) {
        setError(
          failure && failure.message ? failure.message : "The write failed",
        );
        return null;
      } finally {
        setBusy(false);
        setReloadTick((n) => n + 1);
      }
    };

    const addTodo = async (event) => {
      event.preventDefault();
      const text = draft.trim();
      if (!text || busy) return;
      const answer = await write("todo-add", { text });
      if (answer === null) return;
      setDraft("");
      if (draftInput.current) draftInput.current.focus();
    };

    const toggleTodo = (todo) => {
      if (busy) return;
      void write("todo-toggle", {
        id: todo.id,
        title: todo.title,
        complete: !todo.complete,
      });
    };

    // The item whose text is being edited: its line, or nothing.
    const startEdit = (todo) => {
      if (busy) return;
      editSaved.current = false;
      setEditing(`${todo.id}\0${todo.title}`);
      setEditText(todo.title);
    };

    // Enter, the save button, or a tap elsewhere keeps the text; an empty one,
    // or the text it started with, writes nothing.
    const saveEdit = (todo) => {
      if (editSaved.current) return;
      editSaved.current = true;
      setEditing(null);
      const text = editText.trim();
      if (text === "" || text === todo.title) return;
      void write("todo-edit", { id: todo.id, title: todo.title, text });
    };

    const cancelEdit = () => {
      editSaved.current = true;
      setEditing(null);
    };

    // A removal takes two taps: the first arms it, and the second within 5 s
    // drops the line. The ids are line numbers, so the title goes with them.
    const removeTodo = (todo) => {
      if (busy) return;
      const key = `${todo.id}\0${todo.title}`;
      if (armed !== key) {
        setArmed(key);
        if (armedTimer.current) clearTimeout(armedTimer.current);
        armedTimer.current = setTimeout(() => setArmed(null), 5000);
        return;
      }
      setArmed(null);
      if (armedTimer.current) clearTimeout(armedTimer.current);
      void write("todo-remove", { id: todo.id, title: todo.title });
    };

    const todos = (list && list.todos) || [];
    const done = list ? list.summary.complete : 0;
    const total = list ? list.summary.complete + list.summary.incomplete : 0;

    // A prune takes two taps, as a removal does: the first arms it, and the
    // second within 5 s removes every completed item. timber keeps an item that
    // still has open children, so the words say so before the first tap.
    const pruneDone = () => {
      if (busy || editing !== null) return;
      if (!pruneArmed) {
        setPruneArmed(true);
        if (pruneTimer.current) clearTimeout(pruneTimer.current);
        pruneTimer.current = setTimeout(() => setPruneArmed(false), 5000);
        return;
      }
      setPruneArmed(false);
      if (pruneTimer.current) clearTimeout(pruneTimer.current);
      void write("todo-prune", {});
    };

    // What the button does, in its tooltip and in the words that a screen
    // reader says: a prune removes completed items and keeps items that still
    // have open children.
    const pruneTitle = pruneArmed
      ? "Click again within 5s to remove the completed items; items with open children stay"
      : "Remove the completed items of this list; items with open children stay";

    return html`<form
        onSubmit=${addTodo}
        style=${{ display: "flex", gap: "6px", flex: "none" }}
      >
        <input
          ref=${(el) => {
            draftInput.current = el;
          }}
          value=${draft}
          placeholder="Add a task"
          aria-label="New task"
          disabled=${busy}
          onInput=${(e) => setDraft(e.target.value)}
          style=${{ flex: "1", minWidth: "0" }}
        />
        <button
          class="button primary"
          type="submit"
          disabled=${busy || !draft.trim()}
        >
          ${busy ? html`<${Spinner} label="Saving the task" />` : "Add"}
        </button>
      </form>
      <div
        style=${{ flex: "1", minHeight: "0", overflowY: "auto", display: "flex", flexDirection: "column", gap: "10px" }}
      >
        ${error && html`<div class="error-box">${error}</div>`}
        ${
          loading &&
          !list &&
          !error &&
          html`<${Loader} label="Reading TODOs" />`
        }
        ${
          list &&
          todos.length === 0 &&
          html`<p class="muted">
            No tasks in
            ${scope === "repo" ? "this repository's list" : "this worktree's list"}.
          </p>`
        }
        <ul
          style=${{ display: "flex", flexDirection: "column", listStyle: "none", margin: 0, padding: 0 }}
        >
          ${todos.map((todo) => {
            const removeKey = `${todo.id}\0${todo.title}`;
            const armedRow = armed === removeKey;
            const editingRow = editing === removeKey;
            return html`<li
              key=${`${todo.id}`}
              style=${{ borderTop: "1px solid var(--line)", paddingLeft: `${todo.depth * 14}px` }}
            >
              <div
                style=${{ display: "flex", alignItems: "center", gap: "6px", padding: "3px 0" }}
              >
                ${
                  editingRow
                    ? html`<input
                        ref=${editInput}
                        value=${editText}
                        disabled=${busy}
                        aria-label=${`Edit ${todo.title}`}
                        onInput=${(event) => setEditText(event.target.value)}
                        onKeyDown=${(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            saveEdit(todo);
                          } else if (event.key === "Escape") {
                            event.preventDefault();
                            cancelEdit();
                          }
                        }}
                        onBlur=${() => saveEdit(todo)}
                        style=${{ flex: "1", minWidth: "0", padding: "4px 8px" }}
                      />`
                    : html`<label
                        style=${{ display: "flex", alignItems: "flex-start", gap: "8px", minWidth: "0", flex: "1" }}
                      >
                        <input
                          type="checkbox"
                          checked=${todo.complete}
                          disabled=${busy}
                          aria-label=${`${todo.complete ? "Done" : "Open"}: ${todo.title}`}
                          onChange=${() => toggleTodo(todo)}
                          style=${{ flex: "none", width: "15px", height: "15px", margin: "2px 0 0", padding: "0", accentColor: "var(--accent)" }}
                        />
                        <span
                          style=${{
                            minWidth: "0",
                            overflowWrap: "anywhere",
                            ...(todo.complete
                              ? {
                                  color: "var(--muted)",
                                  textDecoration: "line-through",
                                }
                              : {}),
                          }}
                          >${todo.title}</span
                        >
                      </label>`
                }
                <button
                  class="button small"
                  type="button"
                  disabled=${busy}
                  title=${
                    editingRow
                      ? `Save the text of ${todo.title}`
                      : `Edit the text of ${todo.title}`
                  }
                  aria-label=${
                    editingRow
                      ? `Save the text of ${todo.title}`
                      : `Edit the text of ${todo.title}`
                  }
                  onClick=${() => (editingRow ? saveEdit(todo) : startEdit(todo))}
                  style=${{
                    ...iconButton(BUTTON_SIZE),
                    color: editingRow ? "var(--ok)" : "var(--text)",
                  }}
                >
                  ${
                    editingRow
                      ? html`<${Icon} name="check" size=${16} />`
                      : html`<${Icon} path=${PENCIL_PATH} size=${16} />`
                  }
                </button>
                <button
                  class="button small"
                  type="button"
                  disabled=${busy || editingRow}
                  title=${
                    armedRow
                      ? `Click again within 5s to remove ${todo.title}`
                      : `Remove ${todo.title}`
                  }
                  aria-label=${
                    armedRow
                      ? `Confirm remove ${todo.title}`
                      : `Remove ${todo.title}`
                  }
                  onClick=${() => removeTodo(todo)}
                  style=${{
                    ...iconButton(BUTTON_SIZE),
                    // The armed button shows a word instead of a glyph, so it
                    // grows to fit the word. The unarmed one keeps the square
                    // of the box, whose width a `width` of `undefined` would
                    // take away.
                    ...(armedRow ? { width: "auto", padding: "0 8px" } : {}),
                    fontSize: "12px",
                    fontWeight: armedRow ? "700" : "400",
                    color: armedRow ? "var(--err)" : REMOVE_COLOR,
                  }}
                >
                  ${
                    armedRow
                      ? "Remove?"
                      : html`<${Icon} path=${TRASH_PATH} size=${16} />`
                  }
                </button>
              </div>
            </li>`;
          })}
        </ul>
      </div>
      <div
        style=${{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          flex: "none",
          borderTop: "1px solid var(--line)",
          padding: "8px 0",
        }}
      >
        <span class="small muted" aria-live="polite"
          >${list ? `${done} of ${total} done` : ""}</span
        >
        <span
          class="small muted mono"
          title=${
            scope === "repo"
              ? "The list that every worktree of this repository shares"
              : "This worktree's own list"
          }
          style=${{ marginLeft: "auto", flex: "none" }}
          >TODO.md</span
        >
        ${
          list &&
          done > 0 &&
          html`<button
            class="button small"
            type="button"
            disabled=${busy || editing !== null}
            title=${pruneTitle}
            aria-label=${pruneTitle}
            onClick=${pruneDone}
            style=${
              pruneArmed
                ? {
                    ...iconButton(BUTTON_SIZE),
                    width: "auto",
                    padding: "0 8px",
                    fontSize: "12px",
                    fontWeight: "700",
                    color: "var(--err)",
                  }
                : { ...iconButton(BUTTON_SIZE), color: "inherit" }
            }
          >
            ${pruneArmed ? "Prune done?" : sparklesIcon(16)}
          </button>`
        }
      </div>`;
  }

  /**
   * The TODOs page: one toggle and the picker beside it, then the view that
   * they choose. The worktree's own list and the list that its repository
   * shares come from one worktree; the overview reads every registered
   * repository at once. A write locks the toggle with the list that it writes
   * to, so a tap cannot land on a list that the answer is about to replace.
   */
  function TodoPanel() {
    // The page opens on the overview, which reads every repository at once.
    const [scope, setScope] = useState("overview");
    // A write locks the list that it writes to, so a tap cannot land on a list
    // that the answer is about to replace.
    const [busy, setBusy] = useState(false);
    // The worktree that the Worktree view reads, and the repository that the
    // Repository view does. They live here, so that an alias of the overview
    // opens that repository's list and a switch back keeps the choice.
    const [worktreeChoice, setWorktreeChoice] = useState(null);
    const [repoChoice, setRepoChoice] = useState(null);

    // The worktrees, for the picker beside the tabs and for the session's own
    // worktree, and the registered repositories, for the repository scope's
    // picker. Neither read touches a pull request, so a panel that only shows
    // TODOs costs no `gh` call.
    const sessionPath = useSessionPath();
    const [listing, setListing] = useState(null);
    const [listingError, setListingError] = useState(null);
    const [repos, setRepos] = useState(null);
    const [reposError, setReposError] = useState(null);
    const lastSessionPath = useRef(null);

    useEffect(() => {
      let alive = true;
      const load = async () => {
        try {
          const state = await pocket.api("state");
          if (!alive) return;
          setListing(state);
          setListingError(null);
        } catch (failure) {
          if (!alive) return;
          setListingError(
            failure && failure.message ? failure.message : "Timber failed",
          );
        }
      };
      void load();
      const timer = setInterval(() => {
        void load();
      }, 15000);
      return () => {
        alive = false;
        clearInterval(timer);
      };
    }, []);

    // The registered repositories, read while the repository scope is on: the
    // worktree listing above has no repository without a worktree.
    useEffect(() => {
      if (scope !== "repo") return undefined;
      let alive = true;
      const load = async () => {
        try {
          const answer = await pocket.api("repo-summaries");
          if (!alive) return;
          setRepos(
            Array.isArray(answer && answer.repositories)
              ? answer.repositories
              : [],
          );
          setReposError(null);
        } catch (failure) {
          if (!alive) return;
          setReposError(
            failure && failure.message ? failure.message : "Timber failed",
          );
        }
      };
      void load();
      const timer = setInterval(() => {
        void load();
      }, 15000);
      return () => {
        alive = false;
        clearInterval(timer);
      };
    }, [scope]);

    useEffect(() => {
      if (
        lastSessionPath.current !== null &&
        lastSessionPath.current !== sessionPath
      ) {
        setWorktreeChoice(null);
        setRepoChoice(null);
      }
      lastSessionPath.current = sessionPath;
    }, [sessionPath]);

    const worktrees = (listing && listing.worktrees) || [];
    // The chosen worktree, or the session's, or the first one. The picker holds
    // the worktree's place in this list, so the row's ids stay out of the DOM.
    const picked = worktreeChoice
      ? worktrees.find(
          (w) =>
            w.repo === worktreeChoice.repo && w.name === worktreeChoice.name,
        )
      : null;
    const current =
      picked || findSessionWorktree(worktrees, sessionPath) || worktrees[0];
    const currentKey = current ? `${current.repo}/${current.name}` : null;
    const currentAt = current ? worktrees.indexOf(current) : -1;

    // The repository whose list the repository scope shows: the one that the
    // overview opened or the picker chose, else the current worktree's, else
    // the first registered one.
    const repositories = repos || [];
    const currentRepo =
      repoChoice ||
      (current && current.repo) ||
      (repositories[0] && repositories[0].name) ||
      "";

    // One tab of the view picker. The app's segmented row sets its own size, so
    // the tab takes the page's size instead: a tab reads as a word of the page,
    // not as a label beside it.
    const scopeButton = (id, label) =>
      html`<button
        type="button"
        class=${scope === id ? "on" : ""}
        aria-pressed=${scope === id}
        disabled=${busy}
        onClick=${() => setScope(id)}
        style=${{ fontSize: "inherit" }}
      >
        ${label}
      </button>`;

    // An alias of the overview: that repository's own list, which names no
    // worktree, so a repository without one opens too.
    const openRepository = (repo) => {
      setRepoChoice(repo);
      setScope("repo");
    };

    // The list that the tabs read, named by the picker beside them: the
    // worktree's, or the repository's and no worktree at all. The overview has
    // none, and neither has a page whose list is still to come.
    const picker = () => {
      if (scope === "repo") {
        if (repositories.length === 0) return null;
        return html`<select
          aria-label="Repository"
          value=${currentRepo}
          disabled=${busy}
          onChange=${(e) => setRepoChoice(e.target.value)}
          style=${{ flex: "1", minWidth: "10rem", width: "auto" }}
        >
          ${repositories.map(
            (one) =>
              html`<option key=${one.name} value=${one.name}>
                ${one.alias || one.name}
              </option>`,
          )}
        </select>`;
      }
      if (scope === "worktree" && worktrees.length > 0) {
        return html`<select
          aria-label="Worktree"
          value=${String(currentAt)}
          disabled=${busy}
          onChange=${(e) => {
            const next = worktrees[Number(e.target.value)];
            setWorktreeChoice(
              next ? { repo: next.repo, name: next.name } : null,
            );
            setRepoChoice(next ? next.repo : null);
          }}
          style=${{ flex: "1", minWidth: "10rem", width: "auto" }}
        >
          ${worktrees.map(
            (w, at) =>
              html`<option key=${w.path} value=${String(at)}>
                ${w.name}@${w.repo}
              </option>`,
          )}
        </select>`;
      }
      return null;
    };

    // The view that the tabs chose, once the list that it reads is known: the
    // overview, the repository's list, or the worktree's list.
    const view = () => {
      if (scope === "overview") {
        return html`<${RepositoryOverview}
          onOpen=${openRepository}
          busy=${busy}
          setBusy=${setBusy}
        />`;
      }
      if (scope === "repo") {
        if (repos === null && reposError === null) {
          return html`<${Loader} label="Reading repositories" />`;
        }
        if (repos === null) {
          return html`<div class="error-box">${reposError}</div>`;
        }
        if (repositories.length === 0) {
          return html`<p class="muted">No repositories are registered.</p>`;
        }
      } else {
        if (listing === null && listingError === null) {
          return html`<${Loader} label="Reading TODOs" />`;
        }
        if (listing === null) {
          return html`<div class="error-box">${listingError}</div>`;
        }
        if (!current) {
          return html`<p style=${{ padding: "12px" }}>
            No worktrees yet, so there is no TODO list to show.
          </p>`;
        }
      }
      return html`<${TodoList}
        scope=${scope}
        busy=${busy}
        setBusy=${setBusy}
        current=${current}
        currentKey=${currentKey}
        currentRepo=${currentRepo}
      />`;
    };

    return html`<section
      style=${{
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        height: "100%",
        padding: "12px 12px 0",
        // The size of the add field, so the items read at the size of the field
        // that adds them, and the tabs read as words of the same page.
        fontSize: "16px",
      }}
    >
      <div
        style=${{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", flex: "none" }}
      >
        <div class="segmented" role="group" aria-label="Which TODO view">
          ${scopeButton("overview", "Overview")}
          ${scopeButton("worktree", "Worktree")}
          ${scopeButton("repo", "Repository")}
        </div>
        ${picker()}
      </div>
      ${view()}
    </section>`;
  }

  /**
   * The TODO progress of every registered repository, with nothing to write:
   * the counts of the list that every worktree of a repository shares. The
   * repositories with open tasks come first, and each group keeps the order
   * that `timber repo list --json` reports, so the work left is in view.
   */
  function RepositoryOverview({ onOpen, busy, setBusy }) {
    const [rows, setRows] = useState(null);
    const [error, setError] = useState(null);
    // Whether the footer's prune of every list waits for its second tap, and
    // whether it runs now.
    const [pruneArmed, setPruneArmed] = useState(false);
    const [pruning, setPruning] = useState(false);
    const pruneTimer = useRef(null);

    useEffect(
      () => () => {
        if (pruneTimer.current) clearTimeout(pruneTimer.current);
      },
      [],
    );

    useEffect(() => {
      let alive = true;
      const load = async () => {
        try {
          const answer = await pocket.api("repo-summaries");
          if (!alive) return;
          setRows(
            Array.isArray(answer && answer.repositories)
              ? answer.repositories
              : [],
          );
          setError(null);
        } catch (failure) {
          if (!alive) return;
          setError(
            failure && failure.message ? failure.message : "Timber failed",
          );
        }
      };
      void load();
      const timer = setInterval(() => {
        void load();
      }, 15000);
      return () => {
        alive = false;
        clearInterval(timer);
      };
    }, []);

    // A summary's counts, and nothing guessed about a field that is absent: a
    // repository with no TODO list reads as no tasks.
    const counts = (row) => {
      const todo =
        row && row.todo && typeof row.todo === "object" ? row.todo : {};
      return {
        done: typeof todo.done === "number" ? todo.done : 0,
        total: typeof todo.total === "number" ? todo.total : 0,
      };
    };

    // A prune of every list takes two taps, as one list's prune does: the first
    // arms it for 5 s, and the second removes the completed items of every
    // repository's list. The tabs are locked while it runs, because every
    // answer replaces one of the lists that they lead to.
    const pruneAll = async () => {
      if (pruning || busy) return;
      if (!pruneArmed) {
        setPruneArmed(true);
        if (pruneTimer.current) clearTimeout(pruneTimer.current);
        pruneTimer.current = setTimeout(() => setPruneArmed(false), 5000);
        return;
      }
      setPruneArmed(false);
      if (pruneTimer.current) clearTimeout(pruneTimer.current);
      setPruning(true);
      if (setBusy) setBusy(true);
      try {
        const answer = await pocket.api(
          "todo-prune",
          { scope: "all" },
          { method: "POST" },
        );
        if (answer && Array.isArray(answer.repositories)) {
          setRows(answer.repositories);
        }
        // A repository that kept its items names itself here, so that the work
        // left in it is not mistaken for a list that the prune emptied.
        const failures =
          answer && Array.isArray(answer.failures) ? answer.failures : [];
        setError(
          failures.length > 0
            ? `Kept their completed items: ${failures.join("; ")}`
            : null,
        );
      } catch (failure) {
        setError(failure && failure.message ? failure.message : "Prune failed");
      } finally {
        setPruning(false);
        if (setBusy) setBusy(false);
      }
    };

    // What the button does, in its tooltip and in the words that a screen
    // reader says: a prune removes completed items and keeps items that still
    // have open children.
    const pruneTitle = pruneArmed
      ? "Click again within 5s to remove the completed items of every repository's list; items with open children stay"
      : "Remove the completed items of every repository's list; items with open children stay";

    if (rows === null && error === null) {
      return html`<${Loader} label="Reading repositories" />`;
    }
    if (rows === null) {
      return html`<div class="error-box">${error}</div>`;
    }
    if (rows.length === 0) {
      return html`<p class="muted">No repositories are registered.</p>`;
    }

    // A stable sort, so each group keeps the order that timber lists.
    const pending = (row) => {
      const { done, total } = counts(row);
      return total > done ? 1 : 0;
    };
    const ordered = [...rows].sort((a, b) => pending(b) - pending(a));
    const totals = rows.reduce(
      (sum, row) => {
        const { done, total } = counts(row);
        return { done: sum.done + done, total: sum.total + total };
      },
      { done: 0, total: 0 },
    );

    return html`
      <div
        style=${{
          flex: "1",
          minHeight: "0",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
        }}
      >
        ${error && html`<div class="error-box">${error}</div>`}
        <ul
          style=${{ display: "flex", flexDirection: "column", listStyle: "none", margin: 0, padding: 0 }}
        >
          ${ordered.map((row) => {
            const name = typeof row.name === "string" ? row.name : "";
            const alias =
              typeof row.alias === "string" && row.alias !== ""
                ? row.alias
                : name || "Unknown";
            const origin = typeof row.origin === "string" ? row.origin : "";
            const { done, total } = counts(row);
            // The count of a list with work left is the row's point, so it
            // keeps the text color; a finished one or no list is muted.
            const open = total > done;
            // The alias opens that repository's own list, which names no
            // worktree. A summary without a name has no list to open.
            const label = name
              ? html`<button
                  type="button"
                  disabled=${pruning || busy}
                  onClick=${() => onOpen(name)}
                  style=${{
                    minWidth: "0",
                    minHeight: "0",
                    padding: "0",
                    border: "none",
                    background: "none",
                    color: "var(--accent)",
                    font: "inherit",
                    textAlign: "left",
                    overflowWrap: "anywhere",
                    cursor: pruning || busy ? "default" : "pointer",
                    opacity: pruning || busy ? "0.5" : undefined,
                  }}
                >
                  ${alias}
                </button>`
              : html`<span style=${{ minWidth: "0", overflowWrap: "anywhere" }}
                  >${alias}</span
                >`;
            return html`<li
              key=${name || alias}
              title=${origin}
              style=${{
                display: "flex",
                alignItems: "baseline",
                gap: "8px",
                borderTop: "1px solid var(--line)",
                padding: "8px 0",
              }}
            >
              ${label}
              <span
                class=${open ? "small" : "small muted"}
                style=${{ marginLeft: "auto", flex: "none" }}
                >${total === 0 ? "No tasks" : `${done} of ${total} done`}</span
              >
            </li>`;
          })}
        </ul>
      </div>
      <div
        style=${{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          flex: "none",
          borderTop: "1px solid var(--line)",
          padding: "8px 0",
        }}
      >
        <span class="small muted" aria-live="polite"
          >${totals.done} of ${totals.total} done</span
        >
        <span
          class="small muted mono"
          style=${{ marginLeft: "auto", flex: "none" }}
          >${rows.length} repositories</span
        >
        ${
          totals.done > 0 &&
          html`<button
            class="button small"
            type="button"
            disabled=${pruning || busy}
            title=${pruneTitle}
            aria-label=${pruneTitle}
            onClick=${pruneAll}
            style=${
              pruneArmed
                ? {
                    ...iconButton(BUTTON_SIZE),
                    width: "auto",
                    padding: "0 8px",
                    fontSize: "12px",
                    fontWeight: "700",
                    color: "var(--err)",
                  }
                : { ...iconButton(BUTTON_SIZE), color: "inherit" }
            }
          >
            ${pruneArmed ? "Prune all?" : sparklesIcon(16)}
          </button>`
        }
      </div>
    `;
  }

  // The AI subscription usage `timber quotas --json` reports: one section per
  // plan, each limit with its label, percent used, and reset time. The data is
  // the JSON alone; nothing here draws a terminal. A report that failed keeps
  // its failed state, and a field the JSON lacks is treated as absent.
  function QuotasPage() {
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    // Refresh choices in minutes, matching the `--tui` keys 1, 5, and 0. The
    // default is 5, as in the TUI.
    const [minutes, setMinutes] = useState(5);
    const [refreshing, setRefreshing] = useState(false);
    // The request in flight, so a new read or an unmount stops the old one.
    const control = useRef(null);

    const load = async (fresh) => {
      if (control.current) control.current.abort();
      const next = new AbortController();
      control.current = next;
      setRefreshing(true);
      try {
        const answer = await pocket.api(
          fresh ? "quotas?fresh=1" : "quotas",
          undefined,
          { signal: next.signal },
        );
        if (next.signal.aborted) return;
        setData(answer);
        setError(null);
      } catch (failure) {
        if (next.signal.aborted) return;
        setError(
          failure && failure.message ? failure.message : "Quotas failed",
        );
      } finally {
        if (!next.signal.aborted) setRefreshing(false);
      }
    };

    useEffect(() => {
      void load(false);
      const timer = setInterval(() => {
        void load(false);
      }, minutes * 60_000);
      return () => {
        clearInterval(timer);
        if (control.current) control.current.abort();
      };
    }, [minutes]);

    // How long ago a clock reading was, as the worktrees page counts it.
    const ago = (value) => {
      const at = Date.parse(value);
      if (!Number.isFinite(at)) return "";
      const s = Math.max(0, Math.round((Date.now() - at) / 1000));
      if (s < 60) return `${s}s ago`;
      const m = Math.floor(s / 60);
      if (m < 60) return `${m}m ago`;
      return `${Math.floor(m / 60)}h ago`;
    };

    // The time left in a window as a short duration: "16d 2h", "3h 10m",
    // or "now" when the reset is at hand.
    const left = (ms) => {
      const total = Math.max(0, Math.round(ms / 60000));
      if (total === 0) return "now";
      const days = Math.floor(total / 1440);
      const hours = Math.floor((total % 1440) / 60);
      const rest = total % 60;
      if (days > 0 && hours > 0) return `${days}d ${hours}h`;
      if (days > 0) return `${days}d`;
      if (hours > 0 && rest > 0) return `${hours}h ${rest}m`;
      if (hours > 0) return `${hours}h`;
      return `${total}m`;
    };

    // A balance in the short money form: a symbol for the common currencies,
    // or the code and the amount when none fits.
    const money = (balance) => {
      const symbols = { USD: "$", CNY: "¥", EUR: "€", GBP: "£" };
      const code =
        typeof balance.currency === "string" && balance.currency !== ""
          ? balance.currency
          : "CNY";
      const value = typeof balance.total === "number" ? balance.total : 0;
      const symbol = symbols[code];
      return symbol
        ? `${symbol}${value.toFixed(2)}`
        : `${code} ${value.toFixed(2)}`;
    };

    // The percent used. Near a whole number reads whole; otherwise a decimal
    // place keeps the value honest.
    const percentText = (value) => {
      const percent = typeof value === "number" ? value : 0;
      const rounded = Math.round(percent);
      if (Math.abs(percent - rounded) < 0.1) return `${rounded}%`;
      return `${Math.round(percent * 10) / 10}%`;
    };

    // The reset clock in local short form: "Dec 27, 2:37 AM".
    const resetText = (value) => {
      const at = new Date(value);
      if (Number.isNaN(at.getTime())) return "";
      return at.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
    };

    const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

    const minuteButton = (choice) =>
      html`<button
        type="button"
        class=${minutes === choice ? "on" : ""}
        aria-pressed=${minutes === choice}
        onClick=${() => setMinutes(choice)}
      >
        ${choice}m
      </button>`;

    if (!data && !error) {
      return html`<${Loader} label="Reading quotas" />`;
    }

    const reports = data && Array.isArray(data.reports) ? data.reports : [];
    const fetchedMs =
      data && typeof data.fetchedAt === "string"
        ? Date.parse(data.fetchedAt)
        : Number.NaN;

    const renderLimit = (limit, balanceText, first) => {
      const label =
        typeof limit.label === "string" && limit.label !== ""
          ? limit.label
          : "Limit";
      const percent = typeof limit.percent === "number" ? limit.percent : 0;
      const resetsAt =
        typeof limit.resetsAt === "string" ? limit.resetsAt : null;
      const level =
        limit.level === "critical" || limit.level === "warning"
          ? limit.level
          : "ok";
      const windowMs = typeof limit.windowMs === "number" ? limit.windowMs : 0;
      const leftMs =
        resetsAt !== null && Number.isFinite(fetchedMs)
          ? Date.parse(resetsAt) - fetchedMs
          : Number.NaN;
      const text = resetText(resetsAt || "");
      const fill =
        level === "critical"
          ? "var(--err)"
          : level === "warning"
            ? "var(--warn)"
            : "var(--accent)";
      const shown = first && balanceText ? `${label} (${balanceText})` : label;
      // The elapsed fraction of the window: one minus the time left over the
      // window, clamped, with its tick. No window or no reset means no tick.
      const fraction =
        windowMs > 0 && Number.isFinite(leftMs)
          ? clamp(1 - leftMs / windowMs, 0, 1)
          : null;
      return html`<div
        style=${{ display: "flex", flexDirection: "column", gap: "5px" }}
      >
        <div style=${{ display: "flex", alignItems: "baseline", gap: "8px" }}>
          <span style=${{ minWidth: "0" }}>${shown}</span>
          ${
            Number.isFinite(leftMs) &&
            html`<span class="small muted" style=${{ flex: "none" }}
              >${left(leftMs)}</span
            >`
          }
          ${
            text &&
            html`<span class="small muted" style=${{ flex: "none" }}
              >${text}</span
            >`
          }
          <span style=${{ marginLeft: "auto", flex: "none" }}
            >${percentText(percent)}</span
          >
        </div>
        <div
          role="img"
          aria-label=${`${label}: ${percentText(percent)} used`}
          style=${{ height: "8px", borderRadius: "4px", background: "var(--card)" }}
        >
          <div
            style=${{ height: "100%", width: `${clamp(percent, 0, 100)}%`, borderRadius: "4px", background: fill }}
          ></div>
        </div>
        ${
          fraction !== null &&
          html`<div
            style=${{ position: "relative", height: "2px", background: "var(--line)", borderRadius: "1px" }}
          >
            <span
              aria-hidden="true"
              style=${{ position: "absolute", left: `${fraction * 100}%`, top: "-3px", width: "1px", height: "8px", background: "var(--muted)" }}
            ></span>
          </div>`
        }
      </div>`;
    };

    const renderReport = (report) => {
      if (!report || typeof report !== "object") return null;
      const name =
        typeof report.name === "string" && report.name !== ""
          ? report.name
          : "Unknown";
      const failed = report.ok !== true;
      const limits = Array.isArray(report.limits) ? report.limits : [];
      const notes = Array.isArray(report.notes)
        ? report.notes.filter((note) => typeof note === "string")
        : [];
      const balanceText =
        report.balance && typeof report.balance === "object"
          ? money(report.balance)
          : null;
      return html`<section
        key=${name}
        style=${{ display: "flex", flexDirection: "column", gap: "10px" }}
      >
        <div style=${{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style=${{ flex: "none", fontWeight: "600" }}>${name}</span>
          <span
            aria-hidden="true"
            style=${{ flex: "1", height: "1px", background: "var(--line)" }}
          ></span>
        </div>
        ${
          failed
            ? html`<p
                class="small"
                role="status"
                style=${{ color: "var(--err)", margin: 0 }}
              >
                ${
                  typeof report.error === "string" && report.error !== ""
                    ? report.error
                    : "Failed to read this plan."
                }
              </p>`
            : limits.length > 0
              ? limits.map((limit, at) =>
                  renderLimit(limit, balanceText, at === 0),
                )
              : balanceText
                ? html`<p class="small muted" style=${{ margin: 0 }}>
                    Balance ${balanceText}
                  </p>`
                : null
        }
        ${
          !failed &&
          notes.map(
            (note, at) =>
              html`<p key=${at} class="small muted" style=${{ margin: 0 }}>
                ${note}
              </p>`,
          )
        }
      </section>`;
    };

    return html`<section
      style=${{
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        height: "100%",
        padding: "12px 12px 0",
        fontSize: "13px",
      }}
    >
      <div
        style=${{ display: "flex", alignItems: "center", gap: "8px", flex: "none", flexWrap: "wrap" }}
      >
        <div class="segmented" role="group" aria-label="Refresh every">
          ${minuteButton(1)}${minuteButton(5)}${minuteButton(10)}
        </div>
        <button
          type="button"
          class="button small"
          disabled=${refreshing}
          onClick=${() => void load(true)}
        >
          ${
            refreshing
              ? html`<${Spinner} label="Refreshing quotas" />`
              : "Refresh now"
          }
        </button>
        <span
          class="small muted"
          aria-live="polite"
          style=${{ marginLeft: "auto" }}
          >${
            data && typeof data.fetchedAt === "string" && ago(data.fetchedAt)
              ? `Updated ${ago(data.fetchedAt)}`
              : ""
          }</span
        >
      </div>
      <div
        style=${{ flex: "1", minHeight: "0", overflowY: "auto", display: "flex", flexDirection: "column", gap: "14px" }}
      >
        ${
          error &&
          html`<div class="error-box" role="alert">
            ${error}
            <button
              type="button"
              class="button small"
              onClick=${() => void load(true)}
              style=${{ marginLeft: "8px" }}
            >
              Retry
            </button>
          </div>`
        }
        ${reports.map(renderReport)}
      </div>
    </section>`;
  }

  pocket.page({
    id: "timber",
    title: "Worktrees",
    component: TimberPage,
  });
  pocket.rail({
    id: "timber",
    title: "Timber",
    iconPath: TIMBER_ICON,
    page: "timber",
  });
  pocket.launcher({
    id: "timber",
    label: "Timber worktrees",
    detail: "list, create, remove",
    keywords: ["worktree", "repository", "branch", "timber"],
    page: "timber",
  });

  pocket.page({
    id: "todos",
    title: "TODOs",
    component: TodoPanel,
  });
  pocket.rail({
    id: "todos",
    title: "TODOs",
    iconPath: TODO_ICON,
    page: "todos",
  });
  pocket.launcher({
    id: "todos",
    label: "Timber TODOs",
    detail: "worktree and repository lists",
    keywords: ["todo", "task", "checklist", "timber"],
    page: "todos",
  });

  pocket.page({
    id: "quotas",
    title: "Quotas",
    component: QuotasPage,
  });
  pocket.rail({
    id: "quotas",
    title: "Quotas",
    icon: "pulse",
    page: "quotas",
  });
  // The app menu row is the second entry for this page: quotas are
  // account-wide, not per-session, so the row takes the default App group
  // and shows with no session open. The call is guarded as pocket.panel is.
  if (typeof pocket.menu === "function") {
    pocket.menu({
      id: "quotas",
      label: "Quotas",
      hint: "AI subscription usage",
      page: "quotas",
    });
  }

  // The panel is a second surface for a wide screen: a button in the top bar
  // and one in the places. The rail button and the launcher use the page
  // instead, because a panel shows only in a session: on a phone's session
  // list, its rail button opened nothing.
  if (typeof pocket.panel === "function") {
    pocket.panel({
      id: "timber",
      title: "Worktrees",
      iconPath: TIMBER_ICON,
      component: TimberPage,
    });
  }
  if (typeof pocket.panel === "function") {
    pocket.panel({
      id: "todos",
      title: "TODOs",
      iconPath: TODO_ICON,
      component: TodoPanel,
    });
  }
}
