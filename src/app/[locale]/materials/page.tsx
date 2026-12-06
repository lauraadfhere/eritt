import type { Metadata } from "next";
import { FileText, Link2, MonitorPlay, Presentation, type LucideIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { LearnShell } from "@/components/learn/LearnShell";
import { requireSession } from "@/lib/session";
import { Query, list, safe } from "@/lib/db";
import { lessonById, pathFor, slugForId } from "@/lib/library";
import { localize, pick } from "@/lib/content/types";
import type { ClassRow, Material, MaterialKind } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/materials">): Promise<Metadata> {
  const { locale } = await params;
  return { title: pick(locale, { ar: "المواد والوسائط", en: "Materials", fr: "Supports" }) };
}

const KIND_ICON: Record<MaterialKind, LucideIcon> = { video: MonitorPlay, pdf: FileText, slides: Presentation, link: Link2 };

// Everything to read and watch: class materials from teachers (video, PDF,
// slides, links) and a slide deck + PDF handout for every lesson on the path.
export default async function MaterialsPage({ params, searchParams }: PageProps<"/[locale]/materials">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await requireSession();
  const kind = (["video", "pdf", "slides", "link"] as const).find((k) => k === sp.kind);
  const classes = await safe(() => list<ClassRow>("classes", [Query.contains("learnerIds", session.active.$id), Query.limit(10)]), []);
  const materials = classes.length
    ? await safe(() => list<Material>("materials", [Query.equal("classId", classes.map((c) => c.$id)), ...(kind ? [Query.equal("kind", kind)] : []), Query.orderDesc("$createdAt"), Query.limit(100)]), [])
    : [];
  const className = (id: string) => classes.find((c) => c.$id === id)?.name ?? "";
  const pathLessons = pathFor(session.active).lessons.map((id) => lessonById(id)).filter((l) => l && slugForId(l.id));
  const kindLabel: Record<MaterialKind, string> = {
    video: t({ ar: "فيديو", en: "Video", fr: "Vidéo" }),
    pdf: "PDF",
    slides: t({ ar: "شرائح", en: "Slides", fr: "Diapos" }),
    link: t({ ar: "رابط", en: "Link", fr: "Lien" }),
  };

  return (
    <LearnShell active="/materials">
      <div className="space-y-8">
        <header>
          <h1 className="font-hand text-[2.4rem] leading-tight text-ink">{t({ ar: "المواد والوسائط", en: "Materials", fr: "Supports de cours" })}</h1>
          <p className="mt-1 text-[14px] text-muted">{t({ ar: "فيديوهات وملفات PDF وشرائح من أساتذتك، وعرض شرائح وملف PDF لكل درس.", en: "Videos, PDFs and slides from your teachers, plus a slide deck and PDF handout for every lesson.", fr: "Vidéos, PDF et diapositives de vos enseignants, plus un diaporama et une fiche PDF par leçon." })}</p>
        </header>

        <section>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-[22px] font-bold text-ink">{t({ ar: "من أساتذتك", en: "From your teachers", fr: "De vos enseignants" })}</h2>
            <div className="flex flex-wrap gap-1.5">
              <Link href="/materials" className={`border px-3 py-1.5 text-[13px] font-bold ${!kind ? "border-ink bg-ink text-sun" : "border-rule text-ink hover:border-ink"}`}>{t({ ar: "الكل", en: "All", fr: "Tout" })}</Link>
              {(Object.keys(KIND_ICON) as MaterialKind[]).map((k) => (
                <Link key={k} href={`/materials?kind=${k}`} className={`border px-3 py-1.5 text-[13px] font-bold ${kind === k ? "border-ink bg-ink text-sun" : "border-rule text-ink hover:border-ink"}`}>{kindLabel[k]}</Link>
              ))}
            </div>
          </div>
          {materials.length === 0 ? (
            <p className="mt-4 border border-dashed border-ink/30 bg-panel p-6 text-[14px] text-muted">
              {classes.length
                ? t({ ar: "لم يشارك أستاذك أي مادة بعد.", en: "Your teacher hasn't shared any materials yet.", fr: "Aucun support partagé pour l'instant." })
                : t({ ar: "انضم إلى قسم برمز أستاذك من ملفك الشخصي لترى مواده هنا.", en: "Join a class with your teacher's code (in your profile) to see their materials here.", fr: "Rejoignez une classe avec le code de votre enseignant (profil)." })}
            </p>
          ) : (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {materials.map((m) => {
                const Icon = KIND_ICON[m.kind];
                return (
                  <li key={m.$id}>
                    <Link href={`/materials/${m.$id}`} className="group flex h-full gap-3 border border-rule bg-white p-4 transition hover:border-ink">
                      <span className="grid size-11 shrink-0 place-items-center bg-sun text-ink"><Icon className="size-5" aria-hidden /></span>
                      <span className="min-w-0">
                        <span className="block font-display text-[17px] font-bold leading-snug text-ink group-hover:text-link">{m.title}</span>
                        <span className="mt-0.5 block text-[12px] font-semibold text-muted">
                          {kindLabel[m.kind]} · {className(m.classId)}{m.lessonId ? ` · ${m.lessonId}` : ""}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section>
          <h2 className="font-display text-[22px] font-bold text-ink">{t({ ar: "شرائح وملفات دروس مسارك", en: "Slides and handouts for your path", fr: "Diapos et fiches de votre parcours" })}</h2>
          <ul className="mt-4 divide-y divide-rule border-y border-rule">
            {pathLessons.map((l) => (
              <li key={l!.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="font-semibold text-ink" lang="en">{l!.id} · {l!.title} <span className="text-[12px] text-muted">({l!.cefr})</span></span>
                <span className="flex gap-2">
                  <Link href={`/lessons/${l!.slug}/reader?view=slides`} className="inline-flex items-center gap-1.5 border border-ink px-3 py-1.5 text-[13px] font-bold text-ink hover:bg-sun"><Presentation className="size-4" aria-hidden />{t({ ar: "شرائح", en: "Slides", fr: "Diapos" })}</Link>
                  <Link href={`/lessons/${l!.slug}/reader?view=pdf`} className="inline-flex items-center gap-1.5 border border-ink px-3 py-1.5 text-[13px] font-bold text-ink hover:bg-sun"><FileText className="size-4" aria-hidden />PDF</Link>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </LearnShell>
  );
}
