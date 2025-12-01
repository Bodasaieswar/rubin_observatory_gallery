import Image from "next/image";
import { getPhotos } from "@/lib/server";
import { getPhotoUrl, getDownloadUrl, UNOPTIMIZED_IMAGES } from "@/lib/config";

export default async function GalleryPage() {
  const photos = await getPhotos();

  if (!photos.length) {
    return (
      <div className="text-center py-12 text-gray-500">
        No photos yet. Be the first to upload!
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Photo Gallery</h1>
      <div className="space-y-6">
        {photos.map((photo) => (
          <div key={photo.id} className="bg-white rounded-lg shadow overflow-hidden">
            <Image
              src={getPhotoUrl(photo.filename)}
              alt={photo.title}
              width={800}
              height={500}
              className="w-full h-96 object-cover"
              unoptimized={UNOPTIMIZED_IMAGES}
            />
            <div className="p-4">
              <h2 className="font-semibold text-lg">{photo.title}</h2>
              {photo.description && (
                <p className="text-gray-600 text-sm mt-1">{photo.description}</p>
              )}
              <p className="text-gray-400 text-xs mt-2">by {photo.uploadedBy}</p>
              <a
                href={getDownloadUrl(photo.id)}
                className="inline-block mt-3 px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
              >
                Download
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
