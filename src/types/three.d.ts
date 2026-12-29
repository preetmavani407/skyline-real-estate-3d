import { ThreeElements } from "@react-three/fiber";

declare module "react/jsx-runtime" {
  namespace JSX {
    type IntrinsicElements = ThreeElements;
  }
}
