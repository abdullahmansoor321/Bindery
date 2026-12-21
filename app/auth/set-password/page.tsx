import Access from "../../Access";
export const metadata = { title: "Accept invitation" };
export default function Activate() {
  return <Access mode="invite" />;
}
