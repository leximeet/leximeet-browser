type Revision = { sha: string | null; dirty: boolean | null };
type Sources = { desktop: Revision; core: Revision };
type Contract = { version: string; digest: string };
export function isPublicDesktop110(revisions?: Sources): boolean;
export function expectedDesktopContract(
  browserContract: Contract,
  revisions: Sources,
): Contract;
