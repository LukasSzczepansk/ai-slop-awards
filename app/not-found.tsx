import Link from "next/link";
export default function Missing() {
  return (
    <main>
      <h1>404</h1>Ta strona miała powstać, ale skończyły się tokeny.{" "}
      <Link href="/">Wróć do galerii</Link>
    </main>
  );
}
