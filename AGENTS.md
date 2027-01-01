# AGENTS.md — ti-demo

`@site0/tijs` 的演示与联调站点（Vite 5 + Vue 3）。人类读者先看 `README.md`。

> 维护：本文件由智能体自己维护；改之前先读 [如何编写AGENTS.md](../dev-tools/doc/write-AGENTS.md)。

## 联调

- 通过 `vite.config.ts` 的 `tijsSourcePlugin()` / `tiWalnutSourcePlugin()` 走源码联调；默认 `node_modules/@site0/tijs` 经全局 yarn link 指向主工作区的 `tijs/`。
- 多智能体并行改 `tijs` 时，本仓库也必须跟着隔离（各自开 worktree 或副本），只改本地 `node_modules/@site0/tijs` 软链指向各自的 tijs worktree，不提交 `vite.config.ts` 改动、不跑 `yarn link`；完整规则见 [`../tijs/AGENTS.md`](../tijs/AGENTS.md)「多智能体并行（worktree）」。
- 并行起 dev server 显式传 `yarn dev --port <端口>` 错开端口。

## 常用命令

- 开发：`yarn dev`；构建：`yarn build`（含 `vue-tsc` 类型检查）；测试：`yarn test`（`vitest run`）。
