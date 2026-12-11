import { Construction } from "lucide-react";
import { useProject } from "../hooks/useProject";

interface ProjectPlaceholderPageProps {
  title: string;
}

export default function ProjectPlaceholderPage({
  title,
}: ProjectPlaceholderPageProps) {
  const { project } = useProject();

  return (
    <div>

      <p className="text-xs font-bold uppercase
                    tracking-[0.3em] text-primary">
        {project.name}
      </p>

      <h1 className="mt-3 text-4xl font-black
                     italic uppercase">
        {title}
      </h1>

      <div className="mt-8 flex min-h-80 flex-col
                      items-center justify-center
                      rounded-2xl border border-border
                      bg-surface">

        <Construction
          size={48}
          className="text-primary"
        />

        <h2 className="mt-5 text-xl font-bold">
          {title}
        </h2>

        <p className="mt-2 text-text-secondary">
          Ez a modul hamarosan elkészül.
        </p>

      </div>

    </div>
  );
}