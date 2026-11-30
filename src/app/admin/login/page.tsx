import { sendMagicLink } from "../actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; sent?: string }> }) {
  const { error, sent } = await searchParams;
  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">Sign in</h1>
      {sent && <p className="rounded bg-paper p-3 text-sm">Check your inbox for a sign-in link.</p>}
      {error === "not-an-editor" && (
        <p className="rounded bg-paper p-3 text-sm text-maroon">This account isn&apos;t on the editors list.</p>
      )}
      {error === "link" && <p className="rounded bg-paper p-3 text-sm text-maroon">That link didn&apos;t work. Try again.</p>}
      <form action={sendMagicLink} className="space-y-3">
        <label className="block text-sm">
          Email
          <input name="email" type="email" required className="mt-1 w-full rounded border border-rule bg-newsprint px-3 py-2" />
        </label>
        <button className="w-full rounded bg-maroon px-3 py-2 font-semibold text-newsprint">Email me a sign-in link</button>
      </form>
    </div>
  );
}
