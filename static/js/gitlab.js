/* Git 工作流关系图：节点和箭头都可点击，右侧显示命令、输出和原理。 */
const GIT_DATA = {
  work: {
    kicker: "LOCAL / 01",
    title: "工作区 Working Tree",
    desc: "你正在编辑的文件。git status 里真正“改过但还没 add”的内容都在这里。",
    commands: [
      { cmd: "git status", out: "Changes not staged for commit:\n  modified: main.py\n\nUntracked files:\n  scripts/new.py", note: "查看哪些改动还没暂存。" },
      { cmd: "git diff", out: "diff --git a/main.py b/main.py\n- old line\n+ new line", note: "工作区 vs 暂存区。" }
    ],
    bullets: [
      "工作区不是 Git 历史的一部分；删文件前先看 git status。",
      "git restore 会把工作区恢复成暂存区/HEAD；会丢未保存的修改。",
      "新文件在 git add 前是 untracked，不会进 commit。"
    ]
  },
  stage: {
    kicker: "LOCAL / 02",
    title: "暂存区 Index / Staging",
    desc: "下一次提交的“快照”。git add 把工作区内容放进暂存区，git commit 才把它写进本地历史。",
    commands: [
      { cmd: "git add main.py", out: "无输出；git status 看到 Changes to be committed", note: "暂存指定文件。" },
      { cmd: "git diff --staged", out: "显示暂存区 vs HEAD 的差异", note: "commit 前确认将要提交什么。" },
      { cmd: "git restore --staged main.py", out: "取消暂存，工作区内容不变", note: "放错暂存区时用。" }
    ],
    bullets: [
      "git add . 会把当前目录所有变化加入；先看 .gitignore 和 git status。",
      "暂存区是快照，不是文件夹；之后修改工作区不会自动改变已暂存内容。",
      "一个提交应该只包含一件事。"
    ]
  },
  local: {
    kicker: "LOCAL / 03",
    title: "本地仓库 .git / 提交历史",
    desc: "本地仓库保存每个 commit 的快照和父提交，HEAD 指向当前分支的最新提交。即使断网也能 commit、log、回退。",
    commands: [
      { cmd: "git commit -m \"feat: add cleaning\"", out: "[main a1b2c3d] feat: add cleaning\n 3 files changed, 120 insertions(+)", note: "把暂存区写成一次提交。" },
      { cmd: "git log --oneline --graph --decorate --all", out: "* a1b2c3d (HEAD -> main) feat: add cleaning\n* 9f8e7d6 docs: add README", note: "看提交历史和分支指向。" },
      { cmd: "git reset --soft HEAD~1", out: "撤销最近一次提交，修改回到暂存区", note: "只在未共享的历史上使用。" },
      { cmd: "git revert <hash>", out: "新建一个反向提交，抵消某次提交", note: "已 push 的历史优先用 revert。" }
    ],
    bullets: [
      "commit 不是上传；git push 才把本地提交送到 GitHub。",
      "commit hash 是内容/历史的唯一标识，可用于 git show / reset / revert。",
      "已 push 的共享分支不要随意重写历史。"
    ]
  },
  remote: {
    kicker: "REMOTE / GitHub",
    title: "远程仓库 origin / GitHub",
    desc: "GitHub 上的仓库在本地 Git 里叫 origin。origin/main 是本地记录的“远程 main 最后已知位置”，不是实时网络状态。",
    commands: [
      { cmd: "git remote -v", out: "origin  https://github.com/SuedUntouched/wind-ops.git (fetch)\norigin  https://github.com/SuedUntouched/wind-ops.git (push)", note: "查看远程地址。" },
      { cmd: "git push -u origin main", out: "Branch 'main' set up to track remote branch 'main' from 'origin'.", note: "推送并设置上游分支。" },
      { cmd: "git fetch origin", out: "更新 origin/main 等远程跟踪分支；不修改工作区", note: "先看远程有什么变化。" },
      { cmd: "git pull --rebase origin main", out: "fetch + 把本地提交 rebase 到最新 origin/main", note: "拉取并保持线性历史。" }
    ],
    bullets: [
      "push 可能被拒绝：远程有本地没有的提交；先 pull/rebase。",
      "fetch 只更新 origin/main，不自动合并；pull = fetch + merge/rebase。",
      "HTTPS 用 PAT，SSH 用密钥；不要把密码/Token 提交进仓库。"
    ]
  },
  head: {
    kicker: "REF / HEAD",
    title: "HEAD：你在哪条分支/哪个提交",
    desc: "HEAD 是当前检出位置的引用。通常指向当前分支（如 main），分支再指向最新 commit；也可以直接指向某个 commit（detached HEAD）。",
    commands: [
      { cmd: "git log --oneline --decorate", out: "a1b2c3d (HEAD -> main) feat: ...", note: "看 HEAD 当前指向。" },
      { cmd: "git switch main", out: "Switched to branch 'main'", note: "把 HEAD 切到 main。" },
      { cmd: "git switch -c feature/clean", out: "Switched to a new branch 'feature/clean'", note: "新建分支并让 HEAD 指向它。" }
    ],
    bullets: [
      "HEAD -> main 表示当前分支是 main。",
      "detached HEAD 时 commit 也可以，但切走前最好建分支保留。",
      "reset/checkout/switch 会移动 HEAD 或分支指针，危险操作前看 git status。"
    ]
  },
  main: {
    kicker: "BRANCH / MAIN",
    title: "main 分支",
    desc: "主分支，通常保存稳定版本。分支只是指向某次 commit 的可移动指针，不是复制整个目录。",
    commands: [
      { cmd: "git branch", out: "* main", note: "* 表示当前分支。" },
      { cmd: "git branch -M main", out: "把当前分支重命名为 main", note: "第一次推送前常用。" },
      { cmd: "git merge feature/clean", out: "Merge made by the 'ort' strategy.", note: "把功能分支合并到当前分支。" }
    ],
    bullets: [
      "main 保持稳定；不要直接在 main 上做大实验。",
      "合并前先 pull/rebase，处理冲突。",
      "不建议对共享 main 强推。"
    ]
  },
  feature: {
    kicker: "BRANCH / FEATURE",
    title: "功能分支 feature/*",
    desc: "每条新功能/修复从 main 切出独立分支，完成后再 merge 或提 PR。这样 main 不被半成品污染。",
    commands: [
      { cmd: "git switch -c feature/clean", out: "Switched to a new branch 'feature/clean'", note: "从当前 HEAD 创建分支。" },
      { cmd: "git add . && git commit -m \"feat: clean data\"", out: "[feature/clean 7d8e9f0] feat: clean data", note: "在功能分支提交。" },
      { cmd: "git switch main && git merge feature/clean", out: "Merge made by the 'ort' strategy.", note: "合并回 main。" }
    ],
    bullets: [
      "一个分支只做一件事。",
      "分支名可用 feature/、fix/、docs/。",
      "功能分支可以 rebase main 更新基线。"
    ]
  },
  add: {
    kicker: "EDGE / git add",
    title: "git add：工作区 → 暂存区",
    desc: "把指定文件/目录的当前内容写入暂存区。不是“上传”，也不会自动 commit。",
    commands: [
      { cmd: "git add main.py", out: "无输出", note: "最精确。" },
      { cmd: "git add .", out: "无输出；把当前目录所有变化加入", note: "先检查 .gitignore。" },
      { cmd: "git status", out: "Changes to be committed:\n  modified: main.py", note: "确认已暂存。" }
    ],
    bullets: [
      "git add 的是内容快照；之后继续改文件，需重新 add。",
      "git add -p 可以按片段选择。",
      "不要 add .env、数据、输出、密钥。"
    ]
  },
  commit: {
    kicker: "EDGE / git commit",
    title: "git commit：暂存区 → 本地仓库",
    desc: "用暂存区创建一次不可变提交，包含作者、时间、提交信息和父提交。提交在本地完成，不需要网络。",
    commands: [
      { cmd: "git commit -m \"feat: add cleaning\"", out: "[main a1b2c3d] feat: add cleaning\n 3 files changed, 120 insertions(+)", note: "一条提交信息。" },
      { cmd: "git commit --amend", out: "修改最近一次提交（未 push 时）", note: "已共享历史慎用。" },
      { cmd: "git show HEAD", out: "显示最近提交的文件差异", note: "确认提交内容。" }
    ],
    bullets: [
      "提交前用 git diff --staged 看内容。",
      "提交信息写“做了什么”，不要写“update”。",
      "commit 之后再 push；本地提交可以继续修改/回退。"
    ]
  },
  push: {
    kicker: "EDGE / git push",
    title: "git push：本地仓库 → GitHub",
    desc: "把本地分支提交发送到远程仓库，并让 origin/<branch> 指向新的提交。",
    commands: [
      { cmd: "git push -u origin main", out: "Branch 'main' set up to track remote branch 'main' from 'origin'.", note: "第一次推送并设置上游。" },
      { cmd: "git push", out: "Everything up-to-date / To github.com:...", note: "之后可简写。" }
    ],
    bullets: [
      "被拒绝通常因为远程更新了：先 git pull --rebase。",
      "强推 --force 会改写远程历史，共享分支不要用。",
      "推送到 GitHub 后，Actions/PR 才看得到。"
    ]
  },
  fetch: {
    kicker: "EDGE / git fetch",
    title: "git fetch：远程 → 本地远程跟踪分支",
    desc: "下载远程的对象和引用，更新 origin/main，但不修改你的工作区或当前分支。",
    commands: [
      { cmd: "git fetch origin", out: "From github.com:...\n   a1b2c3d..9f8e7d6  main -> origin/main", note: "先看差异再决定合并。" },
      { cmd: "git log HEAD..origin/main --oneline", out: "列出远程多出来的提交", note: "查看远程变化。" }
    ],
    bullets: [
      "fetch 是安全的观察操作。",
      "origin/main 只是“最后下载到的远程状态”，不会实时更新。",
      "fetch 后可以 merge 或 rebase。"
    ]
  },
  pull: {
    kicker: "EDGE / git pull",
    title: "git pull：fetch + merge/rebase",
    desc: "从远程拉取并整合到当前分支。默认可能 merge；用 --rebase 可保持线性历史。",
    commands: [
      { cmd: "git pull", out: "Already up to date. / Merge made by ...", note: "有冲突会中断。" },
      { cmd: "git pull --rebase origin main", out: "Successfully rebased and updated refs/heads/main.", note: "把本地提交放到远程最新提交之后。" }
    ],
    bullets: [
      "pull 可能有冲突；解决后 git add + commit/rebase --continue。",
      "共享分支优先 pull --rebase。",
      "不确定远程状态时先 git fetch / git status。"
    ]
  },
  clone: {
    kicker: "EDGE / git clone",
    title: "git clone：GitHub → 本地完整仓库",
    desc: "把远程仓库的历史、分支和默认文件克隆到本地，并自动配置 origin。多人协作最常见的第一步。",
    commands: [
      { cmd: "git clone https://github.com/<用户名>/wind-ops.git", out: "Cloning into 'wind-ops'...\nReceiving objects: 100% ...", note: "新建本地目录。" },
      { cmd: "cd wind-ops && git remote -v", out: "origin  https://github.com/... (fetch/push)", note: "确认远程地址。" },
      { cmd: "git clone git@github.com:<用户名>/wind-ops.git", out: "通过 SSH 克隆", note: "需要先配置 SSH key。" }
    ],
    bullets: [
      "clone 会得到 .git 历史，不只是下载源码。",
      "Download ZIP 不含 Git 历史，不推荐开发使用。",
      "克隆后先 git switch 到功能分支，再改代码。"
    ]
  },
  restore: {
    kicker: "UNDO / restore",
    title: "git restore：恢复文件/取消暂存",
    desc: "恢复工作区文件，或取消暂存。会丢弃工作区未提交修改，操作前一定确认。",
    commands: [
      { cmd: "git restore main.py", out: "无输出；main.py 回到暂存区/HEAD 版本", note: "丢弃工作区修改。" },
      { cmd: "git restore --staged main.py", out: "只取消暂存，不删工作区修改", note: "add 错了时用。" }
    ],
    bullets: [
      "git restore 默认丢工作区修改，不要对重要改动直接跑。",
      "想保留改动：先 git stash。",
      "--staged 只影响暂存区。"
    ]
  },
  reset: {
    kicker: "UNDO / reset",
    title: "git reset：移动分支/HEAD，重写本地历史",
    desc: "可以把分支指回旧提交，并按 --soft/--mixed/--hard 决定改动留在哪。会改写历史，已 push 的共享分支慎用。",
    commands: [
      { cmd: "git reset --soft HEAD~1", out: "撤销最近提交，修改留在暂存区", note: "重新组织提交。" },
      { cmd: "git reset --mixed HEAD~1", out: "撤销提交+暂存，修改留在工作区", note: "保留文件内容。" },
      { cmd: "git reset --hard HEAD~1", out: "撤销提交并丢弃工作区修改", note: "危险；先 stash/备份。" }
    ],
    bullets: [
      "HEAD~1 表示 HEAD 的父提交。",
      "reset 移动当前分支指针；不移动其他分支。",
      "已 push 的历史优先 revert。"
    ]
  },
  revert: {
    kicker: "UNDO / revert",
    title: "git revert：用新提交抵消旧提交",
    desc: "不改写历史，而是生成一个反向修改的提交。适合已经 push、别人可能已经拉取的提交。",
    commands: [
      { cmd: "git revert <hash>", out: "[main 3c4d5e6] Revert \"feat: ...\"", note: "生成反向提交。" },
      { cmd: "git revert -m 1 <merge-hash>", out: "回退一次 merge（需要指定父提交）", note: "merge commit 的特殊情况。" }
    ],
    bullets: [
      "revert 安全，因为历史仍向前。",
      "可能需要解决冲突。",
      "适合公共分支/已推送提交。"
    ]
  },
  stash: {
    kicker: "UNDO / stash",
    title: "git stash：临时收起未提交修改",
    desc: "需要切分支/拉取但当前改到一半时，用 stash 把工作区和暂存区收起来。",
    commands: [
      { cmd: "git stash push -m \"临时保存\"", out: "Saved working directory and index state ...", note: "保存当前修改。" },
      { cmd: "git stash list", out: "stash@{0}: On main: 临时保存", note: "查看。" },
      { cmd: "git stash pop", out: "恢复并删除最近 stash", note: "恢复后检查冲突。" }
    ],
    bullets: [
      "stash 里是补丁，不是提交。",
      "可以跨分支恢复，但可能冲突。",
      "重要改动不要只放 stash，长期用应提交到分支。"
    ]
  },
  merge: {
    kicker: "COLLAB / merge",
    title: "git merge：保留分叉历史",
    desc: "把两个分支的历史合在一起；可能产生 merge commit。适合共享分支/保留真实合并历史。",
    commands: [
      { cmd: "git switch main", out: "Switched to branch 'main'", note: "先回到接收分支。" },
      { cmd: "git merge feature/clean", out: "Merge made by the 'ort' strategy.", note: "无冲突时自动 merge。" }
    ],
    bullets: [
      "merge 保留两条分支的历史。",
      "冲突时手动编辑，git add，git commit。",
      "共享分支上用 merge 更安全。"
    ]
  },
  rebase: {
    kicker: "COLLAB / rebase",
    title: "git rebase：把提交放到新基线上",
    desc: "把当前分支的提交逐个重放到目标分支最新提交之后，得到线性历史。会改写提交 hash。",
    commands: [
      { cmd: "git switch feature/clean", out: "Switched to branch 'feature/clean'", note: "先切到功能分支。" },
      { cmd: "git rebase main", out: "Successfully rebased and updated refs/heads/feature/clean.", note: "把功能分支接到 main 最新。" }
    ],
    bullets: [
      "rebase 会改写当前分支历史，共享分支慎用。",
      "冲突时 git add + git rebase --continue。",
      "想放弃：git rebase --abort。"
    ]
  },
  fork: {
    kicker: "GITHUB / FORK",
    title: "Fork / Clone：多人协作的起点",
    desc: "多人协作有两种常见方式：① 同一仓库加 Collaborator，大家直接 push 分支；② Fork 到自己账号，再 clone 并向上游发 PR。",
    commands: [
      { cmd: "Fork（GitHub 网页）", out: "在你的账号下生成同名仓库", note: "不能直接写别人仓库时用。" },
      { cmd: "git clone <你的 fork 地址>", out: "克隆到本地", note: "改代码在自己的副本上。" },
      { cmd: "git remote add upstream <原仓库地址>", out: "添加上游远程", note: "用于同步原仓库。" }
    ],
    bullets: [
      "同一仓库协作者：Settings → Collaborators 邀请，直接 push 功能分支。",
      "Fork 协作：Fork → clone → branch → push → PR 到上游。",
      "fork 后同步上游：fetch upstream + rebase/merge。"
    ]
  },
  pr: {
    kicker: "GITHUB / PULL REQUEST",
    title: "Pull Request：让别人审查/合并你的分支",
    desc: "PR 不是代码本身，而是一次“请把 A 分支合并到 B 分支”的请求，包含 diff、讨论、检查、审批。",
    commands: [
      { cmd: "git push -u origin feature/clean", out: "把功能分支推到 GitHub", note: "PR 的前置。" },
      { cmd: "GitHub → Pull requests → New pull request", out: "base: main  compare: feature/clean", note: "选源分支和目标分支。" },
      { cmd: "Write title/description → Create pull request", out: "生成 PR 页面", note: "写清改了什么、怎么测。" }
    ],
    bullets: [
      "PR 页面 Files changed 看 diff；Conversation 讨论；Checks 看 CI。",
      "Review 通过后再 Merge；Merge 后删除功能分支。",
      "PR 前先同步 main，避免冲突。"
    ]
  },
  review: {
    kicker: "GITHUB / REVIEW",
    title: "Review / Merge：多人协作的验收",
    desc: "PR 的审查与合并。协作者在 Files changed 里逐行评论，作者修改后再 push 到同一分支，PR 会自动更新。",
    commands: [
      { cmd: "Files changed → Review changes → Approve", out: "给出审查意见/批准", note: "沟通代码质量。" },
      { cmd: "Merge pull request", out: "合并进目标分支", note: "可能需要解决冲突。" },
      { cmd: "Delete branch", out: "删除已合并的远端功能分支", note: "保持仓库整洁。" }
    ],
    bullets: [
      "PR 是讨论记录，不只是按钮。",
      "小 PR 更容易审查。",
      "冲突在 GitHub 或本地解决后再合并。"
    ]
  },
  conflict: {
    kicker: "COLLAB / CONFLICT",
    title: "冲突：两个人改了同一处",
    desc: "merge/rebase/pull 时 Git 无法自动决定保留哪边，就会停下并标出冲突。不是 Git 坏了，是它需要你决定。",
    commands: [
      { cmd: "git status", out: "both modified: scripts/cleaning.py", note: "找冲突文件。" },
      { cmd: "编辑文件并删除 <<<<<<< ======= >>>>>>>", out: "保留最终内容", note: "手动选择/合并。" },
      { cmd: "git add scripts/cleaning.py", out: "标记已解决", note: "merge: git commit；rebase: git rebase --continue" }
    ],
    bullets: [
      "冲突标记三个区域：HEAD / 分支 / 合并结果。",
      "解决后必须 git add；merge 用 commit，rebase 用 rebase --continue。",
      "放弃这次 merge/rebase：--abort。"
    ]
  }
};

(function () {
  const detail = document.getElementById("git-detail");
  const quick = document.getElementById("gitlab-quick");
  const clickable = Array.from(document.querySelectorAll("[data-key]"));
  const renderedKeys = new Set();

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function render(key) {
    const item = GIT_DATA[key] || GIT_DATA.work;
    detail.innerHTML = "";
    detail.appendChild(el("div", "gd-kicker", item.kicker));
    detail.appendChild(el("h2", "", item.title));
    detail.appendChild(el("p", "gd-desc", item.desc));

    detail.appendChild(el("div", "gd-section-label", "命令与可能的输出"));
    (item.commands || []).forEach((c) => {
      const box = el("div", "gd-cmd");
      box.appendChild(el("div", "cmd-name", c.cmd));
      if (c.out) box.appendChild(el("pre", "out", c.out));
      if (c.note) box.appendChild(el("small", "", c.note));
      detail.appendChild(box);
    });

    if (item.bullets && item.bullets.length) {
      detail.appendChild(el("div", "gd-section-label", "原理 / 注意"));
      const ul = el("ul", "gd-bullets");
      item.bullets.forEach((b) => ul.appendChild(el("li", "", b)));
      detail.appendChild(ul);
    }
  }

  function activate(key) {
    clickable.forEach((n) => n.classList.toggle("is-active", n.dataset.key === key));
    render(key);
  }

  clickable.forEach((n) => {
    if (!n.dataset.key) return;
    n.addEventListener("click", () => activate(n.dataset.key));
    n.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activate(n.dataset.key);
      }
    });
  });

  const quickItems = [
    ["work", "工作区"], ["stage", "暂存区"], ["local", "本地仓库"],
    ["remote", "远程 GitHub"], ["head", "HEAD"], ["main", "main"],
    ["feature", "feature 分支"], ["add", "git add"], ["commit", "git commit"],
    ["push", "git push"], ["pull", "git pull"], ["fetch", "git fetch"],
    ["clone", "git clone"], ["restore", "git restore"], ["reset", "git reset"],
    ["revert", "git revert"], ["stash", "git stash"], ["merge", "git merge"],
    ["rebase", "git rebase"], ["fork", "Fork / 协作"], ["pr", "Pull Request"],
    ["conflict", "冲突"]
  ];
  quickItems.forEach(([key, label]) => {
    const b = el("button", "", label);
    b.type = "button";
    b.addEventListener("click", () => activate(key));
    quick.appendChild(b);
  });

  const initial = location.hash.startsWith("#git-") ? location.hash.slice(5) : "work";
  activate(GIT_DATA[initial] ? initial : "work");
})();
