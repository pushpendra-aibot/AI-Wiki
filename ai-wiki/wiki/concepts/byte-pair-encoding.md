---
title: "Byte Pair Encoding (BPE)"
type: concept
tags: [BPE, tokenization, LLM, compression, subword, algorithm]
updated: 2026-04-12
sources: 1
---

# Byte Pair Encoding (BPE)

The dominant tokenization algorithm for modern LLMs. BPE solves the vocabulary explosion problem by learning to merge frequent byte pairs iteratively — compressing text without needing a fixed word list.

## The Core Insight

Rather than memorising every word, BPE learns which character (byte) combinations appear frequently and merges them. The result:

- Common subwords (e.g. `"ing"`, `"the"`) → single tokens
- Rare or novel words → broken into known subword pieces
- Any text, including words that didn't exist at training time → representable

This trades **vocabulary size for sequence length**: each merge adds one entry to the vocabulary but shortens the token sequence by however many times that pair appeared.

## Algorithm (Step by Step)

### Prerequisites

Text is first encoded as UTF-8 bytes. Each byte (0–255) is an initial token — giving a base vocabulary of 256 tokens. All merges produce IDs ≥ 256.

### The Core Loop

```
repeat until stopping condition:
  1. count all consecutive token pairs in the current sequence
  2. find the most frequent pair
  3. replace every occurrence with a new token ID
  4. record the merge: (pair) → new_id
```

### Stopping Conditions

| Method | When to use |
|--------|-------------|
| **Target vocab size** | Preferred — gives exact control over embedding layer size |
| **Target compression ratio** | Useful for monitoring; less predictable for architecture planning |

### Training Outputs

Two data structures are produced:

- **`merges`**: `{(id_a, id_b): new_id}` — the ordered merge table. Must be applied in training order during encoding.
- **`vocab`**: `{id: bytes}` — maps every token ID to its byte sequence. Used for decoding.

Both are serialisable: tuple keys → comma-separated strings; bytes values → base64.

## Encode and Decode

**Encoding:**
1. Preprocess: replace spaces with `_` (makes word boundaries explicit tokens)
2. Convert to UTF-8 bytes → initial token sequence
3. Apply every merge from the merge table in order

**Decoding:**
1. For each token ID, look up its byte sequence in vocab
2. Concatenate all byte sequences → UTF-8 decode → restore spaces (`_` → ` `)

Order of merges during encoding is critical — early merges produce tokens that later merges combine further.

## Vocabulary Size Guidelines

| Use case | Typical vocab size |
|----------|--------------------|
| Single language | 5K–10K |
| Bilingual | 20K+ |
| Modern production LLMs | 32K–100K |
| GPT-2 / GPT-3 | 50,257 |

Larger vocabularies compress better (shorter sequences, less compute per inference) but cost more parameters in the embedding layer.

## How BPE Adapts to Training Data

BPE makes no language-specific assumptions — it learns whatever structure the training data exhibits.

- **English (1 byte/char):** first merges are immediately linguistic subwords (`"th"`, `"ing"`)
- **Hindi / Devanagari (3 bytes/char):** first ~30 merges reconstruct full characters from byte fragments; linguistic subwords emerge only after that bootstrapping phase

This means a tokenizer trained only on English will fragment Hindi text at the byte level, consuming 3× more tokens than a Hindi-trained tokenizer. Language mix in tokenizer training data directly determines token efficiency per language.

## When to Retrain a Tokenizer

Measure tokens-per-character on new domain text. If significantly higher than on training data, the tokenizer never learned that domain's patterns. Options: retrain with domain examples, or accept the inefficiency.

## Key Distinction: Tokenizer vs. LLM

The tokenizer is a **separate object** from the LLM:
- Trained on its own dataset (may differ from LLM training data)
- Produces fixed artefacts (`merges.json`, `vocab.json`)
- The LLM operates in token space; everything upstream is tokenizer's responsibility

## See Also

- [[tokenization]] — broader context on why tokenization exists
- [[utf-8-encoding]] — the byte-level foundation BPE builds on
- [[hindi-bpe-tokenizer]] — source article with full implementation

## Sources

- [[hindi-bpe-tokenizer]] (Medium, Nov 2025)
