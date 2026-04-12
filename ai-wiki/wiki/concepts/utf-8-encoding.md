---
title: "UTF-8 Encoding"
type: concept
tags: [UTF-8, encoding, bytes, Unicode, multilingual, tokenization]
updated: 2026-04-12
sources: 1
---

# UTF-8 Encoding

A variable-width character encoding that maps every Unicode character to a sequence of 1–4 bytes (each byte being a number 0–255). UTF-8 is the foundation of byte-level tokenization in LLMs.

## Why LLM Tokenizers Use UTF-8

- **Universal coverage:** encodes every character from every language and symbol set
- **ASCII compatibility:** English letters and common symbols use exactly 1 byte (inherited from ASCII) — efficient for the most common LLM training language
- **Fixed alphabet:** all input collapses to bytes 0–255, giving [[byte-pair-encoding]] a clean 256-token starting vocabulary regardless of language

## Bytes per Character by Script

| Script | Bytes per character | Example |
|--------|---------------------|---------|
| English (ASCII) | 1 | `'e'` → `[101]` |
| Most European scripts | 2 | `'é'` → `[195, 169]` |
| Hindi / Devanagari | 3 | `'आ'` → `[224, 164, 134]` |
| Emojis / rare Unicode | 4 | `'🍤'` → `[240, 159, 133, 164]` |

## Implications for Tokenization

The bytes-per-character difference is the root cause of tokenization inefficiency for non-ASCII scripts:

- An English tokenizer learns linguistic subwords from its first merge
- A Hindi tokenizer must spend its first ~30 merges just reconstructing full characters from 3-byte sequences before any linguistic patterns emerge

This is not a flaw in BPE — it is BPE correctly adapting to the byte structure of the training data. The fix is to include sufficient Hindi data in tokenizer training so those byte-to-character merges are learned.

## Mental Model

```
Text  →  UTF-8 encode  →  byte sequence (all values 0–255)
                                  ↓
                           BPE starts here
```

The tokenizer never sees characters directly — it sees bytes. A "character" like `'आ'` is three separate integers to BPE until a merge combines them.

## See Also

- [[byte-pair-encoding]] — the algorithm that builds on UTF-8 bytes
- [[tokenization]] — broader context

## Sources

- [[hindi-bpe-tokenizer]] (Medium, Nov 2025)
