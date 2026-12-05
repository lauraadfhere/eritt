import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { Badge, Callout, DataTable, Field, Page, Panel, Select, Submit } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { AreaNav } from "@/components/roles/AreaNav";
import { requirePermission } from "@/lib/session";
import { localize, pick } from "@/lib/content/types";
import { ROLES } from "@/lib/rbac";
import { createClass } from "@/lib/actions/roles";
import { Query, count, list } from "@/lib/db";
import type { ClassRow } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/teach">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "التدريس", en: "Teaching", fr: "Enseignement" }) };
}

export default async function TeachPage({ params, searchParams }: PageProps<"/[locale]/teach">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await requirePermission("class.manage");
  const classes = await list<ClassRow>("classes", [Query.equal("teacherId", session.user.id), Query.orderDesc("$createdAt"), Query.limit(50)]);
  const pending = classes.length ? await count("submissions", [Query.equal("classId", classes.map((c) => c.$id)), Query.equal("status", "submitted")]) : 0;
  const role = session.user.roles.includes("teacher") ? ROLES.teacher.name : ROLES.tutor.name;

  return (
    <>
      <HeroBanner title={t({ ar: "أقسامي", en: "My classes", fr: "Mes classes" })} description={t({ ar: `${classes.filter((c) => !c.archived).length} أقسام نشطة · ${pending} أعمال بانتظار التقييم`, en: `${classes.filter((c) => !c.archived).length} active classes · ${pending} submissions waiting`, fr: `${classes.filter((c) => !c.archived).length} classes actives · ${pending} copies en attente` })} />
      <AreaNav area="teach" active="/teach" context={pick(locale, role)} />
      <Page>
        {sp.error && <Callout tone="warn">{t({ ar: "أدخل اسم القسم.", en: "Enter a class name.", fr: "Saisissez un nom de classe." })}</Callout>}
        <DataTable
          columns={[t({ ar: "القسم", en: "Class", fr: "Classe" }), t({ ar: "المستوى", en: "Level", fr: "Niveau" }), t({ ar: "المتعلمون", en: "Learners", fr: "Élèves" }), t({ ar: "رمز الانضمام", en: "Join code", fr: "Code" }), t({ ar: "الحالة", en: "Status", fr: "Statut" })]}
          empty={t({ ar: "لا أقسام بعد. أنشئ أول قسم وشارك رمزه مع متعلميك.", en: "No classes yet. Create one and share its code with your learners.", fr: "Aucune classe. Créez-en une et partagez son code." })}
          rows={classes.map((c) => [
            <Link key="n" href={`/teach/classes/${c.$id}`} className="font-medium text-link hover:underline">{c.name}</Link>,
            c.level ?? "—",
            String(c.learnerIds.length),
            <span key="c" dir="ltr" className="font-semibold tracking-wider">{c.joinCode}</span>,
            c.archived ? <Badge key="s">{t({ ar: "مؤرشف", en: "Archived", fr: "Archivée" })}</Badge> : <Badge key="s" tone="brand">{t({ ar: "نشط", en: "Active", fr: "Active" })}</Badge>,
          ])}
        />
        <Panel title={t({ ar: "قسم جديد", en: "New class", fr: "Nouvelle classe" })}>
          <form action={createClass} className="flex flex-wrap items-end gap-4">
            <input type="hidden" name="locale" value={locale} />
            <div className="min-w-60 flex-1"><Field label={t({ ar: "اسم القسم", en: "Class name", fr: "Nom de la classe" })} name="name" required maxLength={80} placeholder="3AS Sciences — Oran" /></div>
            <div className="w-40"><Select label={t({ ar: "المستوى", en: "Level", fr: "Niveau" })} name="level" options={["A1", "A2", "B1", "B2"].map((l) => ({ value: l, label: l }))} /></div>
            <Submit>{t({ ar: "أنشئ", en: "Create", fr: "Créer" })}</Submit>
          </form>
        </Panel>
      </Page>
    </>
  );
}
