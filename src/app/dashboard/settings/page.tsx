import { ActionForm } from "@/components/ActionForm";
import { deleteAccountAction, passwordAction, privacyAction, profileAction } from "@/lib/actions";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Account and privacy" };

export default async function Page() {
  const user = await requireUser();
  return (
    <div className="stack max-w-md">
      <h1>Account</h1>
      <p className="muted">{user.email}</p>
      <ActionForm action={profileAction} className="stack">
        <label className="field">Name<input name="name" defaultValue={user.name} maxLength={60} required /></label>
        <button className="btn self-start">Save name</button>
      </ActionForm>

      <h2>Privacy</h2>
      <ActionForm action={privacyAction} className="stack">
        <label className="check"><input type="checkbox" name="showNamePublic" defaultChecked={user.showNamePublic} /> Show my name as “submitted by” on my published certificates</label>
        <button className="btn self-start">Save privacy</button>
      </ActionForm>

      <h2>Password</h2>
      <ActionForm action={passwordAction} className="stack">
        <label className="field">Current password<input type="password" name="current" autoComplete="current-password" required /></label>
        <label className="field">New password<input type="password" name="next" autoComplete="new-password" minLength={10} maxLength={72} required /></label>
        <button className="btn self-start">Change password and sign out</button>
      </ActionForm>

      <h2>Delete account</h2>
      <p>Removes your account and every certificate. Payment records are retained. No refunds are given.</p>
      <ActionForm action={deleteAccountAction} className="stack">
        <label className="field">Password<input type="password" name="password" required /></label>
        <label className="check"><input type="checkbox" name="confirm" required /> Delete everything.</label>
        <button className="btn btn-danger self-start">Delete my account</button>
      </ActionForm>
    </div>
  );
}
