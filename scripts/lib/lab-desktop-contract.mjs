// 跨版本验收只识别未经改动的正式 Desktop 1.1.0 和它发布时的 Core。
export function isPublicDesktop110(revisions) {
  return (
    revisions?.desktop?.sha === "ce3b042ec7ccbed124cda53cb1addf7eef8ed342" &&
    revisions.desktop.dirty === false &&
    revisions?.core?.sha === "36f13f947021301c8fe6889a9245c15a7281a294" &&
    revisions.core.dirty === false
  );
}

export function expectedDesktopContract(browserContract, revisions) {
  if (
    browserContract.version === "1.1.0" &&
    browserContract.digest ===
      "6c554c9975b1413dfc0a68f8abfac7ae57b745bd7071d639dd9d332eec5f8006" &&
    isPublicDesktop110(revisions)
  )
    return {
      version: "1.0.0",
      digest: "61a44cc2f7f73fef81b007c844e1f2fa4deb955bf21a69236ee7b4f713808c49",
    };
  return browserContract;
}
