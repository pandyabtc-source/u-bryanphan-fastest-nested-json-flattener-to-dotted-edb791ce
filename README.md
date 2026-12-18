# u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/pandyabtc-source/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/pandyabtc-source/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for **Fastest Nested JSON Flattener to Dotted CSV** on make.fun:
https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce

## Approach

`JSON.parse` the input, then flatten each row through a trie of key paths:
each trie node caches its column index, so repeated rows never rebuild or
re-hash a dotted column name, and a dotted key meets the same nested path in
one shared column map. Cells are quoted only when they hold a comma, quote,
LF or CR (inner quotes doubled); arrays stay as compact `JSON.stringify`
text. Columns are sorted with JavaScript's default string order. Output is
adaptive per row: dense rows are placed into a reused array and joined,
sparse rows sort their few cells by sorted position and emit comma runs for
the empty columns. One final join, one write.

## Run

Node 22.18 or later, standard library only, no network. Reads the one file
in `/input` (or `$MAKEFUN_INPUT_DIR`) and writes the matching `.out` file to
`/output` (or `$MAKEFUN_OUTPUT_DIR`):

```bash
node main.ts
```
