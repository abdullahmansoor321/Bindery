import Link from "next/link";
import Image from "next/image";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link className="brand" href={href}>
      <Image src="/mark.svg" width={34} height={34} alt="" />
      Bindery
    </Link>
  );
}
export function Library() {
  return (
    <Image
      className="art"
      src="/library.png"
      alt="Tiny reading rooms carved into a stack of books"
      width={1402}
      height={1122}
      loading="eager"
      sizes="(max-width: 760px) 94vw, (max-width: 1300px) 50vw, 680px"
    />
  );
}
