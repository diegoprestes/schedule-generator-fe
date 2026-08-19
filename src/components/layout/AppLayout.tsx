import { NavLink, Outlet } from 'react-router-dom';

export function AppLayout() {
  return (
    <div className="min-h-svh bg-background">
      <header className="border-b print:hidden">
        <nav className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-4">
          <span className="text-sm font-semibold">Gerador de Escalas</span>
          <NavLink
            to="/ordem"
            className={({ isActive }) =>
              `text-sm transition-colors hover:text-foreground ${
                isActive ? 'font-medium text-foreground' : 'text-muted-foreground'
              }`
            }
          >
            Ordem
          </NavLink>
          <NavLink
            to="/rotinas"
            className={({ isActive }) =>
              `text-sm transition-colors hover:text-foreground ${
                isActive ? 'font-medium text-foreground' : 'text-muted-foreground'
              }`
            }
          >
            Rotinas
          </NavLink>
          <NavLink
            to="/banhos"
            className={({ isActive }) =>
              `text-sm transition-colors hover:text-foreground ${
                isActive ? 'font-medium text-foreground' : 'text-muted-foreground'
              }`
            }
          >
            Banhos
          </NavLink>
          <NavLink
            to="/enfermeiros"
            className={({ isActive }) =>
              `text-sm transition-colors hover:text-foreground ${
                isActive ? 'font-medium text-foreground' : 'text-muted-foreground'
              }`
            }
          >
            Enfermeiros
          </NavLink>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8 print:max-w-none print:px-10 print:py-4">
        <Outlet />
      </main>
    </div>
  );
}
