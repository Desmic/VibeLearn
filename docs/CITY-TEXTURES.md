# Bellweather texture compression

17 December 2026 · Keep Intel TSNC on the watch list. No renderer or asset changes for compression.

## What the city actually loads

The city uses Three.js 0.186 and WebGLRenderer in `src/main.ts`. With the dream launcher's `city=1`, `src/city/city.ts` loads JPEGs with TextureLoader. Street copies share maps with their landmark. The roughness and metalness maps share one texture. Albedo uses sRGB while normal, metal/roughness and window masks use data values. The islands skip window masks. Some art, including the new school, uses vertex colours, and the bakery shade uses a generated canvas. Those are outside the table.

Run `node tools/city-textures.mjs out` from the arcade against a prepared module build. It reads the default city placements and texture sizes, checks the JPEG headers, counts shared files once and includes every mip down to 1×1. The comparison charges a full block even for the two smallest mips.

| Quality | Unique JPEGs | JPEG files, MiB | RGBA8 with mips, MiB | Hypothetical 16-byte 4×4 blocks with mips, MiB |
| --- | ---: | ---: | ---: | ---: |
| Low | 14 | 0.73 | 18.67 | 4.67 |
| Medium | 32 | 5.20 | 170.67 | 42.67 |
| High | 32 | 27.51 | 1,642.67 | 410.67 |

Only the file sizes are measured bytes. The other columns estimate storage if all these maps are resident in the indicated format. They exclude other materials, geometry, framebuffers, temporary copies and driver overhead. The estimated difference of 1,232 MiB on High is worth testing. It is **not** a measured GPU saving, a prediction for TSNC, or a claim of faster downloads.

## Intel Texture Set Neural Compression

The [Intel SDK](https://github.com/intel/tsnc) groups related channels for neural reconstruction. Our High building maps have three 4K inputs and a 2K emission mask. Compare the matching maps together if a suitable runtime becomes available. Keep the mask separate for an initial trial.

Intel's [shader integration guide](https://github.com/intel/tsnc/blob/main/docs/programming_guide/shader_integration.md) describes Direct3D 12 resources and HLSL. Even the multiply-add fallback uses that shader interface. Chrome using the RTX through ANGLE gives our JavaScript the WebGL interface. It does not expose native Direct3D 12 resource binding. The documented CPU core uses C/C++ types. Porting that to WebAssembly and decoding into ordinary textures would still require an upload and the ordinary resident allocation. Intel's [FAQ](https://github.com/intel/tsnc/blob/main/docs/programming_guide/faq.md) distinguishes keeping weights and latent data through sampling from decoding early. Package size also depends on the source and quality preset.

Revisit when a maintained browser implementation supports our sampling, mip selection and filtering, or if we build a native renderer. Measure against the actual JPEG and GPU block formats. Check shader time during the water crossing, transient memory, texture residency and painterly detail in motion. No TSNC binaries installed or game assets submitted.

## Lower-friction browser experiment

The installed Three.js package has [KTX2Loader and the Basis transcoder](https://threejs.org/docs/pages/KTX2Loader.html). No KTX2 assets or encoder were found in the game pipeline. Start with one courier tower and its street copies from the best available source. Keep the original files. Test a high-quality UASTC encoding with mips, serve the transcoder locally, detect renderer support and retain the JPEG path. Record the actual GPU format selected. Confirm orientation, colour space, normal green direction and channel packing. Check the gold windows, narrow roof marks, oblique angles and changing sunlight in installed Chrome on the RTX. Compare transmitted bytes and cold startup separately from steady memory, frame times and visual quality. A larger payload or extra transcoding can outweigh a memory win.
