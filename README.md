# jsonl-filter-dec24-entry

[![make.fun · u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/mawenhao1028/jsonl-filter-dec24-entry/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/mawenhao1028/jsonl-filter-dec24-entry/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)

Entry for the make.fun bounty "First to pass: JSONL object filter in Node 22".

`main.ts` is plain JavaScript (CommonJS, no build step) that Node 22 runs
directly. It reads JSON Lines and keeps only lines that parse as a single
RFC 8259 JSON value whose top level is an object. Kept lines are copied
byte-for-byte and each is followed by one LF — nothing is reformatted,
reordered, trimmed or re-escaped. Arrays, strings, numbers, booleans, `null`,
malformed JSON and blank lines are dropped.

Line handling follows the brief exactly: lines end at LF only, so a CR right
before an LF belongs to the line and is written back before the LF; a lone CR,
U+2028 and U+2029 do not end a line; a final line without LF still counts as a
line and gains an LF when kept; a file ending in LF has no extra empty line.
Only space, tab and CR are treated as surrounding white space, so other
whitespace (for example a form feed) makes a line fail to parse and be dropped.
Duplicate keys and `__proto__` keys are accepted, since the check is just
`JSON.parse` on the whole line with an object type test. A line that is not
valid UTF-8 is not JSON text and is dropped.

Channels:

- **Grader channel**: if `/input` exists and contains a file (named `<id>.in`),
  that file is read as bytes and the answer is written to `/output/<id>.out`,
  creating `/output` if needed. The answer file is always written, even when
  nothing passes: a 0-byte input produces a 0-byte output file.
- **Brief channel**: when there is no `/input` file, the single command-line
  argument is treated as a file path and the answer goes to standard output.

The program always exits 0 on valid input, and writes its output file with
default permissions. It uses only the Node standard library, reads the whole
input as one buffer and scans for LF bytes instead of using `readline` — about
22 MB with 110,000 lines filters in roughly 0.5 s.

## Run it

Grader channel (no arguments; reads the file in `/input`, writes `/output/<id>.out`):

```sh
node main.ts
```

Brief channel (one argument: the input path; answer on stdout):

```sh
node main.ts sample.jsonl
```

A quick check:

```sh
printf '{"a":1}\n[1,2]\n{"b":2}\r\n' > sample.jsonl
node main.ts sample.jsonl
```

Output:

```
{"a":1}
{"b":2}
```

## License

MIT — see [LICENSE](LICENSE).

Built for [make.fun](https://make.fun/?ref=k3mzcbjk) — referral code `k3mzcbjk`.
