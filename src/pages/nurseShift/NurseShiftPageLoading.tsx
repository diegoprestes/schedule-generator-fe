export function NurseShiftPageLoading() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div
        className="size-8 animate-spin rounded-full border-4 border-muted border-t-primary"
        role="status"
        aria-label="Carregando"
      />
      <p className="text-muted-foreground text-sm">Carregando escala...</p>
    </div>
  );
}
