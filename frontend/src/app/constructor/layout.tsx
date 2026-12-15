import type { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Конструктор гриндеров | ГриндерМастер",
  description:
    "Соберите свой гриндер онлайн: выберите узлы и компоненты, увидите стоимость и оставьте заявку.",
};

export default function ConstructorLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen w-full">{children}</div>;
}
