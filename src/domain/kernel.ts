import { runtime } from "dcouplr";
import { ensureKernelBootstrapped } from "./bootstrap";

export function getKernel() {
  ensureKernelBootstrapped();
  return runtime.getDcouplr();
}
