import type { ComponentProps } from "react";
import { useThemeMode } from "../hooks/useThemeMode";
import StarBorder from "../react-bits/StarBorder";
import { Button } from "./Button";

/** Botón principal de una pantalla: el Button primario con la estela del StarBorder de React Bits. */
export function HeroButton(props: Omit<ComponentProps<typeof Button>, "variant">) {
  const theme = useThemeMode();
  return (
    <StarBorder
      as="div"
      theme={theme}
      color="#a78bfa"
      trailColor="#22d3ee"
      radius={999}
      thickness={1.5}
      backgroundColor="transparent"
      className="w-fit self-start rounded-full p-1!"
    >
      <Button variant="primary" {...props} />
    </StarBorder>
  );
}
