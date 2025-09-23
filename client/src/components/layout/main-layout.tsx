import { ReactNode } from "react";
import Header from "./header";
import Sidebar from "./sidebar";
import Breadcrumbs from "@/components/ui/breadcrumbs";

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-screen lg:ml-64">
        <Header />
        <main 
          className="flex-1 p-3 sm:p-4 lg:p-6"
          role="main"
          aria-label="Conteúdo principal"
        >
          <Breadcrumbs />
          {children}
        </main>
      </div>
    </div>
  );
}