/**
 * Resolves the certificate preview image URL from a local thumbnail or the
 * existing Google Drive certificate share URL without fabricating metadata.
 */
export function resolveCertificateUrl(cert) {
  if (cert?.thumbnail) return cert.thumbnail;
  const match = cert?.certificateUrl?.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (match?.[1]) {
    return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1600`;
  }
  return null;
}
