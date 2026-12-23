import Link from "next/link";
import { Site } from "@/components/Site";

export default function NotFound() {
  return (
    <Site>
      <section className="section text-center">
        <h1>This decree cannot be found.</h1>
        <p>It may have been unpublished, deleted, or never existed. The snail has checked.</p>
        <p className="mt-6"><Link href="/" className="btn">Back to certifiedmuggles</Link></p>
      </section>
    </Site>
  );
}
