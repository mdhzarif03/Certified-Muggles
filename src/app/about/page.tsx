import { Site } from "@/components/Site";

export const metadata = { title: "About the Academy" };

export default function Page() {
  return (
    <Site>
      <section className="section stack max-w-2xl">
        <h1>The Institute of Extraordinary Nonsense</h1>
        <p>The Institute is a fictional academy. It has towers, a crest, a great many departments and no syllabus. Its sole purpose is to recognise things no sensible body would.</p>
        <p>certifiedmuggles is an independent entertainment project. Nothing issued here is a qualification, licence, degree or official record, and none of it should be presented as one.</p>
        <h2>House rules</h2>
        <p>Be silly, not cruel. Do not use an award to harass, defame or expose anyone, or to imitate a real institution. Anyone can report a public certificate, and moderators can remove it.</p>
        <h2>Privacy, briefly</h2>
        <p>Drafts are yours alone. Published certificates are public to anyone with the link. Unpublishing or deleting closes the page, but we cannot erase screenshots or copies other people have already made.</p>
        <p>We keep payment records (your bKash number and transaction ID) even if you delete a certificate or your account.</p>
      </section>
    </Site>
  );
}
