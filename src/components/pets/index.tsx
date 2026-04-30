"use client";

import { useState, useEffect } from "react";
import type { MiniPetProps } from "./types";

export type PetType = "cat" | "dog" | "plant" | "number";

const PET_STORAGE_KEY = "fleeting_pet";
const DEFAULT_PET: PetType = "cat";
const VALID_PETS: PetType[] = ["cat", "dog", "plant", "number"];

/**
 * 从 localStorage 读取宠物偏好
 */
export function getStoredPet(): PetType {
  if (typeof window === "undefined") return DEFAULT_PET;
  const stored = localStorage.getItem(PET_STORAGE_KEY);
  if (stored && (VALID_PETS as string[]).includes(stored)) return stored as PetType;
  return DEFAULT_PET;
}

/**
 * 保存宠物偏好到 localStorage
 */
export function setStoredPet(pet: PetType): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(PET_STORAGE_KEY, pet);
}

// Lazy load pet components to avoid loading all SVGs
interface MiniPetSelectorProps extends MiniPetProps {
  pet: PetType;
}

function PetComponentLoader({ pet, ...props }: MiniPetSelectorProps) {
  const [Component, setComponent] = useState<React.ComponentType<MiniPetProps> | null>(null);

  useEffect(() => {
    // Dynamic import based on pet type
    const loader: Record<PetType, () => Promise<{ default: React.ComponentType<MiniPetProps> }>> = {
      cat: () => import("./CatCompanion"),
      dog: () => import("./DogCompanion"),
      plant: () => import("./PlantCompanion"),
      number: () => import("./NumberCompanion"),
    };

    loader[pet]().then((mod) => setComponent(() => mod.default));
  }, [pet]);

  if (!Component) return null;
  return <Component {...props} />;
}

export default function MiniPet(props: MiniPetProps) {
  const [pet, setPet] = useState<PetType>(DEFAULT_PET);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // 有 petOverride 时直接使用，不读 localStorage（逐卡伴侣）
    if (props.petOverride) {
      setPet(props.petOverride);
      setMounted(true);
      return;
    }

    setPet(getStoredPet());
    setMounted(true);

    // Listen for pet change events from SettingsDrawer
    const handler = (e: StorageEvent) => {
      if (e.key === PET_STORAGE_KEY && e.newValue && (VALID_PETS as string[]).includes(e.newValue)) {
        setPet(e.newValue as PetType);
      }
    };
    window.addEventListener("storage", handler);

    // Also listen for a custom event (same-tab)
    const customHandler = () => {
      setPet(getStoredPet());
    };
    window.addEventListener("pet-changed", customHandler);

    return () => {
      window.removeEventListener("storage", handler);
      window.removeEventListener("pet-changed", customHandler);
    };
  }, [props.petOverride]);

  if (!mounted) return null;

  return <PetComponentLoader pet={pet} {...props} />;
}
