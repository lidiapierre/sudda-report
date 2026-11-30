export default function SetupPage() {
  return (
    <div className="max-w-xl space-y-3">
      <h1 className="text-2xl font-bold">Supabase isn&apos;t connected yet</h1>
      <p className="text-muted">
        Set <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> and{" "}
        <code>SUPABASE_SERVICE_ROLE_KEY</code>, run the migration in <code>supabase/migrations</code>, then come back.
        The README has the steps.
      </p>
    </div>
  );
}
