/** Customer photos under a review (site and atelier). */
export function ReviewPhotos({ photos }: { photos?: string[] }) {
  if (!photos?.length) return null;
  return (
    <div className="mt-3 flex gap-2">
      {photos.map((url) => (
        <a key={url} href={url} target="_blank" rel="noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="Photo du client" className="h-20 w-20 rounded-lg object-cover" />
        </a>
      ))}
    </div>
  );
}
