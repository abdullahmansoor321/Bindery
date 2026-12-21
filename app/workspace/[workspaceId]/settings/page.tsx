import { access, type Params } from "../../access";
import Settings from "./Settings";
export const metadata = { title: "Workspace settings" };
export default async function Page({ params }: Params) {
  const { space } = await access((await params).workspaceId);
  return <Settings space={space} />;
}
