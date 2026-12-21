import Access from "../Access";
export const metadata = { title: "Sign in" };
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <Access
      mode="login"
      initialError={
        error === "auth_callback_failed"
          ? "Google sign-in didn’t finish. Try again or use your password."
          : error === "invite_link_invalid"
            ? "This invitation has expired or was already used. Ask the owner for a new invitation."
            : ""
      }
    />
  );
}
