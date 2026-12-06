import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs } from "@/components/ui";
import { LearnShell } from "@/components/learn/LearnShell";
import { VideoPlayer } from "@/components/media/VideoPlayer";
import { DocReader } from "@/components/media/DocReader";
import { requireSession } from "@/lib/session";
import { get } from "@/lib/db";
import { resolveMedia } from "@/lib/media";
import { slugForId } from "@/lib/library";
import { localize } from "@/lib/content/types";
import type { ClassRow, Material } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Material" };
}

// Material viewer — video player, PDF / PowerPoint / Google Slides reader,
// or an outbound link. Access: learners of the class, or its teacher.
export default async function MaterialPage({ params }: PageProps<"/[locale]/materials/[id]">) {
  const { locale, id } = await params;
  const t = localize(locale);
  const session = await requireSession();
  const material = await get<Material>("materials", id);
  const klass = material ? await get<ClassRow>("classes", material.classId) : null;
  if (!material || !klass || (klass.teacherId !== session.user.id && !klass.learnerIds.includes(session.active.$id))) notFound();
  const embed = resolveMedia(material.url, material.kind);
  const labels = { fullscreen: t({ ar: "ملء الشاشة", en: "Fullscreen", fr: "Plein écran" }), download: t({ ar: "تحميل", en: "Download", fr: "Télécharger" }), open: t({ ar: "فتح", en: "Open", fr: "Ouvrir" }) };
  const lessonSlug = material.lessonId ? slugForId(material.lessonId) : null;

  return (
    <LearnShell active="/materials">
      <div className="space-y-5">
        <Breadcrumbs items={[{ label: t({ ar: "المواد", en: "Materials", fr: "Supports" }), href: "/materials" }, { label: material.title }]} />
        <header>
          <p className="text-[12px] font-bold uppercase tracking-widest text-muted">{klass.name}</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">{material.title}</h1>
        </header>

        {embed.type === "youtube" || embed.type === "vimeo" || embed.type === "video" ? (
          <VideoPlayer embed={embed} title={material.title} storageKey={`ile_video_${material.$id}`} />
        ) : embed.type === "pdf" || embed.type === "office" || embed.type === "gslides" || embed.type === "frame" ? (
          <DocReader src={embed.src} original={material.url} download={embed.type === "pdf" ? material.url : undefined} title={material.title} labels={labels} />
        ) : (
          <a href={embed.src} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-ink px-5 py-3 font-bold text-sun hover:bg-[#2a2a2a]">
            <ExternalLink className="size-4" aria-hidden />
            {t({ ar: "افتح الرابط", en: "Open the link", fr: "Ouvrir le lien" })}
          </a>
        )}

        {material.note && (
          <section className="border-s-4 border-sun bg-panel p-4">
            <h2 className="text-[12px] font-bold uppercase tracking-widest text-muted">{t({ ar: "ملاحظة الأستاذ", en: "Teacher's note", fr: "Note de l'enseignant" })}</h2>
            <p className="mt-1.5 whitespace-pre-wrap text-[15px] leading-relaxed text-text">{material.note}</p>
          </section>
        )}
        {lessonSlug && (
          <Link href={`/lessons/${lessonSlug}`} className="inline-block text-[14px] font-bold text-link hover:underline">
            {t({ ar: "افتح الدرس المرتبط ←", en: "Open the linked lesson →", fr: "Ouvrir la leçon liée →" })}
          </Link>
        )}
      </div>
    </LearnShell>
  );
}
