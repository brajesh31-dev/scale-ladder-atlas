# Decimal and geometry model

The 25 selectable units have exponent values −30, −27, −24, −21, −18, −15, −12, −9, −6, −3, −2, −1, 0, 1, 2, 3, 6, 9, 12, 15, 18, 21, 24, 27 and 30. Every symbol has a case-sensitive unique entry. Base metre has an empty prefix and still renders as m; millimetre renders mm.

The input accepts a canonical decimal syntax with one to six integer digits and optional one to six fractional digits. Zero is accepted; leading zeroes on a nonzero integer, signed or exponent notation, whitespace and partial decimals are rejected. The exact decimal output uses an integer coefficient and the net shift. No Number conversion is performed for the coefficient. Output may exceed normal field width and wraps naturally without clipping. Independent evidence uses long division with BigInt rational numbers, not the rendering algorithm.

The exponent ruler uses x=30+10(e+30) in a 660-wide SVG viewBox. At e=−30, x=30; at e=0, x=330; at e=30, x=630. Tick marks every 3 exponents and source/target positions at every selectable exponent, including intermediate −2,−1,+1,+2. The scale is logarithmic in the length unit and linear in exponent. The markers do not measure an object.

Applied and draft state are separate immutable snapshots. Commit validates and compares the full input state; history only records distinct applied states, bounded to 32. Undo discards the active draft and restores the previous applied input. Reset clears all history. No data survives a reload.
