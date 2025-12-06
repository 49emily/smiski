'use client';

import Image from 'next/image';

interface Present {
  id: string;
  image_url: string;
  opened_at: string;
  commits?: {
    message: string;
    repository: string;
    commit_date: string;
  };
}

interface PresentGalleryProps {
  presents: Present[];
}

export default function PresentGallery({ presents }: PresentGalleryProps) {
  if (presents.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        <p className="text-xl">No presents yet! Start committing to unwrap Smiskis! 🎁</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
      {presents.map((present) => (
        <div
          key={present.id}
          className="group relative aspect-square bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900 dark:to-blue-900 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all hover:scale-105"
        >
          <Image
            src={present.image_url}
            alt="Smiski"
            fill
            className="object-contain p-4"
          />
          
          {present.commits && (
            <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-4 text-white text-center">
              <p className="text-xs font-semibold truncate w-full">
                {present.commits.repository.split('/')[1] || present.commits.repository}
              </p>
              <p className="text-xs mt-1 line-clamp-2">
                {present.commits.message.split('\n')[0]}
              </p>
              <p className="text-xs mt-2 text-gray-300">
                {new Date(present.commits.commit_date).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}


