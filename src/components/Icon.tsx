import {
  Sigma,
  Atom,
  FlaskConical,
  Leaf,
  Languages,
  BookText,
  BookOpen,
  BookMarked,
  Book,
  PenLine,
  Notebook,
  Backpack,
  Ruler,
  Tag,
  GraduationCap,
  Truck,
  Store,
  type LucideProps,
} from "lucide-react";

const registry: Record<string, React.ComponentType<LucideProps>> = {
  // Subjects
  Sigma,
  Atom,
  FlaskConical,
  Leaf,
  Languages,
  BookText,
  BookOpen,
  // Store categories
  BookMarked,
  Book,
  PenLine,
  Notebook,
  Backpack,
  Ruler,
  // Home banners
  Tag,
  GraduationCap,
  Truck,
  Store,
};

/** Renders a lucide icon by name (used for dynamic subject/category icons). */
export default function Icon({ name, ...props }: { name: string } & LucideProps) {
  const Cmp = registry[name] ?? BookOpen;
  return <Cmp {...props} />;
}
