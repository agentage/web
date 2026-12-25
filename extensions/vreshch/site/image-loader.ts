const AS_IS = /\.(gif|svg)$/;

// scripts/images.mjs writes the file behind each address this gives.
export default function imageLoader({ src, width }: { src: string; width: number }): string {
  return AS_IS.test(src) ? src : `/_img${src}.${width}.webp`;
}
