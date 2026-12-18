# lod-qaoa

Winner of the first track, Quantum Optimization, at IBM Qiskit Fall Fest 2026. A game has to pick a level of detail (LOD) for every object in a 3D scene without going over a triangle budget per frame. We wrote that choice as a QUBO, solved it with QAOA in Qiskit and compared it honestly with exact dynamic programming, a greedy baseline and random sampling.

## Problem

Five 3D models, three levels of detail each, one triangle budget per camera frame: a small knapsack problem with one choice per model. It is easy to solve exactly, which is the point: every quantum result can be checked against the true optimum, and the scenes are built so that the greedy heuristic falls into a trap.

## What I did

We were a team of five; I made the most commits.

- Turned the QUBO into an Ising Hamiltonian without building the 2^n matrix, and checked the ground state against Statevector and qiskit-optimization.
- Built the QAOA circuits and the runner: multistart COBYLA, angle initialization (linear ramp, random, INTERP warm start) and the optional CVaR objective that turned out to matter most.
- Made the LOD assets: real meshes, QEM decimation and the simplification error as a Hausdorff distance.
- Wrote the experiment configs and run storage, and the demo app: a Streamlit lab and a WebGL 3D viewer in which the camera flies along its path and every model swaps to the level of detail each method picks.

## Result

- The XY mixer at p = 3, trained on CVaR, puts 11.6–11.7% of the probability on the exact optimum along all 41 camera frames: the optimum about once every 9 shots, 28 times more often than a random valid plan.
- The XY mixer never breaks the one-LOD-per-model rule, and 47–91% of its shots also fit the budget, against 1.6–2.6% for the X mixer.
- In all 36 XY runs the exact optimum is among the 4096 shots, so the best sample beats Greedy, which stops at 86–87% of the optimum on every trap scene.
- Honest limit: the most frequent answer is cautious, worth 37–78% of the optimum on average, below Greedy.
