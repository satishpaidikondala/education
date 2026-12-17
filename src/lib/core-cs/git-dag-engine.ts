export interface GitCommitNode {
  id: string;
  message: string;
  parents: string[];
  remoteOnly?: boolean;
}

export interface GitDagState {
  commits: Record<string, GitCommitNode>;
  branches: Record<string, string>; // branchName -> commitId
  remoteBranches: Record<string, string>; // e.g. 'origin/main' -> commitId
  remoteCommits?: Record<string, GitCommitNode>; // simulated un-fetched origin commits
  head: { type: 'branch'; ref: string } | { type: 'detached'; commitId: string };
  nextSeq: number;
  commandCount: number;
}

export interface GitTargetSpec {
  requiredBranches: Record<string, { minCommitsFromRoot?: number; expectedParents?: number }>;
  requiredHeadBranch?: string;
  requiredRemoteBranches?: Record<string, string>; // e.g. { 'origin/main': 'match:main' }
  requireMergedBranchInto?: Array<{ source: string; target: string }>;
  requireLinearHistoryOn?: string[];
  requireCommitMessagesOn?: Record<string, string[]>;
  parCommands: number;
}

export interface GitStepResult {
  state: GitDagState;
  output: string;
  ok: boolean;
}

export function cloneGitState(state: GitDagState): GitDagState {
  return {
    commits: structuredClone(state.commits),
    branches: { ...state.branches },
    remoteBranches: { ...state.remoteBranches },
    remoteCommits: state.remoteCommits ? structuredClone(state.remoteCommits) : undefined,
    head: { ...state.head },
    nextSeq: state.nextSeq,
    commandCount: state.commandCount,
  };
}

export function resolveHeadCommitId(state: GitDagState): string {
  if (state.head.type === 'detached') return state.head.commitId;
  return state.branches[state.head.ref] ?? '';
}

function getAncestors(
  commits: Record<string, GitCommitNode>,
  startId: string
): Set<string> {
  const visited = new Set<string>();
  const stack = [startId];
  while (stack.length > 0) {
    const id = stack.pop()!;
    if (!id || visited.has(id)) continue;
    visited.add(id);
    const node = commits[id];
    if (node) {
      for (const p of node.parents) stack.push(p);
    }
  }
  return visited;
}

function isAncestor(
  commits: Record<string, GitCommitNode>,
  candidateAncestor: string,
  descendant: string
): boolean {
  return getAncestors(commits, descendant).has(candidateAncestor);
}

function resolveRef(state: GitDagState, token: string): string | null {
  if (!token) return null;
  const tildeMatch = token.match(/^(.+)~(\d+)$/);
  if (tildeMatch) {
    const baseRef = tildeMatch[1]!;
    const steps = Number(tildeMatch[2]);
    let cur = resolveRef(state, baseRef);
    for (let i = 0; i < steps && cur; i++) {
      cur = state.commits[cur]?.parents[0] ?? null;
    }
    return cur;
  }
  if (token === 'HEAD') return resolveHeadCommitId(state);
  if (state.branches[token]) return state.branches[token]!;
  if (state.remoteBranches[token]) return state.remoteBranches[token]!;
  if (state.commits[token]) return token;
  return null;
}

function tokenizeCli(raw: string): string[] {
  const tokens: string[] = [];
  let cur = '';
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i]!;
    if ((ch === '"' || ch === "'") && !quote) {
      quote = ch;
    } else if (ch === quote) {
      quote = null;
    } else if (!quote && /\s/.test(ch)) {
      if (cur) {
        tokens.push(cur);
        cur = '';
      }
    } else {
      cur += ch;
    }
  }
  if (cur) tokens.push(cur);
  return tokens;
}

/**
 * Pure Git DAG state machine executing local & remote sync CLI commands.
 */
export function executeGitCommand(prevState: GitDagState, rawInput: string): GitStepResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { state: prevState, output: 'Enter a git command (e.g. git commit -m "msg").', ok: false };
  }

  const tokens = tokenizeCli(trimmed);
  if (tokens[0] !== 'git') {
    return { state: prevState, output: `Unknown binary "${tokens[0]}". Prefix commands with "git".`, ok: false };
  }

  const sub = tokens[1] ?? '';

  // Read-only inspection commands (do not increment commandCount against par)
  if (sub === 'status') {
    const headLabel =
      prevState.head.type === 'branch'
        ? `On branch ${prevState.head.ref}`
        : `HEAD detached at ${prevState.head.commitId}`;
    const branchName = prevState.head.type === 'branch' ? prevState.head.ref : null;
    const remoteRef = branchName ? `origin/${branchName}` : null;
    const localTip = branchName ? prevState.branches[branchName] : null;
    const remoteTip = remoteRef ? prevState.remoteBranches[remoteRef] : null;
    let syncLine = 'nothing to commit, working tree clean';
    if (remoteRef && remoteTip && localTip) {
      if (remoteTip === localTip) {
        syncLine = `Your branch is up to date with '${remoteRef}'.`;
      } else if (prevState.remoteCommits?.[remoteTip] || !isAncestor(prevState.commits, remoteTip, localTip)) {
        syncLine = `Your branch and '${remoteRef}' have diverged/remote has new commits (git fetch/pull recommended).`;
      } else {
        syncLine = `Your branch is ahead of '${remoteRef}' (ready to git push).`;
      }
    }
    return { state: prevState, output: `${headLabel}\n${syncLine}`, ok: true };
  }

  if (sub === 'log') {
    const startId = resolveHeadCommitId(prevState);
    const list = getReachableList(prevState.commits, startId);
    const lines = list.map((node) => {
      const refs: string[] = [];
      if (prevState.head.type === 'branch' && prevState.branches[prevState.head.ref] === node.id) {
        refs.push(`HEAD -> ${prevState.head.ref}`);
      } else if (prevState.head.type === 'detached' && prevState.head.commitId === node.id) {
        refs.push('HEAD');
      }
      for (const [b, cid] of Object.entries(prevState.branches)) {
        if (cid === node.id && !(prevState.head.type === 'branch' && prevState.head.ref === b)) {
          refs.push(b);
        }
      }
      for (const [rb, cid] of Object.entries(prevState.remoteBranches)) {
        if (cid === node.id) refs.push(rb);
      }
      const badge = refs.length > 0 ? ` (${refs.join(', ')})` : '';
      return `${node.id}${badge} ${node.message}`;
    });
    return {
      state: prevState,
      output: lines.length > 0 ? lines.join('\n') : '(no commits yet)',
      ok: true,
    };
  }

  const state = cloneGitState(prevState);
  state.commandCount += 1;

  const allocId = () => `c${state.nextSeq++}`;

  if (sub === 'commit') {
    const mIdx = tokens.indexOf('-m');
    const message = mIdx !== -1 && tokens[mIdx + 1] ? tokens[mIdx + 1]! : `Commit ${state.nextSeq}`;
    const parentId = resolveHeadCommitId(state);
    const id = allocId();
    state.commits[id] = { id, message, parents: parentId ? [parentId] : [] };
    if (state.head.type === 'branch') {
      state.branches[state.head.ref] = id;
    } else {
      state.head = { type: 'detached', commitId: id };
    }
    return { state, output: `[${state.head.type === 'branch' ? state.head.ref : 'detached HEAD'} ${id}] ${message}`, ok: true };
  }

  if (sub === 'branch') {
    if (tokens[2] === '-d' || tokens[2] === '-D') {
      const target = tokens[3];
      if (!target || !state.branches[target]) {
        return { state: prevState, output: `error: branch '${target ?? ''}' not found.`, ok: false };
      }
      if (state.head.type === 'branch' && state.head.ref === target) {
        return { state: prevState, output: `error: cannot delete checked-out branch '${target}'.`, ok: false };
      }
      delete state.branches[target];
      return { state, output: `Deleted branch ${target}.`, ok: true };
    }
    const name = tokens[2];
    if (!name) {
      return {
        state: prevState,
        output: Object.keys(state.branches)
          .map((b) => (state.head.type === 'branch' && state.head.ref === b ? `* ${b}` : `  ${b}`))
          .join('\n'),
        ok: true,
      };
    }
    if (state.branches[name]) {
      return { state: prevState, output: `fatal: a branch named '${name}' already exists`, ok: false };
    }
    state.branches[name] = resolveHeadCommitId(state);
    return { state, output: `Created branch '${name}' at ${state.branches[name]}.`, ok: true };
  }

  if (sub === 'checkout' || sub === 'switch') {
    const createFlag = tokens[2] === '-b' || tokens[2] === '-c';
    const target = createFlag ? tokens[3] : tokens[2];
    if (!target) {
      return { state: prevState, output: `error: missing target branch.`, ok: false };
    }
    if (createFlag) {
      if (state.branches[target]) {
        return { state: prevState, output: `fatal: a branch named '${target}' already exists`, ok: false };
      }
      state.branches[target] = resolveHeadCommitId(state);
      state.head = { type: 'branch', ref: target };
      return { state, output: `Switched to a new branch '${target}'`, ok: true };
    }
    if (state.branches[target]) {
      state.head = { type: 'branch', ref: target };
      return { state, output: `Switched to branch '${target}'`, ok: true };
    }
    const resolved = resolveRef(state, target);
    if (resolved) {
      state.head = { type: 'detached', commitId: resolved };
      return { state, output: `Note: switching to '${target}' (detached HEAD at ${resolved}).`, ok: true };
    }
    return { state: prevState, output: `error: pathspec '${target}' did not match any branch or commit`, ok: false };
  }

  if (sub === 'merge') {
    const sourceBranch = tokens[2];
    if (!sourceBranch) return { state: prevState, output: 'error: specify branch to merge.', ok: false };
    if (state.head.type !== 'branch') {
      return { state: prevState, output: 'error: checkout a local branch before merging.', ok: false };
    }
    const targetBranch = state.head.ref;
    const targetId = state.branches[targetBranch]!;
    const sourceId = resolveRef(state, sourceBranch);
    if (!sourceId) return { state: prevState, output: `merge: ${sourceBranch} - not something we can merge`, ok: false };
    if (sourceId === targetId || isAncestor(state.commits, sourceId, targetId)) {
      return { state, output: 'Already up to date.', ok: true };
    }
    if (isAncestor(state.commits, targetId, sourceId)) {
      state.branches[targetBranch] = sourceId;
      return { state, output: `Fast-forward ${targetId}..${sourceId}`, ok: true };
    }
    const mergeId = allocId();
    state.commits[mergeId] = {
      id: mergeId,
      message: `Merge branch '${sourceBranch}' into ${targetBranch}`,
      parents: [targetId, sourceId],
    };
    state.branches[targetBranch] = mergeId;
    return { state, output: `Merge made by the 'ort' strategy -> ${mergeId}`, ok: true };
  }

  if (sub === 'rebase') {
    const ontoBranch = tokens[2];
    if (!ontoBranch) return { state: prevState, output: 'error: specify upstream branch.', ok: false };
    if (state.head.type !== 'branch') {
      return { state: prevState, output: 'error: checkout a branch to rebase.', ok: false };
    }
    const currentBranch = state.head.ref;
    const ontoId = resolveRef(state, ontoBranch);
    const curId = state.branches[currentBranch]!;
    if (!ontoId) return { state: prevState, output: `fatal: invalid upstream '${ontoBranch}'`, ok: false };
    if (isAncestor(state.commits, ontoId, curId)) {
      return { state, output: `Current branch ${currentBranch} is up to date.`, ok: true };
    }

    const ontoAncestors = getAncestors(state.commits, ontoId);
    const toReplay: GitCommitNode[] = [];
    let walk: string | undefined = curId;
    while (walk && !ontoAncestors.has(walk)) {
      const node: GitCommitNode | undefined = state.commits[walk];
      if (!node) break;
      toReplay.push(node);
      walk = node.parents[0];
    }
    toReplay.reverse();

    let newTip = ontoId;
    for (const orig of toReplay) {
      const id = allocId();
      state.commits[id] = { id, message: orig.message, parents: [newTip] };
      newTip = id;
    }
    state.branches[currentBranch] = newTip;
    return { state, output: `Successfully rebased and updated refs/heads/${currentBranch}.`, ok: true };
  }

  if (sub === 'cherry-pick') {
    const pickId = resolveRef(state, tokens[2] ?? '');
    if (!pickId || !state.commits[pickId]) {
      return { state: prevState, output: `fatal: bad revision '${tokens[2] ?? ''}'`, ok: false };
    }
    const parentId = resolveHeadCommitId(state);
    const id = allocId();
    state.commits[id] = {
      id,
      message: state.commits[pickId]!.message,
      parents: parentId ? [parentId] : [],
    };
    if (state.head.type === 'branch') state.branches[state.head.ref] = id;
    else state.head = { type: 'detached', commitId: id };
    return { state, output: `Cherry-picked ${pickId} -> ${id}`, ok: true };
  }

  if (sub === 'revert') {
    const revToken = tokens[2] ?? '';
    const targetId = resolveRef(state, revToken);
    if (!targetId || !state.commits[targetId]) {
      return { state: prevState, output: `fatal: bad revision '${revToken}'`, ok: false };
    }
    const parentId = resolveHeadCommitId(state);
    const id = allocId();
    const origMsg = state.commits[targetId]!.message;
    state.commits[id] = {
      id,
      message: `Revert "${origMsg}" (${targetId})`,
      parents: parentId ? [parentId] : [],
    };
    if (state.head.type === 'branch') state.branches[state.head.ref] = id;
    else state.head = { type: 'detached', commitId: id };
    return {
      state,
      output: `[${state.head.type === 'branch' ? state.head.ref : 'detached HEAD'} ${id}] Revert "${origMsg}"`,
      ok: true,
    };
  }

  if (sub === 'reset') {
    const mode = ['--soft', '--mixed', '--hard'].includes(tokens[2] ?? '') ? tokens[2] : '--mixed';
    const refToken = mode === tokens[2] ? tokens[3] : tokens[2];
    const targetId = resolveRef(state, refToken ?? 'HEAD');
    if (!targetId) return { state: prevState, output: `fatal: unknown revision '${refToken ?? ''}'`, ok: false };
    if (state.head.type === 'branch') state.branches[state.head.ref] = targetId;
    else state.head = { type: 'detached', commitId: targetId };
    return { state, output: `HEAD is now at ${targetId} (${mode})`, ok: true };
  }

  if (sub === 'fetch') {
    if (state.remoteCommits) {
      for (const [id, node] of Object.entries(state.remoteCommits)) {
        state.commits[id] = { ...node, remoteOnly: false };
      }
      delete state.remoteCommits;
    }
    return { state, output: 'From origin: fetched latest remote refs.', ok: true };
  }

  if (sub === 'pull') {
    if (state.remoteCommits) {
      for (const [id, node] of Object.entries(state.remoteCommits)) {
        state.commits[id] = { ...node, remoteOnly: false };
      }
      delete state.remoteCommits;
    }
    const currentBranch = state.head.type === 'branch' ? state.head.ref : 'main';
    const remoteRef = `origin/${currentBranch}`;
    const remoteTip = state.remoteBranches[remoteRef];
    if (!remoteTip) return { state, output: `Fetched origin (no tracking branch ${remoteRef}).`, ok: true };
    const localTip = state.branches[currentBranch]!;
    if (localTip === remoteTip || isAncestor(state.commits, remoteTip, localTip)) {
      return { state, output: 'Already up to date.', ok: true };
    }
    if (isAncestor(state.commits, localTip, remoteTip)) {
      state.branches[currentBranch] = remoteTip;
      return { state, output: `Fast-forwarded ${currentBranch} to ${remoteTip}.`, ok: true };
    }
    const mergeId = allocId();
    state.commits[mergeId] = {
      id: mergeId,
      message: `Merge remote-tracking branch '${remoteRef}'`,
      parents: [localTip, remoteTip],
    };
    state.branches[currentBranch] = mergeId;
    return { state, output: `Merged '${remoteRef}' into ${currentBranch} -> ${mergeId}.`, ok: true };
  }

  if (sub === 'push') {
    if (state.head.type !== 'branch') {
      return { state: prevState, output: 'error: cannot push from detached HEAD.', ok: false };
    }
    const branch = tokens[3] && !tokens[3].startsWith('-') ? tokens[3] : state.head.ref;
    const localTip = state.branches[branch];
    if (!localTip) return { state: prevState, output: `error: src refspec ${branch} does not match any.`, ok: false };
    const remoteRef = `origin/${branch}`;
    const remoteTip = state.remoteBranches[remoteRef];
    if (
      remoteTip &&
      (state.commits[remoteTip] || state.remoteCommits?.[remoteTip]) &&
      !isAncestor(state.commits, remoteTip, localTip)
    ) {
      return {
        state: prevState,
        output: `! [rejected] ${branch} -> ${remoteRef} (fetch first / pull remote commits before pushing)`,
        ok: false,
      };
    }
    state.remoteBranches[remoteRef] = localTip;
    return { state, output: `To origin: ${remoteTip ?? 'new'}..${localTip}  ${branch} -> ${remoteRef}`, ok: true };
  }

  return {
    state: prevState,
    output: `Unsupported command "${sub}". Supported: status, log, commit, branch, checkout, switch, merge, rebase, cherry-pick, revert, reset, fetch, pull, push.`,
    ok: false,
  };
}

function getReachableList(
  commits: Record<string, GitCommitNode>,
  tipId: string
): GitCommitNode[] {
  const seen = new Set<string>();
  const list: GitCommitNode[] = [];
  const queue = [tipId];
  while (queue.length > 0) {
    const id = queue.shift()!;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const node = commits[id];
    if (!node) continue;
    list.push(node);
    for (const p of node.parents) queue.push(p);
  }
  return list;
}

/**
 * Evaluates structural DAG isomorphism, remote-tracking parity, and par command efficiency.
 */
export function evaluateGitDagGoal(
  state: GitDagState,
  target: GitTargetSpec
): { passed: boolean; withinPar: boolean; feedback: string[] } {
  const feedback: string[] = [];

  if (target.requiredHeadBranch) {
    if (state.head.type !== 'branch' || state.head.ref !== target.requiredHeadBranch) {
      feedback.push(`HEAD must point to branch '${target.requiredHeadBranch}'.`);
    }
  }

  for (const [branch, rule] of Object.entries(target.requiredBranches)) {
    const tip = state.branches[branch];
    if (!tip) {
      feedback.push(`Missing required branch '${branch}'.`);
      continue;
    }
    const reachable = getReachableList(state.commits, tip);
    if (rule.minCommitsFromRoot && reachable.length < rule.minCommitsFromRoot) {
      feedback.push(
        `Branch '${branch}' needs at least ${rule.minCommitsFromRoot} reachable commits (currently ${reachable.length}).`
      );
    }
    if (rule.expectedParents !== undefined) {
      const tipNode = state.commits[tip];
      if (!tipNode || tipNode.parents.length !== rule.expectedParents) {
        feedback.push(
          `Tip of '${branch}' should have ${rule.expectedParents} parent(s) (check merge vs rebase).`
        );
      }
    }
  }

  if (target.requireMergedBranchInto) {
    for (const pair of target.requireMergedBranchInto) {
      const srcTip = state.branches[pair.source];
      const dstTip = state.branches[pair.target];
      if (!srcTip || !dstTip || !isAncestor(state.commits, srcTip, dstTip)) {
        feedback.push(`'${pair.source}' changes must be reachable from '${pair.target}'.`);
      }
    }
  }

  if (target.requireLinearHistoryOn) {
    for (const b of target.requireLinearHistoryOn) {
      const tip = state.branches[b];
      if (!tip) continue;
      const list = getReachableList(state.commits, tip);
      if (list.some((c) => c.parents.length > 1)) {
        feedback.push(`Branch '${b}' must maintain linear history (use rebase instead of merge).`);
      }
    }
  }

  if (target.requireCommitMessagesOn) {
    for (const [b, substrings] of Object.entries(target.requireCommitMessagesOn)) {
      const tip = state.branches[b];
      if (!tip) continue;
      const list = getReachableList(state.commits, tip);
      for (const needle of substrings) {
        if (!list.some((c) => c.message.toLowerCase().includes(needle.toLowerCase()))) {
          feedback.push(`Branch '${b}' is missing an expected commit matching '${needle}'.`);
        }
      }
    }
  }

  if (target.requiredRemoteBranches) {
    for (const [remoteRef, rule] of Object.entries(target.requiredRemoteBranches)) {
      const rTip = state.remoteBranches[remoteRef];
      if (!rTip) {
        feedback.push(`Remote ref '${remoteRef}' is missing.`);
        continue;
      }
      if (rule.startsWith('match:')) {
        const localBranch = rule.slice('match:'.length);
        if (state.branches[localBranch] !== rTip) {
          feedback.push(`Remote '${remoteRef}' does not match local '${localBranch}' yet (git push needed).`);
        }
      }
    }
  }

  const passed = feedback.length === 0;
  const withinPar = state.commandCount <= target.parCommands;
  if (passed && !withinPar) {
    feedback.push(
      `Goal achieved in ${state.commandCount} commands (par is <= ${target.parCommands}).`
    );
  }
  return { passed, withinPar, feedback };
}
