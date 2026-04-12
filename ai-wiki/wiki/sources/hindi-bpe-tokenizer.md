---
title: "Building LLM Tokenizer from Scratch: Understanding Byte Pair Encoding"
type: source
tags: [tokenization, BPE, byte-pair-encoding, Hindi, multilingual, LLM, UTF-8]
updated: 2026-04-12
sources: 1
---

# Building LLM Tokenizer from Scratch: Understanding Byte Pair Encoding

**Original:** https://medium.com/@saneshashank/building-llm-tokenizer-from-scratch-understanding-byte-pair-encoding-d2b1af64a1dd
**Author:** Shashank Sane
**Published:** Nov 16, 2025
**Clipped:** 2026-04-12

## Core Argument

BPE solves the vocabulary explosion problem in LLMs by learning to merge frequent byte pairs rather than memorising whole words. The result is a compression scheme: common subwords become single tokens, rare words break into pieces, and any text (including unseen words) can be represented.

## Algorithm Mechanics (Primary Lens)

### Step 0: Start at the byte level

Text is first encoded to UTF-8 bytes. Each byte is a number 0–255 — the alphabet BPE starts with (256 initial tokens). Operating at byte level means the tokenizer can handle any language without language-specific rules.

### Step 1: Count pairs

Scan the token sequence and count every consecutive pair:

```python
def get_stats(ids):
    counts = {}
    for pair in zip(ids, ids[1:]):
        counts[pair] = counts.get(pair, 0) + 1
    return counts
```

### Step 2: Merge the top pair

Replace every occurrence of the most frequent pair with a new token ID (starting at 256):

```python
def merge(ids, pair, new_id):
    new_ids = []
    i = 0
    while i < len(ids):
        if i < len(ids) - 1 and ids[i] == pair[0] and ids[i+1] == pair[1]:
            new_ids.append(new_id)
            i += 2
        else:
            new_ids.append(ids[i])
            i += 1
    return new_ids
```

Each merge: +1 vocabulary entry, −N tokens from the sequence (where N = pair frequency). This is the compression trade-off: **vocabulary size for sequence length**.

### Step 3: Repeat until stopping condition

Two options:
- **Target vocab size** (preferred) — gives precise control over embedding layer size
- **Target compression ratio** — useful for monitoring but less predictable

### Outputs: two data structures

Training produces exactly two artefacts:
- **`merges`**: `dict[tuple[int,int] → int]` — the merge table, applied in order during encoding
- **`vocab`**: `dict[int → bytes]` — maps token IDs to byte sequences, used during decoding

Both are serialisable to JSON (tuples → strings, bytes → base64).

## Encode / Decode

**Encode:** preprocess text (replace spaces with `_` for word-boundary tokens), convert to UTF-8 bytes, apply all merges in training order.

**Decode:** look up each token ID in vocab → concatenate byte sequences → UTF-8 decode → restore spaces.

The order of merges during encoding matters: early merges create tokens that later merges combine.

## Hindi as a Stress Test of the Algorithm

Hindi (Devanagari) uses 3 UTF-8 bytes per character vs. 1 for English ASCII. This means BPE must first learn to reconstruct full characters from byte fragments before it can learn subwords — an extra bootstrapping phase not needed for English. The first ~30 merges on Hindi Wikipedia are byte-to-character reconstructions; only then do linguistic subwords emerge (e.g. `'का'`, `'ने'`). This demonstrates that **BPE adapts to training data structure** — the algorithm is the same, the learned patterns differ.

Observed result: 5,000-token vocabulary trained on 100K characters of Hindi Wikipedia → **6.21× compression ratio** on Hindi text.

## Practical Decisions

| Decision | Guidance |
|----------|----------|
| Vocab size | 5K–10K for single language; 20K+ for multilingual; 32K–100K for modern production models |
| Training data size | 100K chars viable; diminishing returns beyond the first 10K merges |
| When to retrain | Measure tokens-per-character on new domain; if significantly worse than training data, retrain |

## Key Insight: Tokenizer is Separate from LLM

The tokenizer trains on its own dataset (independent of the LLM's training data), has its own preprocessing stage, and produces fixed artefacts (`merges`, `vocab`) that are then used by the LLM. Language mix in tokenizer training data directly determines token density per language in the model's context window.

## Related Pages

- [[byte-pair-encoding]] — full algorithm concept page
- [[tokenization]] — broader tokenization concept
- [[utf-8-encoding]] — byte-level foundation

## Sources

- [[hindi-bpe-tokenizer]] (Medium, Nov 2025)
