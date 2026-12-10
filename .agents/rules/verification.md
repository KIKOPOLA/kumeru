---
trigger: always_on
description: Token-efficient 2-pass crosscheck and verification before claiming work is complete, fixed, or passing.
---

# Verification & Token-Efficient 2-Pass Crosscheck

**Core principle:** Evidence before claims, always — with zero wasted tokens.

Before claiming any task is complete, fixed, or passing, run **2 lean passes**:

## Pass 1 — Diff & Logic Crosscheck (Low-Token Static Check)
- Review only the changed lines and direct callers (never re-read entire unchanged files).
- Check for: logic bugs, missed edge cases, broken imports/types, unintended edits, and security/validation gaps.
- Fix any issue found immediately before running Pass 2.

## Pass 2 — Focused Command Proof (Fresh Execution)
1. **Run the smallest sufficient proof first** (e.g., targeted test or `npm run lint`), then `npm run build` for meaningful code changes.
2. **Verify exit code 0** and zero errors from the fresh output after the final edit.
3. **Stop immediately once green:** do not add unrequested polish, extra refactors, or re-run already-passing commands.

## Token-Saving Output Discipline
- Report only: what changed, exact command(s) run, pass/fail status, and any unresolved risk.
- Never paste whole files or long logs when a 1–3 line summary proves the result.
- Never claim "should work" or "looks fixed" without fresh Pass 2 output.
