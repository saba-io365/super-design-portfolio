import { BuiltIcon } from './Build';

export function BrandMark({ id, priority }: { id: string; priority?: number }) {
  return (
    <BuiltIcon id={id} className="brand-mark" priority={priority}>
      <img src={`${import.meta.env.BASE_URL}brand/sm.svg`} width={130} height={80} alt="" />
    </BuiltIcon>
  );
}
