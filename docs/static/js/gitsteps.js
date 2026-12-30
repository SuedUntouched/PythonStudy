/* Git 分步操作：本地/GitHub 完整流程 + 多人协作冲突流程。 */
const GIT_LOCAL_STEPS = [
  {
    title: "git init：建立本地仓库",
    command: "git init",
    desc: "在工作目录创建 .git，开始跟踪。此时还没有提交，HEAD 还没有真正指向一个 commit。",
    effect: "新增 .git 目录；工作区里的文件不会被自动加入暂存区。",
    event: "HEAD 处于 main（unborn）状态；origin 还没有配置。",
    local: { head: "main (unborn)", branch: "main", upstream: "—", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A0"], index: [], commits: [], status: "初始化" },
    remote: { branches: [], commits: [], pr: "" }
  },
  {
    title: "修改 A → A1",
    command: "编辑 A：A0 → A1\ngit status",
    desc: "工作区里的 A 被修改成 A1；暂存区里还没有这次修改，所以这是“未暂存的修改”。",
    effect: "工作区 A1；暂存区仍为空。",
    event: "git status 会显示 modified: A；还没有提交。",
    local: { head: "main (unborn)", branch: "main", upstream: "—", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A1"], index: [], commits: [], status: "modified: A" },
    remote: { branches: [], commits: [], pr: "" }
  },
  {
    title: "git add A：放进暂存区",
    command: "git add A\ngit status",
    desc: "git add 把 A 当前在 working tree 的内容复制进 index；这一次修改已经准备好进入下一个 commit。",
    effect: "工作区 A1；暂存区 A1；工作区和暂存区内容一致。",
    event: "git status 显示 Changes to be committed: A。",
    local: { head: "main (unborn)", branch: "main", upstream: "—", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A1"], index: ["A = A1"], commits: [], status: "staged: A" },
    remote: { branches: [], commits: [], pr: "" }
  },
  {
    title: "git commit：生成第一个提交 C1",
    command: 'git commit -m "A1"',
    desc: "commit 把暂存区的快照写成历史对象 C1；HEAD 和 main 分支现在指向 C1。",
    effect: "本地仓库出现 C1；暂存区保留了提交快照；工作区仍是 A1。",
    event: "main @ C1；还没有 remote，也没有 upstream。",
    local: { head: "main @ C1", branch: "main", upstream: "—", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A1"], index: ["A = A1"], commits: ["C1  A1"], status: "clean" },
    remote: { branches: [], commits: [], pr: "" }
  },
  {
    title: "再修改 A2，并新建 B1",
    command: "编辑 A：A1 → A2\n新建 B = B1\ngit status",
    desc: "工作区继续变化：A 变成 A2，B 是新文件（untracked）。暂存区仍然停留在 C1 时的 A1。",
    effect: "工作区：A2、B1；暂存区：A1。",
    event: "A 是 modified，B 是 untracked；这两个变化都还没进入下一次提交。",
    local: { head: "main @ C1", branch: "main", upstream: "—", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A2", "B = B1"], index: ["A = A1"], commits: ["C1  A1"], status: "modified: A; untracked: B" },
    remote: { branches: [], commits: [], pr: "" }
  },
  {
    title: "git add A B：一起暂存",
    command: "git add A B\ngit diff --staged",
    desc: "把 A2 和 B1 加入暂存区。暂存区现在包含下一次提交的完整快照。",
    effect: "工作区 A2、B1；暂存区 A2、B1。",
    event: "git diff --staged 会显示 A 和 B 的变化。",
    local: { head: "main @ C1", branch: "main", upstream: "—", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A2", "B = B1"], index: ["A = A2", "B = B1"], commits: ["C1  A1"], status: "staged: A, B" },
    remote: { branches: [], commits: [], pr: "" }
  },
  {
    title: "git commit：生成 C2",
    command: 'git commit -m "A2 + B1"',
    desc: "把暂存区写成 C2，main 和 HEAD 前进到 C2。C2 的父提交是 C1。",
    effect: "本地历史：C1 → C2；remote 仍然没有内容。",
    event: "工作区、暂存区、C2 一致；origin 还没有配置。",
    local: { head: "main @ C2", branch: "main", upstream: "—", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A2", "B = B1"], index: ["A = A2", "B = B1"], commits: ["C1  A1", "C2  A2 + B1"], status: "clean" },
    remote: { branches: [], commits: [], pr: "" }
  },
  {
    title: "添加 origin 并首次 push",
    command: "git remote add origin <URL>\ngit push -u origin main",
    desc: "push 把本地 C1、C2 上传到 GitHub；-u 同时把 main 的上游分支设置为 origin/main。",
    effect: "远程 main 指向 C2；本地 main 的上游变成 origin/main。",
    event: "本地和远程同步；以后可以直接 git push / git pull。",
    local: { head: "main @ C2", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A2", "B = B1"], index: ["A = A2", "B = B1"], commits: ["C1  A1", "C2  A2 + B1"], status: "clean" },
    remote: { branches: ["origin/main @ C2"], commits: ["C1  A1", "C2  A2 + B1"], pr: "" }
  },
  {
    title: "修改 A3，准备撤销工作区修改",
    command: "编辑 A：A2 → A3\ngit diff",
    desc: "工作区出现 A3，但还没 add。这个修改只存在于 working tree，可以丢掉。",
    effect: "工作区 A3；暂存区仍 A2；本地/远程 C2。",
    event: "git diff 可以看到 A2 → A3；这是未暂存修改。",
    local: { head: "main @ C2", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A3", "B = B1"], index: ["A = A2", "B = B1"], commits: ["C1  A1", "C2  A2 + B1"], status: "modified: A" },
    remote: { branches: ["origin/main @ C2"], commits: ["C1  A1", "C2  A2 + B1"], pr: "" }
  },
  {
    title: "git restore A：撤销工作区修改",
    command: "git restore A",
    desc: "git restore 用暂存区/HEAD 的内容覆盖工作区；A3 被丢掉，A 回到 A2。这个操作不可恢复，除非之前 stash/commit。",
    effect: "工作区 A3 → A2；本地/远程历史不变。",
    event: "工作区重新干净；没有产生新 commit。",
    local: { head: "main @ C2", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A2", "B = B1"], index: ["A = A2", "B = B1"], commits: ["C1  A1", "C2  A2 + B1"], status: "clean" },
    remote: { branches: ["origin/main @ C2"], commits: ["C1  A1", "C2  A2 + B1"], pr: "" }
  },
  {
    title: "修改 A4 并 git add",
    command: "编辑 A：A2 → A4\ngit add A",
    desc: "A4 进入暂存区。此时工作区和暂存区都是 A4，但本地历史还是 C2。",
    effect: "工作区 A4；暂存区 A4；本地 C2。",
    event: "现在可以用 git restore --staged A 取消暂存，或直接 commit。",
    local: { head: "main @ C2", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A4", "B = B1"], index: ["A = A4", "B = B1"], commits: ["C1  A1", "C2  A2 + B1"], status: "staged: A" },
    remote: { branches: ["origin/main @ C2"], commits: ["C1  A1", "C2  A2 + B1"], pr: "" }
  },
  {
    title: "git restore --staged A：取消暂存",
    command: "git restore --staged A\ngit status",
    desc: "--staged 只把 index 改回 HEAD 的 A2；工作区的 A4 不受影响。A4 又变成未暂存修改。",
    effect: "工作区 A4；暂存区 A2；本地 C2。",
    event: "git status 会同时显示 A4 的未暂存修改；commit 暂时不会包含 A4。",
    local: { head: "main @ C2", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A4", "B = B1"], index: ["A = A2", "B = B1"], commits: ["C1  A1", "C2  A2 + B1"], status: "modified: A" },
    remote: { branches: ["origin/main @ C2"], commits: ["C1  A1", "C2  A2 + B1"], pr: "" }
  },
  {
    title: "重新 add 并 commit：生成 C3",
    command: "git add A\ngit commit -m \"A4\"",
    desc: "这次把 A4 再次加入暂存区并提交，生成 C3。C3 只在本地，还没有 push。",
    effect: "本地 C1 → C2 → C3；远程仍停在 C2。",
    event: "main 比 origin/main 领先 1 个提交；HEAD 指向 main @ C3。",
    local: { head: "main @ C3", branch: "main", upstream: "origin/main", ahead: 1, behind: 0, branches: ["main"], worktree: ["A = A4", "B = B1"], index: ["A = A4", "B = B1"], commits: ["C1  A1", "C2  A2 + B1", "C3  A4"], status: "clean" },
    remote: { branches: ["origin/main @ C2"], commits: ["C1  A1", "C2  A2 + B1"], pr: "" }
  },
  {
    title: "git reset --soft HEAD~1：只撤销提交",
    command: "git reset --soft HEAD~1",
    desc: "soft 只移动 HEAD/main 到 C2，不改变暂存区和工作区。C3 的修改仍然留在暂存区；这适合还没 push 的本地提交。",
    effect: "本地历史回到 C2；暂存区仍然是 A4、B1；工作区 A4、B1。",
    event: "已推送的历史不要随便 reset；这里还没 push，可以本地重做。",
    local: { head: "main @ C2", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A4", "B = B1"], index: ["A = A4", "B = B1"], commits: ["C1  A1", "C2  A2 + B1"], status: "staged: A" },
    remote: { branches: ["origin/main @ C2"], commits: ["C1  A1", "C2  A2 + B1"], pr: "" }
  },
  {
    title: "重新 commit：C3 再次出现",
    command: 'git commit -m "A4"',
    desc: "暂存区没有丢，重新提交恢复 C3；内容和之前 C3 一样，但 hash 会重新生成。",
    effect: "本地 C1 → C2 → C3；远程仍 C2。",
    event: "main 领先 origin/main 1 个提交；准备 push。",
    local: { head: "main @ C3", branch: "main", upstream: "origin/main", ahead: 1, behind: 0, branches: ["main"], worktree: ["A = A4", "B = B1"], index: ["A = A4", "B = B1"], commits: ["C1  A1", "C2  A2 + B1", "C3  A4"], status: "clean" },
    remote: { branches: ["origin/main @ C2"], commits: ["C1  A1", "C2  A2 + B1"], pr: "" }
  },
  {
    title: "git push：C3 上传到 GitHub",
    command: "git push",
    desc: "把本地 C3 推到上游 origin/main。远端 main 前进到 C3，本地 ahead/behind 归零。",
    effect: "远程 main C3；本地 main C3；工作区 A4、B1。",
    event: "此时远程和本地都是 C3；下一步演示已推送后的安全撤销。",
    local: { head: "main @ C3", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A4", "B = B1"], index: ["A = A4", "B = B1"], commits: ["C1  A1", "C2  A2 + B1", "C3  A4"], status: "clean" },
    remote: { branches: ["origin/main @ C3"], commits: ["C1  A1", "C2  A2 + B1", "C3  A4"], pr: "" }
  },
  {
    title: "git revert HEAD：用新提交抵消 C3",
    command: "git revert HEAD --no-edit",
    desc: "revert 不会删除 C3，而是新建 C4，内容正好抵消 C3。工作区变回 A2；历史保留 C3 和 C4。",
    effect: "本地 C1 → C2 → C3 → C4；远程还停在 C3。",
    event: "C4 是“反向提交”；HEAD/main 指向 C4；需要再 push 才能让远程也撤销。",
    local: { head: "main @ C4", branch: "main", upstream: "origin/main", ahead: 1, behind: 0, branches: ["main"], worktree: ["A = A2", "B = B1"], index: ["A = A2", "B = B1"], commits: ["C1  A1", "C2  A2 + B1", "C3  A4", "C4  revert A4 → A2"], status: "clean" },
    remote: { branches: ["origin/main @ C3"], commits: ["C1  A1", "C2  A2 + B1", "C3  A4"], pr: "" }
  },
  {
    title: "再次 git push：远程也撤销",
    command: "git push",
    desc: "C4 推到 GitHub 后，远程 main 指向 C4；历史中 C3 和 C4 都保留，没有改写公共历史。",
    effect: "远程 main C4；本地 main C4；工作区 A2、B1。",
    event: "如果已经 push 了 C3，优先用 revert，不要用 reset --hard 改写别人已经拉取的历史。",
    local: { head: "main @ C4", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A2", "B = B1"], index: ["A = A2", "B = B1"], commits: ["C1  A1", "C2  A2 + B1", "C3  A4", "C4  revert A4 → A2"], status: "clean" },
    remote: { branches: ["origin/main @ C4"], commits: ["C1  A1", "C2  A2 + B1", "C3  A4", "C4  revert A4 → A2"], pr: "" }
  }
];

const GIT_COLLAB_STEPS = [
  {
    title: "远程仓库基线：main @ C0",
    command: "GitHub 上已有仓库：A0、B0",
    desc: "团队远程仓库 main 目前只有一个提交 C0，包含 A0 和 B0。A、B 两位同学还没有本地仓库。",
    effect: "远程 origin/main = C0。",
    event: "接下来 A、B 各自 clone，得到独立的本地仓库和 HEAD。",
    a: null, b: null,
    remote: { branches: ["origin/main @ C0"], commits: ["C0  A0 + B0"], pr: "" }
  },
  {
    title: "A 执行 git clone",
    command: "git clone <URL> repoA",
    desc: "A 下载远程 C0 到本地，自动创建 origin/main 远程跟踪分支，并把本地 main 的上游设为 origin/main。",
    effect: "A 本地：main @ C0；upstream = origin/main；工作区 A0、B0。",
    event: "HEAD 在 A 本地指向 main；B 还没有仓库。",
    a: { head: "main @ C0", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A0", "B = B0"], index: ["A = A0", "B = B0"], commits: ["C0  A0 + B0"], status: "clean" },
    b: null,
    remote: { branches: ["origin/main @ C0"], commits: ["C0  A0 + B0"], pr: "" }
  },
  {
    title: "B 也执行 git clone",
    command: "git clone <URL> repoB",
    desc: "B 也得到独立的本地仓库和工作区。A、B 的 main 都从 C0 开始，并各自跟踪同一个 origin/main。",
    effect: "A 本地 main @ C0；B 本地 main @ C0；两者 upstream 都是 origin/main。",
    event: "两个人现在有各自的 HEAD、本地分支和暂存区，不再共享工作目录。",
    a: { head: "main @ C0", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A0", "B = B0"], index: ["A = A0", "B = B0"], commits: ["C0  A0 + B0"], status: "clean" },
    b: { head: "main @ C0", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A0", "B = B0"], index: ["A = A0", "B = B0"], commits: ["C0  A0 + B0"], status: "clean" },
    remote: { branches: ["origin/main @ C0"], commits: ["C0  A0 + B0"], pr: "" }
  },
  {
    title: "A 修改 A1，commit 并 push",
    command: "A：编辑 A1 → git add A → git commit → git push",
    desc: "A 在本地生成 C_A1 并推到远程。远程 main 前进到 C_A1；B 的本地仓库由于尚未 pull，仍停在 C0。",
    effect: "A 已同步；远程 main C_A1；B 落后 1 个提交。",
    event: "此时 B 的 origin/main 远程跟踪引用也还是旧的 C0，直到 fetch/pull。",
    a: { head: "main @ CA1", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A1", "B = B0"], index: ["A = A1", "B = B0"], commits: ["C0  A0 + B0", "CA1  A1"], status: "clean" },
    b: { head: "main @ C0", branch: "main", upstream: "origin/main", ahead: 0, behind: 1, branches: ["main"], worktree: ["A = A0", "B = B0"], index: ["A = A0", "B = B0"], commits: ["C0  A0 + B0"], status: "clean" },
    remote: { branches: ["origin/main @ CA1"], commits: ["C0  A0 + B0", "CA1  A1"], pr: "" }
  },
  {
    title: "B 也改 A2 并 commit",
    command: "B：编辑 A2 → git add A → git commit",
    desc: "B 还没拉取 A 的提交，于是从 C0 建了自己的提交 C_B1，修改同一个文件 A 为 A2。",
    effect: "B 本地 main @ C_B1；远程 main @ C_A1；两条历史开始分叉。",
    event: "B ahead 1、behind 1：本地有新提交，也缺少远程的 CA1。",
    a: { head: "main @ CA1", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A1", "B = B0"], index: ["A = A1", "B = B0"], commits: ["C0  A0 + B0", "CA1  A1"], status: "clean" },
    b: { head: "main @ CB1", branch: "main", upstream: "origin/main", ahead: 1, behind: 1, branches: ["main"], worktree: ["A = A2", "B = B0"], index: ["A = A2", "B = B0"], commits: ["C0  A0 + B0", "CB1  A2"], status: "clean" },
    remote: { branches: ["origin/main @ CA1"], commits: ["C0  A0 + B0", "CA1  A1"], pr: "" }
  },
  {
    title: "B 执行 git pull：出现冲突",
    command: "git pull --no-rebase",
    desc: "pull = fetch + merge。B 把 CA1 拉下来后，发现 A 和 B 都修改了文件 A，自动合并失败，A 进入冲突状态。",
    effect: "B 工作区 A 变成冲突标记；index 中 A 未合并；HEAD 仍是 main @ CB1。",
    event: "B 需要手动编辑 A，决定保留 A1、A2 或合并成 A3，然后 git add A。远程没有变化。",
    a: { head: "main @ CA1", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A1", "B = B0"], index: ["A = A1", "B = B0"], commits: ["C0  A0 + B0", "CA1  A1"], status: "clean" },
    b: { head: "main @ CB1", branch: "main", upstream: "origin/main", ahead: 2, behind: 0, branches: ["main"], worktree: ["A = CONFLICT (A1 | A2)", "B = B0"], index: ["A (UU)"], commits: ["C0  A0 + B0", "CB1  A2"], status: "conflict: A" },
    remote: { branches: ["origin/main @ CA1"], commits: ["C0  A0 + B0", "CA1  A1"], pr: "" }
  },
  {
    title: "B 解决冲突并提交合并结果",
    command: "编辑 A = A3 → git add A → git commit",
    desc: "B 把冲突解决成 A3，git add 标记解决，再提交一个合并提交 C_M；C_M 同时记录 CA1 和 CB1 两条历史。",
    effect: "B 本地 main @ CM；工作区 A3、B0；远程 main 仍是 CA1。",
    event: "冲突解决后，B 需要 push 才能让远程获得合并结果。",
    a: { head: "main @ CA1", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A1", "B = B0"], index: ["A = A1", "B = B0"], commits: ["C0  A0 + B0", "CA1  A1"], status: "clean" },
    b: { head: "main @ CM", branch: "main", upstream: "origin/main", ahead: 2, behind: 0, branches: ["main"], worktree: ["A = A3", "B = B0"], index: ["A = A3", "B = B0"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3"], status: "merge commit" },
    remote: { branches: ["origin/main @ CA1"], commits: ["C0  A0 + B0", "CA1  A1"], pr: "" }
  },
  {
    title: "B push 合并提交",
    command: "git push",
    desc: "B 把 C_M 推到远程，远程 main 现在包含 CA1/CB1 和合并结果 A3。B 同步；A 的本地仓库还没有更新。",
    effect: "远程 main @ CM；A 本地仍 CA1，落后远程 1 个提交。",
    event: "冲突已经解决，但 A 需要 pull 才能在自己的工作区看到 A3。",
    a: { head: "main @ CA1", branch: "main", upstream: "origin/main", ahead: 0, behind: 1, branches: ["main"], worktree: ["A = A1", "B = B0"], index: ["A = A1", "B = B0"], commits: ["C0  A0 + B0", "CA1  A1"], status: "clean" },
    b: { head: "main @ CM", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A3", "B = B0"], index: ["A = A3", "B = B0"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3"], status: "clean" },
    remote: { branches: ["origin/main @ CM"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3"], pr: "" }
  },
  {
    title: "A 执行 git pull",
    command: "git pull",
    desc: "A 拉取远程 C_M。因为 A 本地没有新提交，可以直接 fast-forward 到 C_M；工作区得到 A3。",
    effect: "A 本地 main @ CM，工作区 A3、B0；A 与远程同步。",
    event: "现在 A、B 的 main 都指向 C_M，工作区都包含冲突解决结果。",
    a: { head: "main @ CM", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A3", "B = B0"], index: ["A = A3", "B = B0"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3"], status: "clean" },
    b: { head: "main @ CM", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A3", "B = B0"], index: ["A = A3", "B = B0"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3"], status: "clean" },
    remote: { branches: ["origin/main @ CM"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3"], pr: "" }
  },
  {
    title: "B 创建功能分支 feature/login",
    command: "git switch -c feature/login",
    desc: "B 从 C_M 新建并切换到功能分支；HEAD 指向 feature/login。此时上游分支还没有配置，远程也还没有这个分支。",
    effect: "B 本地 branches：main、feature/login；HEAD → feature/login @ CM。",
    event: "A 仍在 main；B 后续在 feature/login 上提交，不会直接改变 A 的 main。",
    a: { head: "main @ CM", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A3", "B = B0"], index: ["A = A3", "B = B0"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3"], status: "clean" },
    b: { head: "feature/login @ CM", branch: "feature/login", upstream: "—", ahead: 0, behind: 0, branches: ["main", "feature/login"], worktree: ["A = A3", "B = B0"], index: ["A = A3", "B = B0"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3"], status: "clean" },
    remote: { branches: ["origin/main @ CM"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3"], pr: "" }
  },
  {
    title: "B 在功能分支提交 B1",
    command: "编辑 B：B0 → B1\ngit add B\ngit commit -m \"feature: login\"",
    desc: "B 在 feature/login 上新增 C_F1，修改 B 为 B1。提交只存在于功能分支，main 仍指向 CM。",
    effect: "B 当前分支 feature/login @ CF1；本地 main 还在 CM。",
    event: "B 还没有 upstream，也没有 push；远程看不到这个提交。",
    a: { head: "main @ CM", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A3", "B = B0"], index: ["A = A3", "B = B0"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3"], status: "clean" },
    b: { head: "feature/login @ CF1", branch: "feature/login", upstream: "—", ahead: 1, behind: 0, branches: ["main", "feature/login"], worktree: ["A = A3", "B = B1"], index: ["A = A3", "B = B1"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3", "CF1  feature: B1"], status: "clean" },
    remote: { branches: ["origin/main @ CM"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3"], pr: "" }
  },
  {
    title: "B 推送功能分支并设置上游",
    command: "git push -u origin feature/login",
    desc: "-u 在远程创建 origin/feature/login，并把本地 feature/login 的上游设为 origin/feature/login。main 仍然跟踪 origin/main。",
    effect: "远程 branches：origin/main、origin/feature/login；B 当前 feature/login 与远程同步。",
    event: "此时可以发起 Pull Request：feature/login → main。",
    a: { head: "main @ CM", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A3", "B = B0"], index: ["A = A3", "B = B0"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3"], status: "clean" },
    b: { head: "feature/login @ CF1", branch: "feature/login", upstream: "origin/feature/login", ahead: 0, behind: 0, branches: ["main", "feature/login"], worktree: ["A = A3", "B = B1"], index: ["A = A3", "B = B1"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3", "CF1  feature: B1"], status: "clean" },
    remote: { branches: ["origin/main @ CM", "origin/feature/login @ CF1"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3", "CF1  feature: B1"], pr: "" }
  },
  {
    title: "B 在 GitHub 发起 Pull Request",
    command: "GitHub：PR feature/login → main",
    desc: "B 发起 PR，请求把 feature/login 合并进 main。A 作为 reviewer 检查差异、评论、要求修改。此时还没有合并。",
    effect: "远程 PR #1 状态：open；main 仍 CM；feature/login 仍 CF1。",
    event: "PR 讨论的是“分支差异”，不会改变本地工作区；A 的 main 仍落后远程功能分支。",
    a: { head: "main @ CM", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A3", "B = B0"], index: ["A = A3", "B = B0"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3"], status: "clean" },
    b: { head: "feature/login @ CF1", branch: "feature/login", upstream: "origin/feature/login", ahead: 0, behind: 0, branches: ["main", "feature/login"], worktree: ["A = A3", "B = B1"], index: ["A = A3", "B = B1"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3", "CF1  feature: B1"], status: "clean" },
    remote: { branches: ["origin/main @ CM", "origin/feature/login @ CF1"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3", "CF1  feature: B1"], pr: "PR #1 feature/login → main · OPEN" }
  },
  {
    title: "A Review 后合并 PR",
    command: "GitHub：Review → Merge pull request",
    desc: "A 审查通过后点击 Merge；这里用 fast-forward，远程 main 前进到 CF1。feature/login 分支仍然存在（可删除或保留）。",
    effect: "远程 main @ CF1；PR 状态 merged；B 的本地 main 还停在 CM。",
    event: "PR 合并发生在远程；B 和 A 都要 pull 才能把 CF1 拿到本地 main。",
    a: { head: "main @ CM", branch: "main", upstream: "origin/main", ahead: 0, behind: 1, branches: ["main"], worktree: ["A = A3", "B = B0"], index: ["A = A3", "B = B0"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3"], status: "clean" },
    b: { head: "feature/login @ CF1", branch: "feature/login", upstream: "origin/feature/login", ahead: 0, behind: 0, branches: ["main", "feature/login"], worktree: ["A = A3", "B = B1"], index: ["A = A3", "B = B1"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3", "CF1  feature: B1"], status: "clean" },
    remote: { branches: ["origin/main @ CF1", "origin/feature/login @ CF1"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3", "CF1  feature: B1"], pr: "PR #1 feature/login → main · MERGED" }
  },
  {
    title: "A 在 main 上 git pull",
    command: "git pull",
    desc: "A 拉取远程 main 到 CF1，工作区得到 B1；A 本地 origin/main 也更新到 CF1。",
    effect: "A main @ CF1；A 同步；B 的 feature 分支仍指向 CF1。",
    event: "A 现在看到了 B 的功能提交；B 还需要回到 main 并 pull。",
    a: { head: "main @ CF1", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A3", "B = B1"], index: ["A = A3", "B = B1"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3", "CF1  feature: B1"], status: "clean" },
    b: { head: "feature/login @ CF1", branch: "feature/login", upstream: "origin/feature/login", ahead: 0, behind: 0, branches: ["main", "feature/login"], worktree: ["A = A3", "B = B1"], index: ["A = A3", "B = B1"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3", "CF1  feature: B1"], status: "clean" },
    remote: { branches: ["origin/main @ CF1", "origin/feature/login @ CF1"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3", "CF1  feature: B1"], pr: "PR #1 feature/login → main · MERGED" }
  },
  {
    title: "B 切回 main 并 pull 合并结果",
    command: "git switch main\ngit pull",
    desc: "B 切回 main，此时本地 main 还在 CM；pull 后 main 快进到 CF1。feature/login 作为本地分支保留，仍跟踪 origin/feature/login。",
    effect: "B main @ CF1；HEAD → main；本地 branches：main、feature/login；工作区 A3、B1。",
    event: "B 的 feature 分支和 main 现在都指向 CF1；后续可以删除 feature 分支或继续使用。",
    a: { head: "main @ CF1", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main"], worktree: ["A = A3", "B = B1"], index: ["A = A3", "B = B1"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3", "CF1  feature: B1"], status: "clean" },
    b: { head: "main @ CF1", branch: "main", upstream: "origin/main", ahead: 0, behind: 0, branches: ["main", "feature/login"], worktree: ["A = A3", "B = B1"], index: ["A = A3", "B = B1"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3", "CF1  feature: B1"], status: "clean" },
    remote: { branches: ["origin/main @ CF1", "origin/feature/login @ CF1"], commits: ["C0  A0 + B0", "CA1  A1", "CB1  A2", "CM  merge A1 + A2 → A3", "CF1  feature: B1"], pr: "PR #1 feature/login → main · MERGED" }
  }
];

(function () {
  const root = document.getElementById("gitsteps");
  if (!root) return;
  const tabs = Array.from(root.querySelectorAll("[data-gitsteps-tab]"));
  const views = Array.from(root.querySelectorAll("[data-gitsteps-view]"));
  const state = { local: 0, collab: 0 };
  const timers = { local: null, collab: null };
  let current = "local";

  function esc(value) {
    return String(value).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]));
  }
  function fileList(items, empty) {
    if (!items || !items.length) return `<span class="git-empty">${empty}</span>`;
    return items.map((item) => `<span class="git-file">${esc(item)}</span>`).join("");
  }
  function commitList(items) {
    if (!items || !items.length) return `<span class="git-empty">暂无提交</span>`;
    return items.map((item) => `<span class="git-commit">${esc(item)}</span>`).join("");
  }
  function meta(state) {
    return `<div class="git-meta">
      <span><b>HEAD</b>${esc(state.head)}</span>
      <span><b>branch</b>${esc(state.branch)}</span>
      <span><b>upstream</b>${esc(state.upstream)}</span>
      <span><b>ahead/behind</b>${state.ahead} / ${state.behind}</span>
    </div>`;
  }
  function localCard(title, state, tone, showFiles = true) {
    if (!state) return `<section class="git-repo is-empty"><h3>${title}</h3><p class="git-empty">还没有 clone</p></section>`;
    const conflict = /conflict/i.test(state.status || "");
    return `<section class="git-repo ${tone} ${conflict ? "is-conflict" : ""}">
      <div class="git-repo-head"><h3>${title}</h3>${state.status ? `<span class="git-status">${esc(state.status)}</span>` : ""}</div>
      ${meta(state)}
      ${showFiles ? `<div class="git-sub"><h4>工作区 / Working Tree</h4><div class="git-files">${fileList(state.worktree, "空")}</div></div>
      <div class="git-sub"><h4>暂存区 / Index</h4><div class="git-files">${fileList(state.index, "空")}</div></div>` : ""}
      <div class="git-sub"><h4>本地分支 / 提交</h4><div class="git-files git-branches">${fileList(state.branches, "无")}</div><div class="git-commits">${commitList(state.commits)}</div></div>
    </section>`;
  }
  function remoteCard(remote) {
    return `<section class="git-repo git-remote">
      <div class="git-repo-head"><h3>GitHub origin</h3><span class="git-status">远程</span></div>
      <div class="git-sub"><h4>远程分支</h4><div class="git-files">${fileList(remote.branches, "尚无远程分支")}</div></div>
      <div class="git-sub"><h4>远程提交</h4><div class="git-commits">${commitList(remote.commits)}</div></div>
      ${remote.pr ? `<div class="git-pr">${esc(remote.pr)}</div>` : ""}
    </section>`;
  }
  function setText(id, text) {
    const node = document.getElementById(id);
    if (node) node.textContent = text;
  }
  function renderLocal() {
    const view = document.getElementById("gitsteps-local");
    const index = state.local;
    const step = GIT_LOCAL_STEPS[index];
    if (!view || !step) return;
    view.querySelector("[data-gitsteps-counter]").textContent = `${index + 1} / ${GIT_LOCAL_STEPS.length}`;
    view.querySelector("[data-gitsteps-prev]").disabled = index === 0;
    view.querySelector("[data-gitsteps-next]").disabled = index === GIT_LOCAL_STEPS.length - 1;
    const repos = view.querySelector(".git-repo-grid");
    if (repos) {
      const work = `<section class="git-repo git-work"><div class="git-repo-head"><h3>工作区</h3><span class="git-status">Working Tree</span></div><div class="git-sub"><h4>当前文件</h4><div class="git-files">${fileList(step.local.worktree, "空")}</div></div></section>`;
      const stage = `<section class="git-repo git-stage"><div class="git-repo-head"><h3>暂存区</h3><span class="git-status">Index</span></div><div class="git-sub"><h4>下一次提交快照</h4><div class="git-files">${fileList(step.local.index, "空")}</div></div></section>`;
      repos.innerHTML = work + stage + localCard("本地仓库", step.local, "git-local", false) + remoteCard(step.remote);
    }
    setText("gitsteps-local-command", step.command);
    setText("gitsteps-local-effect", step.effect);
    setText("gitsteps-local-event", step.event);
  }
  function renderCollab() {
    const view = document.getElementById("gitsteps-collab");
    const index = state.collab;
    const step = GIT_COLLAB_STEPS[index];
    if (!view || !step) return;
    view.querySelector("[data-gitsteps-counter]").textContent = `${index + 1} / ${GIT_COLLAB_STEPS.length}`;
    view.querySelector("[data-gitsteps-prev]").disabled = index === 0;
    view.querySelector("[data-gitsteps-next]").disabled = index === GIT_COLLAB_STEPS.length - 1;
    const repos = view.querySelector(".git-repo-grid");
    if (repos) repos.innerHTML = localCard("本地 A", step.a, "git-local") + localCard("本地 B", step.b, "git-local") + remoteCard(step.remote);
    setText("gitsteps-collab-command", step.command);
    setText("gitsteps-collab-effect", step.effect);
    setText("gitsteps-collab-event", step.event);
  }
  function render() {
    if (current === "local") renderLocal(); else renderCollab();
  }
  function setStep(which, delta) {
    const list = which === "local" ? GIT_LOCAL_STEPS : GIT_COLLAB_STEPS;
    state[which] = Math.max(0, Math.min(list.length - 1, state[which] + delta));
    if (which === "local") renderLocal(); else renderCollab();
  }
  function stopPlay(which) {
    if (timers[which]) { clearInterval(timers[which]); timers[which] = null; }
    const view = document.getElementById(`gitsteps-${which}`);
    const btn = view?.querySelector("[data-gitsteps-play]");
    if (btn) btn.textContent = "▶ 播放";
  }
  function togglePlay(which) {
    if (timers[which]) { stopPlay(which); return; }
    const list = which === "local" ? GIT_LOCAL_STEPS : GIT_COLLAB_STEPS;
    if (state[which] >= list.length - 1) { state[which] = 0; render(); }
    const view = document.getElementById(`gitsteps-${which}`);
    const btn = view?.querySelector("[data-gitsteps-play]");
    if (btn) btn.textContent = "⏸ 暂停";
    timers[which] = setInterval(() => {
      if (state[which] >= list.length - 1) { stopPlay(which); return; }
      setStep(which, 1);
    }, 1200);
  }
  [["local", "gitsteps-local"], ["collab", "gitsteps-collab"]].forEach(([which, id]) => {
    const view = document.getElementById(id);
    view?.querySelector("[data-gitsteps-prev]")?.addEventListener("click", () => { stopPlay(which); setStep(which, -1); });
    view?.querySelector("[data-gitsteps-next]")?.addEventListener("click", () => { stopPlay(which); setStep(which, 1); });
    view?.querySelector("[data-gitsteps-play]")?.addEventListener("click", () => togglePlay(which));
    view?.querySelector("[data-gitsteps-reset]")?.addEventListener("click", () => { stopPlay(which); state[which] = 0; render(); });
  });
  tabs.forEach((tab) => tab.addEventListener("click", () => {
    ["local", "collab"].forEach(stopPlay);
    current = tab.dataset.gitstepsTab;
    tabs.forEach((t) => t.classList.toggle("is-active", t === tab));
    views.forEach((v) => v.classList.toggle("is-active", v.dataset.gitstepsView === current));
    render();
  }));
  render();
})();
