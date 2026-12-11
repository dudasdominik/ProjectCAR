import { LoaderCircle } from "lucide-react";

export default function LoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col
                    items-center justify-center bg-background">

      <h1 className="text-5xl font-black italic tracking-tight">
        Project<span className="text-primary">CAR</span>
      </h1>

      <LoaderCircle
        size={32}
        className="mt-8 animate-spin text-primary"
      />

      <p className="mt-4 text-sm text-text-secondary">
        Betöltés...
      </p>

    </div>
  );
}