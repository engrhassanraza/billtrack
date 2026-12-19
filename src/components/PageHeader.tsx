export function PageHeader({
  title,
  subtitle,
  eyebrow,
  action,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  eyebrow?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 lg:mb-8">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
        <h1 className="text-[28px] font-semibold leading-tight lg:text-[36px]">{title}</h1>
        {subtitle && <p className="mt-1 max-w-xl text-[14.5px] text-mute lg:text-[15.5px]">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
