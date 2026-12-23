# CamLogSim — Cameroon Well Logging Simulator

[![CamLogSim v1.0.0 DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25335626.svg)](https://doi.org/10.5281/zenodo.25335626)

[Launch the simulator](https://ariel2000.github.io/camlogsim/) · [Citation metadata](CITATION.cff)

**Ariel Bounou Guimking** · Faculty of Physics and Technology, Novosibirsk State Technical University · [ORCID](https://orcid.org/0009-0003-1847-2436)

**Daria M. Evmenova** (Дарья Михайловна Евменова) · Scientific co-author and co-editor

The study grew out of well-log interpretation exercises and discussions with Daria M. Evmenova. Her contribution concerns the scientific framing and manuscript revision. Ariel Bounou Guimking developed the simulator.

## Quick experiment
Run Douala X2 at 30.8% water saturation, then change only Sw to 100%. Compare both apparent resistivities and Q at the bed centre. A high Q alone does not identify oil. Inspect individual depths by tapping the plot. CSV and LAS contain relative depth, short and long readings and Q. PNG and print/PDF provide visual output.

## Scientific documentation
The browser worker solves −∇·(σ∇V) = Iδ in cylindrical symmetry using finite volumes and a banded Cholesky factorization. A point source injects 1 A on axis. The outer cylinder and axial boundaries are grounded at 100 m. Receivers are 16 and 64 inches below the source, with remote reference. Apparent resistivity is 4πL V/I. Depth increases downward from the bed centre, indexed at the source. Vertical core mesh: 0.05 m; profile sampling: 0.20 m. This is a normal array, not induction or focused laterolog.

Clean sandstone: Rt = Rw/(φ Sw)²; Rxo = Rmf/(φ max(Sw,0.8))² in fractions ([Archie, 1942](https://doi.org/10.2118/942054-G)). A sharp flushed annulus extends from the 0.10 m borehole wall to the specified radius measured from the axis. The host is uniform above and below. The noise envelope multiplies readings by exp(±1.96s) for user-specified log SD s in fractions. It excludes geological uncertainty; exported numerical readings are noise-free.

## Geological analogues
- [Douala X2](https://doi.org/10.1007/s13202-018-0562-0): 6.2 m gross, 20.8% porosity from the abstract; Table 1 gives 26%, an alternative worth testing.
- [Rio del Rey P3](https://doi.org/10.1007/s13202-021-01211-4): 34% porosity, assumed 20 m within the range across P3 intervals.
- [P10, Table 1](https://doi.org/10.5539/esr.v11n1p64): R2 8 m / 22%; R3 59 m / 25%.

Fluid settings are scenarios, not measured logs. No gas, clay conduction, anisotropy or gradual invasion. Numerical comparisons do not constitute field validation.

## Local use and checks
Run `python -m http.server 8080` in this folder and open http://localhost:8080/. Run `node check.cjs` for centre comparisons against a separate Python discretization. No dependencies or credentials required.

## How to cite
Bounou Guimking, A., & Evmenova, D. M. (2026). CamLogSim: Cameroon Well Logging Simulator (v1.0.0) [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.25335626
