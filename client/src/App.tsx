import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Suspense, lazy } from "react";
import MainLayout from "@/components/layout/main-layout";
import { LoadingSpinner } from "@/components/ui/loading";
import { ErrorBoundary } from "@/components/error-boundary";

// Lazy loading das páginas para melhor performance
const Dashboard = lazy(() => import("@/pages/dashboard"));
const Disciplinas = lazy(() => import("@/pages/disciplinas"));
const Professores = lazy(() => import("@/pages/professores"));
const Aulas = lazy(() => import("@/pages/aulas"));
const Tarefas = lazy(() => import("@/pages/tarefas"));
const Agenda = lazy(() => import("@/pages/agenda"));
const Cronograma = lazy(() => import("@/pages/cronograma"));
const Planejamento = lazy(() => import("@/pages/planejamento"));
const Notas = lazy(() => import("@/pages/notas"));
const Perfil = lazy(() => import("@/pages/perfil"));
const Semestre = lazy(() => import("@/pages/semestre"));
const NotFound = lazy(() => import("@/pages/not-found"));

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <MainLayout>
            <Suspense fallback={
              <div className="flex items-center justify-center min-h-screen">
                <LoadingSpinner size="lg" />
              </div>
            }>
              <Switch>
                <Route path="/" component={Dashboard} />
                <Route path="/dashboard" component={Dashboard} />
                <Route path="/disciplinas" component={Disciplinas} />
                <Route path="/professores" component={Professores} />
                <Route path="/aulas" component={Aulas} />
                <Route path="/tarefas" component={Tarefas} />
                <Route path="/agenda" component={Agenda} />
                <Route path="/cronograma" component={Cronograma} />
                <Route path="/planejamento" component={Planejamento} />
                <Route path="/notas" component={Notas} />
                <Route path="/perfil" component={Perfil} />
                <Route path="/semestre" component={Semestre} />
                <Route component={NotFound} />
              </Switch>
            </Suspense>
          </MainLayout>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
