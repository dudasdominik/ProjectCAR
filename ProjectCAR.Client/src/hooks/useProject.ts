import { useOutletContext } from "react-router-dom";

import type {
  ProjectOutletContext,
} from "../layouts/ProjectLayout";

export function useProject() {
  return useOutletContext<ProjectOutletContext>();
}