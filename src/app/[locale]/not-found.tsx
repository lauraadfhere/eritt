import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("NotFound");

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center px-5 py-20 text-center">
      <p className="font-display text-8xl font-extrabold leading-none text-primary/20">
        404
      </p>
      <h1 className="mt-6 font-display text-3xl font-bold text-primary-dark">
        {t("title")}
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        {t("body")}
      </p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark"
      >
        {t("cta")}
      </Link>
    </div>
  );
}
