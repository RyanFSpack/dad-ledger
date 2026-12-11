import { site } from "@/lib/site";
import { getSignupSource } from "@/lib/signup";

export async function SignupForm() {
  const source = getSignupSource();

  return (
    <div>
      <p className="kicker">Email</p>
      <h2
        id="signup-heading"
        className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
      >
        A note when there is something worth sending
      </h2>
      {source.kind === "unset" ? <SignupFallback /> : null}
      {source.kind === "form" ? <SignupPost action={source.action} /> : null}
      {source.kind === "script" ? <SignupEmbed src={source.src} /> : null}
    </div>
  );
}

async function SignupEmbed({ src }: { src: string }) {
  const { KajabiEmbed } = await import("@/components/kajabi-embed");
  return <KajabiEmbed src={src} />;
}

function SignupFallback() {
  return (
    <>
      <p className="mt-4 max-w-xl text-lg text-ink-soft">
        Coming soon, subscribe on YouTube.
      </p>
      <p className="mt-6">
        <a
          className="button button-primary"
          href={site.subscribeUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Subscribe on YouTube
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </p>
    </>
  );
}

function SignupPost({ action }: { action: string }) {
  return (
    <>
      <p className="mt-4 max-w-xl text-lg text-ink-soft">
        Leave your email and the note goes to the list connected for The Dad
        Ledger.
      </p>
      <form className="mt-6 flex flex-col gap-3 sm:flex-row" action={action} method="post" acceptCharset="UTF-8">
        <label className="sr-only" htmlFor="signup-email">
          Email
        </label>
        <input
          id="signup-email"
          className="field sm:max-w-sm"
          name="form_submission[email]"
          type="email"
          required
          autoComplete="email"
          placeholder="Email address"
        />
        <button className="button button-primary" type="submit">
          Subscribe
        </button>
      </form>
    </>
  );
}
