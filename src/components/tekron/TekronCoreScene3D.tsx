"use client";

import { MinecraftWorld3D, type MinecraftBiome } from "./MinecraftWorld3D";

export type DioramaKind = "hub" | "nfc" | "arena" | "trophy";

interface Props {
  kind: DioramaKind;
  accentHex?: string;
  label?: string;
  sublabel?: string;
  height?: number;
}

export function TekronCoreScene3D({
  kind,
  accentHex = "#4ade80",
  label = "VOXEL_WORLD.MC",
  sublabel = "DRAG TO ORBIT",
  height = 220,
}: Props) {
  const biome: MinecraftBiome =
    kind === "trophy" ? "trophy" : kind === "nfc" ? "nfc" : kind === "hub" ? "hub" : "arena";

  return (
    <MinecraftWorld3D
      biome={biome}
      accentHex={accentHex}
      height={height}
      label={label}
      sublabel={sublabel}
    />
  );
}
