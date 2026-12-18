# curvelq

Which method recovers the euro area yield curve best, and where does each one break? A yield curve is known only at a few maturities, but banks need a rate for any maturity to price bonds and swaps. This project builds the curve with three methods, hides part of the data and measures how well each method recovers it.

## Data

The ECB Data Portal, dataset YC: spot rates for AAA euro area government bonds at 11 maturities from 3 months to 30 years, daily from 2015 to 2025. 2806 days, no missing values, checked for daily jumps above 50 bp.

## What I did

- Built the curve three ways: linear interpolation, a natural cubic spline, and Nelson-Siegel fitted with a grid search over lambda and a linear regression for the betas.
- A holdout test, because fitting and testing on the same points says nothing: the 2Y, 7Y and 15Y rates are hidden, every curve is built from the other 8 maturities and the error is measured where the curve had no data.
- Priced a 3% coupon bond from every curve on every day, and the rate risk on the last curve: DV01, a +100 bp parallel shift and a steepening of the long end.

## Result

- The cubic spline recovers hidden maturities with an RMSE of 0.88 bp, against 3.65 bp for Nelson-Siegel and 4.94 bp for linear interpolation.
- Nelson-Siegel works in calm years (0.65 bp in 2018) but breaks from mid-2022, when rates rise fast and the curve inverts: above 5 bp until 2025, 11.3 bp at worst.
- The choice of method moves the price of a 30-year bond by 0.59 points on average, 5,900 euro per million of nominal.

## Limits

The ECB data is already a smooth model curve, not raw bond prices, which favours a smooth method like the spline; on noisy market prices the ranking could differ. Only maturities inside the range are hidden, so extrapolation beyond 30 years is not tested.
