import { describe, expect, it } from "vitest";
import { SOFTWARE_GPU } from "../src/lib/perf";

describe("navegador sem aceleração gráfica", () => {
  it("reconhece os renderizadores feitos no processador", () => {
    for (const name of [
      "ANGLE (Microsoft, Microsoft Basic Render Driver (0x0000008C) Direct3D11 vs_5_0 ps_5_0, D3D11)",
      "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)",
      "llvmpipe (LLVM 15.0.7, 256 bits)",
    ]) expect(SOFTWARE_GPU.test(name)).toBe(true);
  });

  it("placa de vídeo de verdade não entra no modo mínimo", () => {
    for (const name of [
      "ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 (0x00002504) Direct3D11 vs_5_0 ps_5_0, D3D11)",
      "ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00005917) Direct3D11 vs_5_0 ps_5_0, D3D11)",
      "ANGLE (AMD, AMD Radeon RX 6600 (0x000073FF) Direct3D11 vs_5_0 ps_5_0, D3D11)",
      "Apple M1",
    ]) expect(SOFTWARE_GPU.test(name)).toBe(false);
  });
});
