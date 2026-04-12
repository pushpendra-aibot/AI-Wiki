---
title: "Tokenization"
type: concept
tags: [tokenization, LLM, preprocessing, subword, NLP, BPE]
updated: 2026-04-12
sources: 1
---

# Tokenization

The process of converting raw text into a sequence of integer IDs (tokens) that a language model can process. LLMs cannot work with raw text directly — they operate entirely in token space.

## Why Tokenization Exists

LLMs need numbers, not strings. Naive approaches fail:

| Approach | Problem |
|----------|---------|
| Whole-word IDs | Vocabulary explosion; can't handle unseen words |
| Character-level | Sequences become very long; no compression |
| Byte-level (raw) | Handles everything but very long sequences |
| **Subword (BPE etc.)** | Balances vocabulary size, sequence length, and coverage |

Subword tokenization — especially [[byte-pair-encoding]] — is the dominant approach in modern LLMs.

## The Pipeline

```
"running fast"
    ↓  UTF-8 encode
[114, 117, 110, 110, 105, 110, 103, 32, 102, 97, 115, 116]   ← bytes (0–255)
    ↓  BPE merges applied
[396, 502, 89]   ← token IDs the LLM sees
```

Everything starts at the byte level — not characters, bytes. This is why the tokenizer handles any language or emoji without language-specific rules. See [[utf-8-encoding]] for why bytes are the right primitive.

## How BPE Training Works

[[byte-pair-encoding]] training is a simple iterative loop:

1. **Count** every consecutive pair of tokens in the sequence
2. **Merge** the most frequent pair into a new token ID (IDs start at 256; bytes occupy 0–255)
3. **Record** the merge: `(id_a, id_b) → new_id`
4. Repeat until target vocabulary size is reached

Each merge: +1 vocabulary entry, sequence length decreases by the pair's frequency. The core trade-off is **vocabulary size for sequence length** — you're compressing the text.

Training produces two artefacts:
- **`merges`** — ordered table of `(pair → new_id)`, applied during encoding
- **`vocab`** — maps every token ID back to its byte sequence, used during decoding

## Encoding New Text

Apply the learned merges **in training order** to the UTF-8 bytes of the input. Order matters: early merges create tokens that later merges can combine further.

## Decoding

Reverse the process: look up each token ID in vocab → concatenate byte sequences → UTF-8 decode.

## The Tokenizer is Separate from the LLM

The tokenizer trains on its own dataset, independently of the LLM. Its `merges.json` and `vocab.json` are fixed artefacts. The LLM never sees raw text — only token IDs.

The language mix in the tokenizer's training data directly determines token efficiency per language. A tokenizer trained only on English will use **3× more tokens for Hindi** than a Hindi-trained one — eating directly into the model's effective context window.

## Vocabulary Size Trade-off

| Use case | Typical vocab size |
|----------|--------------------|
| Single language | 5K–10K |
| Bilingual | 20K+ |
| Modern production LLMs | 32K–100K |
| GPT-2 / GPT-3 | 50,257 |

Larger vocabulary → shorter sequences (better inference compute) but larger embedding layer (more parameters, more memory).

## Common Algorithms

| Algorithm | Used by |
|-----------|---------|
| [[byte-pair-encoding]] (BPE) | GPT-2, GPT-3, GPT-4, LLaMA, many others |
| WordPiece | BERT |
| SentencePiece | T5, many multilingual models |
| Unigram | Some SentencePiece models |

## When Tokenization Becomes a Problem

- **New domain** (code, medical, new language): tokens-per-character rises → effective context shrinks → performance drops
- **Multilingual models**: underprepresented languages get fragmented tokens, consuming more context
- **Novel words / proper nouns**: decomposed into subword pieces; model reconstructs meaning from parts

To diagnose: measure tokens-per-character on new domain text. If significantly higher than on training data, the tokenizer never learned those patterns.

## See Also

- [[byte-pair-encoding]] — full BPE algorithm mechanics
- [[utf-8-encoding]] — the byte-level foundation BPE builds on

## Sources

- [[hindi-bpe-tokenizer]] (Medium, Nov 2025)
