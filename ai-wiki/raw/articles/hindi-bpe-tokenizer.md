---
title: "Building LLM Tokenizer from Scratch: Understanding Byte Pair Encoding | by Shashank Sane | Medium"
source: "https://medium.com/@saneshashank/building-llm-tokenizer-from-scratch-understanding-byte-pair-encoding-d2b1af64a1dd"
domain: "medium.com"
clipped: "2026-04-12"
tags: [tokenization, Byte Pair Encoding, language models]
---

# Building LLM Tokenizer from Scratch: Understanding Byte Pair Encoding | by Shashank Sane | Medium

> **Wiki Note:** The article details the creation of a tokenizer for language models using Byte Pair Encoding (BPE), specifically trained on Hindi, emphasizing the importance of byte representation for multilingual text processing.
> **Connects to:** This links to AI topics such as natural language processing, tokenization methods, multilingual models, and machine learning efficiency in handling diverse text data.
> **Action:** Update: tokenization.md, language-models.md | Create: byte-pair-encoding.md, hindi-tokenizer.md

---

Member-only story

Building LLM Tokenizer from Scratch: Understanding Byte Pair Encoding
Shashank Sane
Follow
12 min read
·
Nov 16, 2025

4

Hindi Language BPE Tokenizer for LLM from scratch

Press enter or click to view image in full size
Introduction

You type “running” into ChatGPT. Before the model sees your word, it gets split into tokens — maybe ["run", "ning"] or ["runn", "ing"]. Why the split? Why not keep it whole?

Here’s the problem: Language models can’t work with raw text. They need numbers. You could assign each unique word an ID — “running” gets 42, “jumped” gets 1337.

Language models can’t work with raw text. They need numbers.

But think about what this means for the model architecture. Every word needs its own embedding vector. A 100,000-word vocabulary means your embedding layer alone has millions of parameters.

A 100,000-word vocabulary means your embedding layer alone has millions of parameters

And that’s just English. Add Hindi, code, typos, emojis — suddenly you’re at millions of words. The model’s first layer becomes massive, training slows down, and you still can’t handle words you’ve never seen before. Type “ChatGPT” in 2020 and the model has no token for it.

Byte Pair Encoding (BPE) solves this differently. Instead of memorizing every word, it learns which character combinations appear frequently and merges them. Common patterns like “ing” or “the” become single tokens. Rare words break into pieces. You get compression without the parameter explosion, and you can represent any text — even words that didn’t exist when you trained.

We’re going to build one. A real tokenizer trained on Hindi Wikipedia that compresses text 6x. You’ll see exactly why tokenization matters for multilingual models, and why Hindi needs 3 bytes per character while English needs one.

The Foundation: Why Bytes, Not Characters

Before we merge anything, we need to understand what we’re working with.

A byte is a unit of computer memory that can store exactly 8 bits (binary digits: 0s and 1s).

With 8 bits, you can represent 2⁸ = 256 different values. These values range from 0 to 255.

For example computers don’t store the letter ‘e’ — they store the number 101. That’s UTF-8 encoding: a system that maps every character to one or more bytes (numbers from 0–255).

UTF-8 is a system that maps characters to numbers (bytes).

So when you encoded your text using UTF-8 with tokens = list(text.encode(“utf-8”)), you got a sequence of bytes. Each byte is just a number between 0 and 255 - that's all a byte can hold!

That’s why when you look at your tokens list, every number in it is between 0 and 255. You can verify this by checking max(tokens) and min(tokens).

For simple English letters like ‘a’ or ‘e’, UTF-8 uses just 1 byte (inherited from ASCII, an older standard). But for characters from other languages, special symbols, or emojis, UTF-8 uses 2, 3, or even 4 bytes.

Some characters (like emojis and special Unicode characters) require multiple bytes to represent. For example, an emoji might need 4 bytes.

But here’s the key: each of those bytes is still a number between 0–255. So a single emoji character might be represented as a sequence like [240, 159, 133, 164] - that's 4 separate bytes, each in the 0-255 range.

Some characters require multiple bytes to represent, but each of those bytes is still a number between 0–255

When you did list(text.encode("utf-8")), you broke the text down into individual bytes. So even though some characters need multiple bytes, each individual element in your tokens list is still just one byte (a number from 0-255).

Why UTF-8 specifically? It’s become the standard because:

It’s backwards compatible with ASCII (English text is efficient)
It can represent every character from every language
It’s widely supported everywhere on the internet

English is simple. The letter ‘e’ is one byte: 101. A space is one byte: 32. This efficiency comes from UTF-8’s backwards compatibility with ASCII.

Hindi is different. The character ‘आ’ requires three bytes: [224, 164, 134]. The combining vowel sign 'ा' also needs three bytes. This matters because when you train a tokenizer on Hindi text, you're not merging characters—you're merging these byte sequences.

Let’s see this in code:

text = "आर्टिफिशियल"
bytes_list = list(text.encode("utf-8"))
print(f"Characters: {len(text)}")  # 10 characters
print(f"Bytes: {len(bytes_list)}")  # 30 bytes

Output: 33

Characters: 11
Bytes: 33

Mental Model: Text → UTF-8 bytes → tokens. The tokenizer works at the byte level, not the character level.

This is why BPE can handle any language without knowing anything about that language’s grammar or structure.

Text → UTF-8 bytes → tokens

The Algorithm: Count, Merge, Repeat

BPE has one core loop: find the most frequent pair of bytes, merge them into a new token, repeat.

Start with your text as a list of bytes. Scan through and count every consecutive pair:

def get_stats(ids):
    counts = {}
    for pair in zip(ids, ids[1:]):
        counts[pair] = counts.get(pair, 0) + 1
    return counts

The zip(ids, ids[1:]) trick gives you all consecutive pairs.

If your bytes are [101, 32, 101] (which is "e e"), you get pairs [(101, 32), (32, 101)].

Find the most common pair. Let’s say (101, 32) appears 20 times—that's 'e' followed by a space, appearing in words like "the ", "have ", "are ".

Now merge it. Replace every occurrence of that pair with a new token ID. Since UTF-8 uses 0–255, your new tokens start at 256

def merge(ids, pair, new_id):
    new_ids = []
    i = 0
    while i < len(ids):
        if i < len(ids) - 1 and ids[i] == pair[0] and ids[i+1] == pair[1]:
            new_ids.append(new_id)
            i += 2  # Skip both elements
        else:
            new_ids.append(ids[i])
            i += 1
    return new_ids

You’ve just reduced your sequence length by 20 tokens. That’s compression.

Mental Model: Each merge creates one new entry in your vocabulary and reduces your text length by however many times that pair appeared. You’re trading vocabulary size for sequence length.

You’re trading vocabulary size for sequence length.

The Training Loop: When to Stop

You could keep merging forever. Each iteration creates a new token and compresses your text a bit more. But you need a stopping condition.

Two common approaches:

Target vocabulary size: Stop at 5,000 tokens, or 10,000, or 50,000
Target compression ratio: Stop when you’ve compressed 3x or 5x

In practice, vocabulary size gives you more control. You know exactly how large your embedding layer will be.

Compression ratio is useful for monitoring — it tells you how efficiently you’re encoding your specific dataset.

Here’s the complete training loop using vocabulary size:

def get_stats(ids):
    counts = {}
    for pair in zip(ids, ids[1:]):
        counts[pair] = counts.get(pair, 0) + 1
    return counts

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

def train(text, target_vocab_size=5000):
    text = '_' + text.replace(' ', '_')
    tokens = list(text.encode("utf-8"))
    merges = {}
    
    for i in range(1, target_vocab_size - 256):
        stats = get_stats(tokens)
        pair = max(stats, key=stats.get)
        new_id = 256 + i
        merges[pair] = new_id
        tokens = merge(tokens, pair, new_id)
    
    # Build vocabulary
    vocab = {idx: bytes([idx]) for idx in range(256)}
    for pair, idx in merges.items():
        vocab[idx] = vocab[pair[0]] + vocab[pair[1]]
    
    return merges, vocab

Notice the '_' + text.replace(' ', '_') preprocessing. We're replacing spaces with underscores so the tokenizer can learn word boundaries as explicit tokens. Without this, "स" (at the start of a word) and "स" (in the middle) would be treated identically.

Mental Model: Training builds a merge table — a dictionary mapping byte pairs to new token IDs. This table is your tokenizer. Encoding new text means applying these merges in order. Decoding means reversing them.

Also, please note that we need two outputs from the training merges and vocab. Merges gives us lookup table for merging byte pairs, while vocab gives us the final integer representation of the subword.

The merges and vocab can be saved as JSON to be used with decoder and encoder (see below) methods later, below is the code to serialize and store them.

import base64
import json

# Convert vocab: bytes values to base64 strings
vocab_serializable = {
    idx: base64.b64encode(byte_seq).decode('utf-8') 
    for idx, byte_seq in vocab.items()
}

# Convert merges: tuple keys to strings
merges_serializable = {
    f"{k[0]},{k[1]}": v 
    for k, v in merges.items()
}

# Save to JSON files
with open('vocab.json', 'w', encoding='utf-8') as f:
    json.dump(vocab_serializable, f, ensure_ascii=False, indent=2)

with open('merges.json', 'w', encoding='utf-8') as f:
    json.dump(merges_serializable, f, ensure_ascii=False, indent=2)

print("Tokenizer saved to vocab.json and merges.json")
Why Hindi Needs Different Treatment

Train a BPE tokenizer on English Wikipedia and you’ll see merges like ("t", "h") → "th" and ("i", "n", "g") → "ing". Common subwords emerge naturally.

Train on Hindi and something different happens. Your first merge isn’t a meaningful character — it’s (224, 164), two bytes that form part of the Devanagari encoding. The second merge is (95, 224, 164), which is underscore plus those bytes, representing a word boundary before a Hindi character.

Look at the top merges after training on 100,000 characters of Hindi Wikipedia:

Token 257: (224, 164) → ''  # Partial character
Token 258: (224, 165) → ''  # Another partial
Token 259: (95, 257) → '_'  # Word boundary marker
Token 260: (257, 190) → 'ा'  # Now we get full characters
Token 261: (258, 141) → '्'  # Virama (halant)

The tokenizer first learns to reconstruct full Hindi characters from their 3-byte UTF-8 sequences. Only then does it start learning common character combinations like “का” or “ने”.

This is why a tokenizer trained only on English performs poorly on Hindi. It never learned these byte-to-character reconstructions. Hindi text stays fragmented at the byte level, using 3x more tokens than necessary.

Mental Model: BPE adapts to your training data’s structure. For English (1 byte per character), it learns subwords immediately. For Hindi (3 bytes per character), it first learns characters, then subwords. The algorithm is the same; the learned patterns differ.

BPE adapts to your training data’s structure

Downloading Hindi dataset using hf datasets library

We leverage the Hugging Face datasets library, a powerful tool for efficiently loading and managing various datasets. Specifically, we’ll download the Wikipedia Hindi dataset, configured to the ‘20231101.hi’ version. This ensures we acquire a consistent and recent snapshot of Hindi articles from Wikipedia, providing a diverse and extensive text source crucial for training robust natural language processing models, such as custom tokenizers.

Following is the complete training loop

# import hindi corpus dataset
from tqdm  import tqdm
from datasets import load_dataset

# Try loading Wikipedia Hindi dataset
dataset = load_dataset('wikimedia/wikipedia', '20231101.hi')
# we will select 1000 documents
texts = dataset['train']['text'][:1000]
combined_text = '\n'.join(texts)
print(f"Total characters: {len(combined_text)}")

# Use only first 500K characters
smaller_text = combined_text[:100000]
merges, vocab = train(smaller_text)

Look at the first 10 merges with decoded patterns

### Look at the first 10 merges with decoded patterns
for i, (pair, idx) in enumerate(list(merges.items())[:30]):
    decoded_pattern = vocab[idx].decode('utf-8', errors='ignore')
    print(f"Token {idx}: {pair} -> '{decoded_pattern}'")

Output: 1,056

Token 257: (224, 164) -> ''
Token 258: (224, 165) -> ''
Token 259: (95, 257) -> '_'
Token 260: (257, 190) -> 'ा'
Token 261: (258, 141) -> '्'
Token 262: (261, 257) -> '्'
Token 263: (260, 257) -> 'ा'
Token 264: (258, 135) -> 'े'
Token 265: (257, 191) -> 'ि'
Token 266: (258, 128) -> 'ी'
Token 267: (265, 257) -> 'ि'
Token 268: (257, 176) -> 'र'
Token 269: (259, 149) -> '_क'
Token 270: (257, 130) -> 'ं'
Token 271: (264, 259) -> 'े_'
Token 272: (266, 259) -> 'ी_'
Token 273: (257, 168) -> 'न'
Token 274: (257, 164) -> 'त'
Token 275: (258, 139) -> 'ो'
Token 276: (260, 259) -> 'ा_'
Token 277: (257, 149) -> 'क'
Token 278: (270, 259) -> 'ं_'
Token 279: (262, 176) -> '्र'
Token 280: (257, 184) -> 'स'
Token 281: (258, 136) -> 'ै'
Token 282: (263, 176) -> 'ार'
Token 283: (258, 129) -> 'ु'
Token 284: (95, 95) -> '__'
Token 285: (259, 184) -> '_स'
Token 286: (257, 174) -> 'म'
Using Your Tokenizer: Encode and Decode

Training gives you a merge table and vocabulary (note the merges and vocab JSON in output). Now you need two functions: encode (text → tokens) and decode (tokens → text).

Encoding applies your learned merges in order:

def encode(text):
    text = '_' + text.replace(' ', '_')
    tokens = list(text.encode("utf-8"))
    
    if len(tokens) < 2:
        return tokens
    
    for pair, idx in merges.items():
        tokens = merge(tokens, pair, idx)
    
    return tokens

Start with UTF-8 bytes, then apply each merge. The order matters — early merges create tokens that later merges combine.

Decoding reverses the process using your vocabulary:

def decode(ids):
    bytes_list = b"".join([vocab[id] for id in ids])
    text = bytes_list.decode("utf-8")
    text = text.replace('_', ' ').strip()
    return text

Trivia: please note b"" before join, this ensures that you are getting a byte list (not a character list even if it looks like one).

Each token ID maps to a byte sequence. Concatenate them, decode from UTF-8, and restore spaces.

Test it:

# Test 1: Encoding and decoding
test_text = "आर्टिफिशियल इंटेलिजेंस भारत में"
encoded = encode(test_text)
decoded = decode(encoded)
print("Test 1: Encode/Decode")
print(f"Original: {test_text}")
print(f"Encoded: {encoded}")
print(f"Decoded: {decoded}")
print(f"Match: {decoded == test_text}\n")

# Test 2: Compression ratio
original_bytes = len(test_text.encode('utf-8'))
print("Test 2: Compression")
print(f"Original bytes: {original_bytes}")
print(f"Encoded tokens: {len(encoded)}")
print(f"Compression ratio: {original_bytes / len(encoded):.2f}\n")

# Test 3: Vocab size
print("Test 3: Vocabulary")
print(f"Vocab size: {len(vocab)}")
print(f"Number of merges: {len(merges)}")

Output: 222

Test 1: Encode/Decode
Original: आर्टिफिशियल इंटेलिजेंस भारत में
Encoded: [396, 1346, 267, 171, 492, 309, 297, 4792, 811, 824, 596, 280, 398, 472]
Decoded: आर्टिफिशियल इंटेलिजेंस भारत में
Match: True

Test 2: Compression
Original bytes: 87
Encoded tokens: 14
Compression ratio: 6.21

Test 3: Vocabulary
Vocab size: 5000
Number of merges: 4744

Mental Model: Your vocabulary maps token IDs to byte sequences. Encoding finds patterns and replaces them. Decoding looks up each token and reconstructs the bytes.

vocabulary maps token IDs to byte sequences.

Making Decisions: Vocabulary Size and Training Data

You’ve built the algorithm. Now the practical questions:

How large should your vocabulary be?

Larger vocabularies compress better but cost more parameters. GPT-2 used 50,257 tokens. GPT-3 bumped it to 50,257.

Modern models often use 32,000–100,000.

For a single language, 5,000–10,000 works. For multilingual models, you need more — each language needs its byte-to-character merges plus common subwords. A Hindi-English tokenizer might need 20,000+ to represent both languages efficiently.

How much training data?

We trained on 100,000 characters of Hindi Wikipedia and got 6x compression. More data would reveal more patterns — common phrases, technical terms, proper nouns. But diminishing returns kick in. The first 10,000 merges capture the most frequent patterns. Beyond that, you’re optimizing for rare words.

When should you retrain?

If your model sees a new domain — code, medical text, a new language — and performance drops, check your tokenization efficiency. Run your text through the tokenizer and measure tokens per character. If it’s significantly worse than your training data, consider retraining with examples from the new domain.

Mental Model: Tokenization is compression. If your tokenizer compresses new text poorly, it’s because that text has patterns it never learned. Either retrain or accept the inefficiency.

If your tokenizer compresses new text poorly, it’s because that text has patterns it never learned

Try It Yourself

The complete implementation is available on GitHub with a step-by-step notebook: Hindi BPE Tokenizer

Want to see it in action? Test the trained tokenizer on your own Hindi text: Live Demo on Hugging Face

Recap of Important Points
The compression ratio achieved can be calculated from the token counts. If the original text contained 24,000 bytes, which after 20 merges reduced to 19,000 tokens. The compression ratio of approximately 1.27 comes from dividing these two values.
This process represents the training of the tokenizer. The tokenizer is a completely separate object from the large language model itself — this entire discussion concerns only tokenizer training, not the LLM. The tokenizer undergoes its own preprocessing stage, typically separate from the LLM.

The tokenizer is a completely separate object from the large language model.

The key point is that tokenizer training is a completely separate stage with its own training set. The training sets for the tokenizer and the large language model may differ intentionally. For example, tokenizer training should account for performance across many different languages, not just English, as well as code versus natural language. Different mixtures of languages and varying amounts of code in the tokenizer training set determine how many merges occur for each type of content, which affects the density of representation in the token space.

tokenizer training is a completely separate stage with its own training set

For Example, intuitively, including substantial Japanese data in the tokenizer training set results in more Japanese token merges, producing shorter token sequences for Japanese text. This benefits the large language model, which operates with finite context length in token space.
Further Reading
Neural Machine Translation of Rare Words with Subword Units — The original BPE paper by Sennrich et al.
Language Models are Unsupervised Multitask Learners — GPT-2 paper, which popularized BPE for language models
SentencePiece — Google’s production tokenizer library
Hugging Face Tokenizers — Fast tokenizer implementations with BPE support
Andrej Karapathy: https://www.youtube.com/watch?v=zduSFxRajkE

You now understand tokenization from the ground up.

You’ve seen why it matters for multilingual models, built one yourself, and know when to retrain. If this helped clarify how LLMs process text, hit that clap button 👏.
