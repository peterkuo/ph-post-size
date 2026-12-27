# PH Parcel Vol Weight Calc

Offline-first volumetric weight (`L×W×H ÷ 3500` vs `÷ 5000`) and pouch/box size tier checker for domestic parcels in the Philippines (**PHLPost**, **LBC Express**, and **J&T Express PH**).

- **Region scope**: Philippines (`PH`, domestic parcels).
- **Privacy**: 100% local in-browser calculation, zero uploads, zero external runtime dependencies, and single-file `offline.html` export.
- **Disclaimer**: Calculations follow 2025–2026 courier reference guidelines for estimation only and do not constitute official courier quotes, legal advice, or tax advice. Branch counter scale and tape measurements govern.

## Local verification

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
```

## License

MIT License — see [LICENSE](./LICENSE).
