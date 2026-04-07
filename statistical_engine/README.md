# Statistical Engineering & Monte Carlo Simulation

## Project Overview

This project implements a statistical engine from scratch using pure Python standard libraries.
It calculates measures of central tendency, dispersion, detects outliers, and demonstrates
the Law of Large Numbers using Monte Carlo simulation.

---

## Mathematical Logic

### Mean

mean = sum(x) / n

### Median

Odd length:
middle value after sorting

Even length:
average of two middle values

### Variance

Population variance:
σ² = Σ(x - μ)² / n

Sample variance (Bessel correction):
s² = Σ(x - x̄)² / (n - 1)

### Standard Deviation

√variance

---

## Law of Large Numbers

As sample size increases, simulated probability approaches theoretical probability (0.045).

Small datasets may produce misleading results due to randomness.

---

## Setup Instructions

clone repo:

git clone <repo-link>

run program:

python main.py

---

## Run Tests

python -m unittest discover tests

---

## Acceptance Criteria Checklist

[x] Handles empty list  
[x] Handles mixed data types  
[x] Correct mean calculation  
[x] Correct median for even and odd lists  
[x] Correct sample variance  
[x] Correct population variance  
[x] Multimodal mode support  
[x] Outlier detection using z-score  
[x] Monte Carlo simulation demonstrates LLN  
[x] unittest suite passes
